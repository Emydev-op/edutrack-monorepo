import { authed, createTestApp, signIn, type TestApp } from './support/test-app.js';

/**
 * Subjects › Departments at Greenfield (First Term 2026/2027). A new Science department takes
 * Mathematics, Basic Science, Biology, Physics and Chemistry from Sciences; Mrs. Okafor (English)
 * can't be its HOD, Mr. Bello (Basic Science) can. Mr. Ade's JSS 2B Mathematics sheet then goes to
 * him as HOD Science.
 */

type Api = ReturnType<typeof authed>;
interface Candidate {
  staffId: string;
  name: string;
}
interface Dept {
  id: string;
  name: string;
  isAcademic: boolean;
  subjects: { id: string; code: string; name: string; section: string | null }[];
  hod: Candidate | null;
  candidates: Candidate[];
}

const HOST = 'greenfield.localhost';
const D = '/api/v1/academics/departments';
// Fri 20 Nov 2026, 10:00 in Lagos: First Term is running and result entry is open.
const NOW = Date.parse('2026-11-20T09:00:00.000Z');

describe('Departments (e2e)', () => {
  let t: TestApp;
  let admin: Api;
  let ade: Api;
  let bello: Api;
  let schoolId: string;
  let scienceId: string;
  let sheetId: string;
  const staffId = async (email: string) =>
    (await t.prisma.staff.findFirstOrThrow({ where: { schoolId, email } })).id;
  const list = async () =>
    (await admin.get(D)).body.data as { departments: Dept[]; unassignedSubjects: unknown[] };

  beforeAll(async () => {
    t = await createTestApp();
    await t.reseed();
    t.clock.set(NOW);
    admin = authed(t, (await signIn(t, 'adaeze.okonkwo@greenfield.edu.ng')).token);
    const teacher = async (email: string) =>
      authed(t, (await signIn(t, email, { host: HOST })).token, { host: HOST });
    ade = await teacher('s.ade@greenfield.edu.ng');
    bello = await teacher('i.bello@greenfield.edu.ng');
    schoolId = (await t.prisma.school.findUniqueOrThrow({ where: { slug: 'greenfield' } })).id;
  });

  afterAll(async () => {
    if (!t) return;
    await t.prisma.notification.deleteMany({
      where: {
        schoolId,
        category: { in: ['results', 'reviews'] },
        createdAt: { gte: new Date(NOW - 60_000) },
      },
    });
    await t.reseed();
    await t.close();
  });

  it('lists the seeded departments with subjects, HOD and candidates', async () => {
    const res = await admin.get(D);
    expect(res.status).toBe(200);
    const sciences = (res.body.data.departments as Dept[]).find((d) => d.name === 'Sciences')!;
    expect(sciences.hod).toEqual({
      staffId: await staffId('i.bello@greenfield.edu.ng'),
      name: 'Mr. Ibrahim Bello',
    });
    expect(sciences.subjects.map((s) => s.code)).toEqual(expect.arrayContaining(['MTH', 'BIO']));
    expect(sciences.candidates.map((c) => c.staffId)).toContain(
      await staffId('s.ade@greenfield.edu.ng'),
    );
    // Staff of the department count too, teaching or not.
    expect(sciences.candidates.map((c) => c.staffId)).toContain(
      await staffId('c.nnamdi@greenfield.edu.ng'),
    );
    expect(res.body.data.unassignedSubjects.length).toBeGreaterThan(0);
    // Each subject's teachers this session, to pick an HOD before a new department is saved.
    const teachers = res.body.data.subjectTeachers as Record<string, { staffId: string }[]>;
    const ofSciences = sciences.subjects.flatMap((s) => teachers[s.id] ?? []).map((p) => p.staffId);
    expect(ofSciences.length).toBeGreaterThan(0);
    for (const id of ofSciences) expect(sciences.candidates.map((c) => c.staffId)).toContain(id);
  });

  it('adds Science, moving its subjects from Sciences', async () => {
    const res = await admin
      .post(D)
      .send({ name: ' Science ', subjectCodes: ['mth', 'BSC', 'BIO', 'PHY', 'CHE'] });
    expect(res.status).toBe(201);
    expect(res.body.message).toMatch(/^Science added\. .*Mathematics moved from Sciences/);
    const science = res.body.data as Dept & { moved: { code: string; from: string }[] };
    scienceId = science.id;
    expect(science).toMatchObject({ name: 'Science', isAcademic: true, hod: null });
    expect(science.subjects.map((s) => s.code).sort()).toEqual(['BIO', 'BSC', 'CHE', 'MTH', 'PHY']);
    expect(science.moved.map((m) => m.code).sort()).toEqual(['BIO', 'BSC', 'CHE', 'MTH', 'PHY']);
    // Teachers of its subjects this session can head it.
    const ids = science.candidates.map((c) => c.staffId);
    expect(ids).toContain(await staffId('s.ade@greenfield.edu.ng'));
    expect(ids).toContain(await staffId('i.bello@greenfield.edu.ng'));
    // Not a teacher of its subjects nor a member.
    expect(ids).not.toContain(await staffId('g.okafor@greenfield.edu.ng'));
    const sciences = (await list()).departments.find((d) => d.name === 'Sciences')!;
    expect(sciences.subjects.map((s) => s.code)).not.toContain('MTH');
  });

  it('refuses a duplicate name, an unknown subject and an empty name', async () => {
    const dup = await admin.post(D).send({ name: 'SCIENCE' });
    expect(dup.status).toBe(409);
    expect(dup.body.error.code).toBe('DEPARTMENT_EXISTS');
    const rename = await admin.put(`${D}/${scienceId}`).send({ name: 'sciences' });
    expect(rename.status).toBe(409);
    expect(rename.body.error.code).toBe('DEPARTMENT_EXISTS');
    const unknown = await admin.post(D).send({ name: 'Arts', subjectCodes: ['ZZZ'] });
    expect(unknown.status).toBe(422);
    expect(unknown.body.error.fields.subjectCodes).toMatch(/ZZZ/);
    expect((await admin.post(D).send({ name: '  ' })).status).toBe(422);
  });

  it('refuses an HOD who neither teaches its subjects nor belongs to it', async () => {
    const res = await admin
      .put(`${D}/${scienceId}`)
      .send({ hodStaffId: await staffId('g.okafor@greenfield.edu.ng') });
    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('HOD_NOT_IN_DEPARTMENT');
    expect(res.body.message).toMatch(/Mrs\. Grace Okafor doesn’t teach any of Science’s subjects/);
  });

  it('makes a teacher of one of its subjects the HOD', async () => {
    const maths = (await ade.get('/api/v1/results')).body.data.sheets.find(
      (s: { arm: string; subject: string }) => s.arm === 'JSS 2B' && s.subject === 'MTH',
    );
    sheetId = maths.id;
    // No HOD yet: Science sheets would go straight to the office.
    expect((await ade.get(`/api/v1/results/${sheetId}`)).body.data.submitTo).toBe(
      'the academic office (Science has no HOD)',
    );
    // Still HOD of Sciences too: one person can head two departments.
    const hod = await staffId('i.bello@greenfield.edu.ng');
    const res = await admin.put(`${D}/${scienceId}`).send({ hodStaffId: hod });
    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Science saved.');
    expect(res.body.data.hod).toMatchObject({ staffId: hod });
    expect(res.body.data.subjects).toHaveLength(5);
  });

  it('sends a Science sheet from another teacher to the new HOD', async () => {
    const sheet = (await ade.get(`/api/v1/results/${sheetId}`)).body.data;
    expect(sheet.submitTo).toBe('Mr. Ibrahim Bello (HOD Science)');
    const max = (sheet.components as { max: number }[]).map((c) => c.max);
    const rows = (sheet.rows as { studentId: string }[]).map((r) => ({
      studentId: r.studentId,
      scores: max.map((m) => Math.round(m * 0.7)),
    }));
    expect((await ade.put(`/api/v1/results/${sheetId}/scores`).send({ rows })).status).toBe(200);
    const sub = await ade.post(`/api/v1/results/${sheetId}/submit`);
    expect(sub.status).toBe(200);
    expect(sub.body.data).toMatchObject({ status: 'Submitted', withHod: true });
    const row = await t.prisma.resultSheet.findUniqueOrThrow({ where: { id: sheetId } });
    expect(row).toMatchObject({
      status: 'SUBMITTED',
      reviewerStaffId: await staffId('i.bello@greenfield.edu.ng'),
    });
    const queue = await bello.get('/api/v1/reviews/sheets');
    expect(queue.status).toBe(200);
    expect(queue.body.data.waiting.map((s: { id: string }) => s.id)).toContain(sheetId);
  });

  it('won’t delete a department staff still belong to', async () => {
    const sciences = (await list()).departments.find((d) => d.name === 'Sciences')!;
    const res = await admin.delete(`${D}/${sciences.id}`);
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('DEPARTMENT_HAS_STAFF');
  });

  it('deletes Science, leaving its subjects with no department; sent sheets keep their HOD', async () => {
    const res = await admin.delete(`${D}/${scienceId}`);
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({ ok: true, subjectsDetached: 5 });
    const after = await list();
    expect(after.departments.some((d) => d.id === scienceId)).toBe(false);
    expect(after.unassignedSubjects).toEqual(
      expect.arrayContaining([expect.objectContaining({ code: 'MTH' })]),
    );
    const row = await t.prisma.resultSheet.findUniqueOrThrow({ where: { id: sheetId } });
    expect(row.reviewerStaffId).toBe(await staffId('i.bello@greenfield.edu.ng'));
    expect((await admin.delete(`${D}/${scienceId}`)).status).toBe(404);
  });

  it('is School Admin only', async () => {
    expect((await ade.get(D)).status).toBe(403);
  });
});
