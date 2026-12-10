import ExcelJS from 'exceljs';
import { authed, createTestApp, signIn, type TestApp } from './support/test-app.js';

type Api = ReturnType<typeof authed>;

/** Students these tests add (removed again afterwards). */
const CREATED: [string, string][] = [
  ['Zainab', 'Lawan'],
  ['Kene', 'Okafor'],
  ['Ifeoma', 'Okafor'],
  ['Tari', 'Dagogo'],
  ['Bisi', 'Akande'],
];
const PHONE = '+2348095550401';

const HEADER =
  'surname,first_name,other_names,gender,date_of_birth,class_level,arm,guardian_name,guardian_phone,guardian_email,relationship,state_of_origin,previous_school';

describe('Student fields: setup, admission, profile and import (e2e)', () => {
  let t: TestApp;
  let admin: Api;
  let schoolId: string;
  let religious: { subjectId: string; code: string; name: string }[];

  async function cleanup() {
    const ids = (
      await t.prisma.student.findMany({
        where: { schoolId, OR: CREATED.map(([firstName, surname]) => ({ firstName, surname })) },
        select: { id: true },
      })
    ).map((s) => s.id);
    await t.prisma.invoice.deleteMany({ where: { studentId: { in: ids } } });
    await t.prisma.enrollment.deleteMany({ where: { studentId: { in: ids } } });
    await t.prisma.studentSubject.deleteMany({ where: { studentId: { in: ids } } });
    await t.prisma.studentGuardian.deleteMany({ where: { studentId: { in: ids } } });
    await t.prisma.student.deleteMany({ where: { id: { in: ids } } });
    await t.prisma.guardian.deleteMany({ where: { schoolId, phone: PHONE } });
    await t.prisma.studentField.deleteMany({ where: { schoolId } });
  }

  beforeAll(async () => {
    t = await createTestApp();
    await t.reseed();
    schoolId = (await t.prisma.school.findUniqueOrThrow({ where: { slug: 'greenfield' } })).id;
    await cleanup();
    admin = authed(t, (await signIn(t, 'adaeze.okonkwo@greenfield.edu.ng')).token);
    religious = (
      await admin
        .get('/api/v1/admissions/subject-options')
        .query({ branch: 'Main Campus', level: 'JSS 1' })
    ).body.data.religious;
  });

  afterAll(async () => {
    await cleanup();
    await t.reseed();
    await t.close();
  });

  it('offers the ready-made fields, and starts with none chosen', async () => {
    const res = await admin.get('/api/v1/settings/student-fields');
    expect(res.status).toBe(200);
    expect(res.body.data.fields).toEqual([]);
    const keys = res.body.data.catalog.map((c: { key: string }) => c.key);
    expect(keys).toEqual(
      expect.arrayContaining(['religious_studies', 'electives', 'religion', 'blood_group']),
    );
    expect(
      res.body.data.catalog.find((c: { key: string }) => c.key === 'religious_studies'),
    ).toMatchObject({ subjectChoice: 'religious', chosen: false });
  });

  it('refuses fields it can’t capture', async () => {
    const one = await admin.put('/api/v1/settings/student-fields').send({
      fields: [
        { label: 'House', kind: 'CHOICE', options: ['Red'], required: false, builtIn: false },
      ],
    });
    expect(one.status).toBe(422);
    expect(one.body.error.fields['fields.0.options']).toBe('Give “House” at least two choices.');
    const taken = await admin.put('/api/v1/settings/student-fields').send({
      fields: [{ label: 'Surname', kind: 'TEXT', required: false, builtIn: false }],
    });
    expect(taken.status).toBe(422);
    const unknown = await admin.put('/api/v1/settings/student-fields').send({
      fields: [{ key: 'shoe_size', label: 'Shoe', kind: 'TEXT', required: false, builtIn: true }],
    });
    expect(unknown.status).toBe(422);
  });

  it('saves ready-made and the school’s own fields, completing the Setup Center step', async () => {
    const res = await admin.put('/api/v1/settings/student-fields').send({
      fields: [
        { key: 'religious_studies', label: '', kind: 'CHOICE', required: false, builtIn: true },
        { key: 'blood_group', label: '', kind: 'CHOICE', required: false, builtIn: true },
        {
          label: 'House colour',
          kind: 'CHOICE',
          options: ['Red', 'Blue', ' Blue '],
          required: false,
          builtIn: false,
        },
        { label: 'Bus route', kind: 'TEXT', required: true, builtIn: false },
      ],
    });
    expect(res.status).toBe(200);
    expect(res.body.message).toBe('4 student fields saved.');
    expect(res.body.data.fields).toMatchObject([
      { key: 'religious_studies', label: 'Religious studies', subjectChoice: 'religious' },
      { key: 'blood_group', options: expect.arrayContaining(['O+']), sensitive: true },
      { key: 'house_colour', label: 'House colour', kind: 'CHOICE', options: ['Red', 'Blue'] },
      { key: 'bus_route', kind: 'TEXT', required: true },
    ]);
    const setup = await admin.get('/api/v1/setup');
    const step = setup.body.data.steps.find((s: { id: string }) => s.id === 'student-fields');
    expect(step).toMatchObject({ done: true, required: false });
    expect(step.description).toMatch(/^4 captured: Religious studies, Blood group, House colour/);
    // Settings › Change history shows it with the other settings.
    const history = await admin.get('/api/v1/settings/history');
    expect(history.body.data[0]).toMatchObject({
      setting: 'Student fields',
      from: 'None',
      to: 'Religious studies, Blood group, House colour, Bus route',
    });
  });

  it('only lets settings.profile change them', async () => {
    const eze = authed(t, (await signIn(t, 'c.eze@greenfield.edu.ng')).token);
    expect((await eze.get('/api/v1/settings/student-fields')).status).toBe(200);
    expect((await eze.put('/api/v1/settings/student-fields').send({ fields: [] })).status).toBe(
      403,
    );
  });

  it('asks for them at admission and keeps them on the profile', async () => {
    const payload = (extraFields: Record<string, string>) => ({
      applicationId: null,
      surname: 'Lawan',
      firstName: 'Zainab',
      gender: 'Female',
      dateOfBirth: '2014-03-02',
      guardian: { mode: 'skip' },
      branch: 'Main Campus',
      level: 'JSS 1',
      arm: 'C',
      admissionType: 'New intake',
      admissionDate: '',
      documents: { birth: 'birth.pdf', photo: null, report: null },
      billing: 'defer',
      extraFields,
    });
    const missing = await admin.post('/api/v1/admissions').send(payload({ house_colour: 'red' }));
    expect(missing.status).toBe(422);
    expect(missing.body.error.fields['extraFields.bus_route']).toBe('Bus route is required');
    const bad = await admin
      .post('/api/v1/admissions')
      .send(payload({ house_colour: 'Purple', bus_route: 'Lekki' }));
    expect(bad.body.error.fields['extraFields.house_colour']).toBe(
      'House colour must be one of Red, Blue',
    );
    const ok = await admin
      .post('/api/v1/admissions')
      .send(payload({ house_colour: 'red', bus_route: ' Lekki  Phase 1 ', blood_group: 'o+' }));
    expect(ok.status).toBe(200);
    const id = ok.body.data.studentId;

    const detail = (await admin.get(`/api/v1/students/${id}`)).body.data;
    expect(detail.extraFields).toEqual([
      expect.objectContaining({ key: 'blood_group', value: 'O+' }),
      expect.objectContaining({ key: 'house_colour', value: 'Red' }),
      expect.objectContaining({ key: 'bus_route', value: 'Lekki Phase 1', required: true }),
    ]);

    const changed = await admin
      .put(`/api/v1/students/${id}/fields`)
      .send({ values: { house_colour: 'Blue', blood_group: '' } });
    expect(changed.status).toBe(200);
    expect(changed.body.message).toBe('Details saved for Zainab Lawan.');
    const stored = await t.prisma.student.findUniqueOrThrow({ where: { id } });
    expect(stored.extraFields).toEqual({ house_colour: 'Blue', bus_route: 'Lekki Phase 1' });
    const cleared = await admin
      .put(`/api/v1/students/${id}/fields`)
      .send({ values: { bus_route: '' } });
    expect(cleared.status).toBe(422);
    const unknown = await admin
      .put(`/api/v1/students/${id}/fields`)
      .send({ values: { religious_studies: 'CRS' } });
    expect(unknown.status).toBe(422);
  });

  it('adds them to the import: checks each cell and sets religious studies', async () => {
    expect(religious.length).toBeGreaterThan(0);
    const crs = religious[0]!;
    const header = `${HEADER},religious_studies,blood_group,house_colour,bus_route*`;
    const text = [
      header,
      // 2: everything filled, religious studies by code
      `Okafor,Kene,,Male,02/02/2015,JSS 1,C,Mrs. Nkem Okafor,0809 555 0401,,Mother,,,${crs.code},AB+,blue,Ikeja`,
      // 3: same family, religious studies by name, no blood group
      `Okafor,Ifeoma,,Female,03/03/2014,JSS 1,C,Mrs. Nkem Okafor,0809 555 0401,,Mother,,,${crs.name},,Red,Ikeja`,
      // 4: required bus route missing, house colour not offered
      'Dagogo,Tari,,Male,04/04/2015,JSS 1,C,,,,,,,,,Green,',
      // 5: religious studies the class doesn't offer
      'Akande,Bisi,,Female,05/05/2014,JSS 1,C,,,,,,,Hinduism,,,Yaba',
    ].join('\n');
    const preview = await admin
      .post('/api/v1/imports')
      .send({ fileName: 'fields.csv', text, branch: 'Main Campus' });
    expect(preview.status).toBe(200);
    expect(preview.body.data).toMatchObject({ rows: 4, valid: 2 });
    const errors = preview.body.data.issues.filter((i: { kind: string }) => i.kind === 'error');
    expect(errors).toEqual([
      expect.objectContaining({
        row: 4,
        message: 'House colour must be one of Red, Blue; bus route is required',
      }),
      expect.objectContaining({
        row: 5,
        message: expect.stringMatching(/^Religious studies must be one of /),
      }),
    ]);

    const commit = await admin
      .post(`/api/v1/imports/${preview.body.data.id}/commit`)
      .send({ excludeErrors: true });
    expect(commit.status).toBe(200);
    const kene = await t.prisma.student.findFirstOrThrow({
      where: { schoolId, firstName: 'Kene', surname: 'Okafor' },
      include: { studentSubjects: true },
    });
    expect(kene.extraFields).toEqual({
      blood_group: 'AB+',
      house_colour: 'Blue',
      bus_route: 'Ikeja',
    });
    // Religious studies set: the student isn't on every option's sheet.
    expect(kene.studentSubjects.map((s) => s.subjectId)).toEqual([crs.subjectId]);
    const ifeoma = await t.prisma.student.findFirstOrThrow({
      where: { schoolId, firstName: 'Ifeoma', surname: 'Okafor' },
      include: { studentSubjects: true },
    });
    expect(ifeoma.studentSubjects.map((s) => s.subjectId)).toEqual([crs.subjectId]);
  });

  it('puts the fields in the import template', async () => {
    const res = await admin
      .get('/api/v1/imports/template')
      .buffer(true)
      .parse((r, done) => {
        const chunks: Buffer[] = [];
        r.on('data', (c: Buffer) => chunks.push(c));
        r.on('end', () => done(null, Buffer.concat(chunks)));
      });
    expect(res.status).toBe(200);
    const book = new ExcelJS.Workbook();
    await book.xlsx.load(res.body as unknown as ArrayBuffer);
    const headers = (book.worksheets[0]!.getRow(1).values as unknown[]).filter(Boolean);
    expect(headers).toEqual(
      expect.arrayContaining(['religious_studies', 'blood_group', 'house_colour', 'bus_route*']),
    );
  });
});
