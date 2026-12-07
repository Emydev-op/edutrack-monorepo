/* eslint-disable @typescript-eslint/no-explicit-any -- the story reads many screens' answers loosely */
import { PASSWORD, createTestApp, type TestApp } from './support/test-app.js';
import {
  A,
  addDays,
  ok,
  R,
  refused,
  School,
  STEP,
  type Json,
  type Kid,
  type Person,
} from './support/school-year.js';

/**
 * Setup 3: a secondary-only school (Junior and Senior Secondary, no Nursery or Primary) on a plan
 * with the Student Portal but no Parent Portal, and small student and staff-login limits.
 * - subject teachers per subject, a co-teacher in Mathematics, science/commercial tracks in SSS;
 * - a Principal approves results (the School Admin configures);
 * - students sign in with their admission number; parents have no portal to be invited to;
 * - role boundaries for the Principal, a class teacher, a subject teacher and a co-teacher;
 * - the student limit warns at 90% and refuses at 100%; staff logins stop at the user limit.
 * Through the session: JSS 3 moves up into SSS 1, SSS 3 graduates and loses its logins.
 */

const PLATFORM: Person = { id: 'tolu@edutrack.ng', password: PASSWORD, portal: 'platform' };
const CAMPUS = 'Main Campus';
const STUDENT_LIMIT = 10;
/** Staff with a login: the School Admin, the Principal and four teachers. */
const USER_LIMIT = 6;

describe('Setup 3: secondary only, Student Portal without Parent Portal, plan limits (e2e)', () => {
  let t: TestApp;
  let s: School;
  let planId: string;
  let principal: Person;
  const staff: Record<string, { staffId: string; person: Person }> = {};
  const arm = (l: string) => s.arm(CAMPUS, l);
  const kidsIn = (l: string) => s.kids.filter((k) => k.armId === arm(l).id);

  beforeAll(async () => {
    t = await createTestApp();
    await t.reseed();
    const growth = await t.prisma.plan.findFirstOrThrow({ where: { name: 'Growth' } });
    const { id: _i, name: _n, createdAt: _c, updatedAt: _u, ...rest } = growth;
    const name = `Secondary Lite ${Date.now().toString(36)}`;
    planId = (
      await t.prisma.plan.create({
        data: {
          ...rest,
          name,
          status: 'ACTIVE',
          modules: growth.modules.filter((m) => m !== 'parent'),
          studentLimit: STUDENT_LIMIT,
          userLimit: USER_LIMIT,
        },
      })
    ).id;
    s = new School(t, {
      key: 's3',
      name: `Crown Heights College ${Date.now().toString(36).slice(-4)}`,
      plan: name,
      branches: [{ name: CAMPUS, sections: ['Junior Secondary', 'Senior Secondary'] }],
    });
  });

  afterAll(async () => {
    t.clock.set(Date.now());
    await t.reseed();
    await t.prisma.subscription.deleteMany({ where: { planId } }).catch(() => undefined);
    await t.close();
  });

  it(
    'is set up as a secondary school with student logins and SSS tracks',
    async () => {
      await s.provision(PLATFORM);
      const { sections } = await s.foundation({ studentLogins: ['JSS', 'SSS'] });
      expect(sections.map((x: Json) => x.code)).toEqual(['JSS', 'SSS']);
      expect(s.levels.some((l) => ['Nursery', 'Primary'].includes(l.section))).toBe(false);
      await s.curriculum(
        // Chemistry and Government are offered but nobody takes them this year.
        {
          JSS: { ENG: 'C', MTH: 'C' },
          SSS: { ENG: 'C', MTH: 'C', BIO: 'E', CHE: 'E', ECO: 'E', GOV: 'E' },
        },
        {
          groups: [
            {
              name: 'Science track',
              section: 'Senior Secondary',
              subjects: ['BIO', 'CHE'],
              min: 0,
              max: 2,
            },
            {
              name: 'Commercial track',
              section: 'Senior Secondary',
              subjects: ['ECO', 'GOV'],
              min: 0,
              max: 2,
            },
          ],
        },
      );
      const signedIn = (await s.signIn(s.admin)).body.data.school.modules as string[];
      expect(signedIn).toContain('student');
      expect(signedIn).not.toContain('parent');
    },
    STEP,
  );

  it(
    'hires a Principal and subject teachers up to the staff-login limit',
    async () => {
      principal = (await s.hire({ key: 'principal', first: 'Principal', role: 'Principal' }))
        .person;
      principal = { ...principal, portal: 'school_admin', host: undefined };
      staff.eng = await s.hire({ key: 'eng', first: 'English', role: 'Teacher' });
      staff.mth = await s.hire({ key: 'mth', first: 'Maths', role: 'Teacher' });
      staff.mth2 = await s.hire({ key: 'mth2', first: 'MathsTwo', role: 'Teacher' });
      staff.bio = await s.hire({
        key: 'bio',
        first: 'Biology',
        role: 'Teacher',
        employment: 'Part-time',
      });

      // The sixth login is the limit: one more is refused.
      const api = await s.api();
      const over = await refused(
        api.post('/api/v1/staff').send({
          title: 'Mr.',
          firstName: 'One',
          lastName: 'TooMany',
          gender: 'Male',
          phone: '',
          email: s.email('toomany'),
          address: '',
          emergencyContact: '',
          kind: 'Teaching',
          position: 'Teacher',
          department: 'Academics',
          employment: 'Full-time',
          since: s.cal.start,
          branchIds: [s.branches[CAMPUS]],
          qualified: [],
          maxPeriods: 30,
          access: true,
          role: 'Teacher',
        }),
      );
      expect(over.code, over.message).toBe('USER_LIMIT');
      // A staff record without a login doesn't count.
      await ok(
        api.post('/api/v1/staff').send({
          title: 'Mr.',
          firstName: 'Gate',
          lastName: 'Keeper',
          gender: 'Male',
          phone: '',
          email: '',
          address: '',
          emergencyContact: '',
          kind: 'Non-teaching',
          position: 'Security',
          department: 'Admin',
          employment: 'Full-time',
          since: s.cal.start,
          branchIds: [s.branches[CAMPUS]],
          qualified: [],
          maxPeriods: 0,
          access: false,
          role: '',
        }),
      );

      for (const l of ['JSS 3', 'SSS 1', 'SSS 3']) {
        await s.assign(staff.eng.staffId, arm(l).id, 'ENG');
        await s.assign(staff.mth.staffId, arm(l).id, 'MTH');
      }
      await s.assign(staff.mth2.staffId, arm('SSS 1').id, 'MTH', { role: 'Co-teacher' });
      await s.assign(staff.bio.staffId, arm('SSS 1').id, 'BIO', { type: 'Part-time' });
      await s.assign(staff.mth2.staffId, arm('SSS 1').id, 'ECO');
      await s.assign(staff.bio.staffId, arm('SSS 3').id, 'BIO', { type: 'Part-time' });
      await s.assign(staff.mth2.staffId, arm('SSS 3').id, 'ECO');
      await s.classTeacher(arm('JSS 3').id, staff.eng.staffId);
      await s.classTeacher(arm('SSS 1').id, staff.mth.staffId);
      await s.classTeacher(arm('SSS 3').id, staff.mth2.staffId);

      // The session is set up in August: First Term (from 13 September) takes no scores yet.
      const early = (await s.sheets(staff.mth.person, arm('JSS 3').name)).MTH;
      const sheet = await ok((await s.as(staff.mth.person)).get(`/api/v1/results/${early.id}`));
      const refusedEarly = await refused(
        (await s.as(staff.mth.person))
          .put(`/api/v1/results/${early.id}/scores`)
          .send({ rows: [], revision: sheet.revision }),
      );
      expect([refusedEarly.code, refusedEarly.message]).toEqual([
        'TERM_LOCKED',
        expect.stringMatching(/starts on 13 Sep/),
      ]);
    },
    STEP,
  );

  it(
    'admits students up to the student limit (warned at 90%), gives slips, and has no parent invites',
    async () => {
      s.at(addDays(s.cal.session.start, 1));
      const roll: [string, string, string[]?][] = [
        ['JSS 3', 'Ada'],
        ['JSS 3', 'Bayo'],
        ['JSS 3', 'Chi'],
        ['SSS 1', 'Ife', ['BIO']],
        ['SSS 1', 'Jide', ['ECO']],
        ['SSS 1', 'Kemi', ['BIO']],
        ['SSS 3', 'Sade', ['BIO']],
        ['SSS 3', 'Tobi', ['ECO']],
        ['SSS 3', 'Uju', ['BIO']],
      ];
      for (const [level, first, electives] of roll)
        await s.admit({
          first,
          last: 'Crown',
          branch: CAMPUS,
          level,
          ...(electives && { subjects: { electives } }),
        });
      const limits = await ok((await s.api()).get('/api/v1/settings/limits'));
      expect(limits.students).toMatchObject({ used: 9, limit: STUDENT_LIMIT, near: true });
      await s.admit({
        first: 'Vic',
        last: 'Crown',
        branch: CAMPUS,
        level: 'SSS 3',
        subjects: { electives: ['ECO'] },
      });
      const full = await refused(
        (await s.api()).post('/api/v1/admissions').send({
          surname: 'Limit',
          firstName: 'Over',
          branch: CAMPUS,
          level: 'JSS 3',
          arm: 'A',
          gender: 'Male',
          dateOfBirth: '2012-01-01',
          guardian: { mode: 'new', name: 'Mr Over', phone: s.newPhone(), email: '' },
          relationship: 'Father',
          admissionType: 'New intake',
          documents: { birth: 'b.pdf', photo: null, report: null },
          billing: 'full',
          applicationId: null,
          otherNames: '',
          stateOfOrigin: 'lagos',
          previousSchool: '',
          paysFees: true,
          invite: false,
          admissionDate: '',
          religious: '',
          elective: '',
          siblingDiscount: false,
        }),
      );
      expect(full.code, full.message).toBe('STUDENT_LIMIT');

      const api = await s.api();
      const slips = await ok(
        api.post('/api/v1/students/logins').send({ studentIds: s.kids.map((k) => k.id) }),
      );
      expect(slips.created).toBe(s.kids.length);
      for (const slip of slips.slips as Json[]) {
        const k = s.kids.find((x) => x.id === slip.studentId)!;
        k.student = {
          id: k.admissionNo,
          password: slip.oneTimePassword,
          portal: 'student',
          host: s.host,
        };
        await s.as(k.student);
      }
      // No Parent Portal: no invitations go out, and parents can't sign in.
      const invite = await api
        .post('/api/v1/guardians/invite')
        .send({ className: arm('JSS 3').name });
      expect(invite.status, JSON.stringify(invite.body)).toBe(403);
      expect(t.notifications.find(s.kids[0]!.parent.id, 'invitation')).toBeUndefined();
    },
    STEP,
  );

  it(
    'keeps each role to its own job',
    async () => {
      s.at(s.cal.terms[0]!.midterm);
      // A part-time subject teacher sees their subject only, has no register, and can't open others' sheets.
      const bio = await s.as(staff.bio!.person);
      const bioSheets = (await ok(bio.get('/api/v1/results'))).sheets as Json[];
      expect(bioSheets.map((x) => `${x.arm} ${x.subject}`)).toEqual([
        `${arm('SSS 1').name} BIO`,
        `${arm('SSS 3').name} BIO`,
      ]);
      expect(
        (await bio.get(`/api/v1/class-teacher/register?date=${s.today()}`)).status,
      ).toBeGreaterThanOrEqual(400);
      const eng = (await s.sheets(staff.eng!.person, arm('SSS 1').name)).ENG;
      expect((await bio.get(`/api/v1/results/${eng.id}`)).status).toBe(403);
      // The Biology sheet lists only the science students.
      const sheet = await ok(bio.get(`/api/v1/results/${bioSheets[0].id}`));
      expect((sheet.rows as Json[]).map((r) => r.studentId).sort()).toEqual(
        [s.kid('Ife').id, s.kid('Kemi').id].sort(),
      );
      // The class teacher's register is their class only.
      const day = await ok(
        (await s.as(staff.eng!.person)).get(`/api/v1/class-teacher/register?date=${s.today()}`),
      );
      expect((day.rows as Json[]).map((r) => r.studentId).sort()).toEqual(
        kidsIn('JSS 3')
          .map((k) => k.id)
          .sort(),
      );
      // The Principal approves results but doesn't configure the school.
      const p = await s.as(principal);
      expect((await p.get(R)).status).toBe(200);
      expect((await p.put(`${A}/sections`).send({ sections: [] })).status).toBe(403);
      expect((await p.post('/api/v1/staff').send({})).status).toBe(403);
      // Students see their own things only.
      const ada = await s.as(s.kid('Ada').student!);
      expect((await ada.get('/api/v1/student/overview')).status).toBe(200);
      expect((await ada.get('/api/v1/students')).status).toBeGreaterThanOrEqual(401);
    },
    STEP,
  );

  it(
    'sets up a Science department whose HOD reviews its subjects’ sheets',
    async () => {
      const api = await s.api();
      const D = '/api/v1/academics/departments';
      const made = await ok(
        api.post(D).send({ name: 'Science', subjectCodes: ['MTH', 'BIO', 'CHE'] }),
      );
      const id = made.id ?? made.department?.id;
      // The HOD comes from the department's own teachers.
      const notHere = await refused(api.put(`${D}/${id}`).send({ hodStaffId: staff.eng!.staffId }));
      expect(notHere.code).toBe('HOD_NOT_IN_DEPARTMENT');
      await ok(api.put(`${D}/${id}`).send({ hodStaffId: staff.mth!.staffId }));
      const list = await ok(api.get(D));
      const science = (list.departments as Json[]).find((d) => d.name === 'Science');
      expect(science.hod).toMatchObject({ staffId: staff.mth!.staffId });
      expect((science.subjects as Json[]).map((x) => x.code).sort()).toEqual(['BIO', 'CHE', 'MTH']);
      // The Principal can't change departments.
      expect((await (await s.as(principal)).post(D).send({ name: 'Arts' })).status).toBe(403);
    },
    STEP,
  );

  for (const [i, termName] of ['First Term', 'Second Term', 'Third Term'].entries()) {
    it(
      `${termName}: subject teachers enter, the co-teacher can’t submit, the Principal approves and publishes`,
      async () => {
        s.at(s.cal.terms[i]!.midterm);
        const mth = (await s.sheets(staff.mth2!.person, arm('SSS 1').name)).MTH;
        await s.enter(staff.mth2!.person, mth.id, (_k, n) => [14, 14, 50].slice(0, n));
        expect(
          (await refused((await s.as(staff.mth2!.person)).post(`/api/v1/results/${mth.id}/submit`)))
            .status,
        ).toBe(403);
        const weak = (k: Kid, n: number) =>
          (k.first === 'Chi' ? [5, 5, 20] : [15, 15, 55]).slice(0, n);
        await s.runTerm(
          i,
          [
            {
              armId: arm('JSS 3').id,
              armName: arm('JSS 3').name,
              classTeacher: staff.eng!.person,
              teachers: [staff.mth!.person],
            },
            {
              armId: arm('SSS 1').id,
              armName: arm('SSS 1').name,
              classTeacher: staff.mth!.person,
              teachers: [staff.eng!.person, staff.bio!.person, staff.mth2!.person],
            },
            {
              armId: arm('SSS 3').id,
              armName: arm('SSS 3').name,
              classTeacher: staff.mth2!.person,
              teachers: [staff.eng!.person, staff.mth!.person, staff.bio!.person],
            },
          ],
          principal,
          weak,
          { [staff.mth!.staffId]: staff.mth!.person },
        );
        // Biology went through the Science HOD; the HOD's own Mathematics sheets skip that step.
        const forwarded = await t.prisma.resultSheetEvent.findMany({
          where: { action: 'FORWARDED', sheet: { termId: s.termIds[i] } },
          select: { sheet: { select: { subject: { select: { code: true } } } } },
        });
        expect([...new Set(forwarded.map((f) => f.sheet.subject.code))]).toEqual(['BIO']);
        for (const k of s.kids) {
          const r = await ok(
            (await s.as(k.student!)).get(`/api/v1/student/results?term=${s.termIds[i]}`),
          );
          expect(r.status, `${k.first}'s ${termName} card`).toBe('published');
          if (k.armId === arm('SSS 1').id)
            expect(
              (r.card.subjects as Json[]).map((x) => x.code ?? x.subject ?? x.name).join(' '),
            ).not.toMatch(k.first === 'Jide' ? /BIO|Biology/ : /ECO|Economics/);
          // Positions show in secondary by default.
          if (i === 2) expect(r.card.position).toMatch(/of \d/);
        }
      },
      STEP,
    );

    it(
      `closes ${termName}`,
      async () => {
        expect((await s.closeTerm(i)).next).toBe(['Second Term', 'Third Term', null][i]);
      },
      STEP,
    );
  }

  it(
    'promotes JSS 3 into SSS 1 (a weak student repeats), SSS 1 up, SSS 3 graduates',
    async () => {
      s.at(addDays(s.cal.terms[2]!.end, 3));
      await s.createNextSession();
      const { view } = await s.promotion(CAMPUS, 'JSS 3');
      expect(view.nextLevel).toBe('SSS 1');
      expect((view.students as Json[]).find((x) => x.id === s.kid('Chi').id).suggestion).toBe(
        'Repeat',
      );
      expect(
        (
          await s.promote(
            CAMPUS,
            'JSS 3',
            (k) => [k.first === 'Chi' ? 'Repeat' : 'Promote'],
            principal,
          )
        ).applied,
      ).toBe(true);
      expect((await s.promote(CAMPUS, 'SSS 1', () => ['Promote'], principal)).applied).toBe(true);
      expect((await s.promote(CAMPUS, 'SSS 3', () => ['Graduate'], principal)).applied).toBe(true);
    },
    STEP,
  );

  it(
    'rolls over: graduates lose their logins, SSS 2 keeps its tracks, students carry on',
    async () => {
      const api = await s.api();
      await ok(api.post(`${A}/sessions/${s.nextSessionId}/start`));
      expect((await ok(api.post(`${A}/sessions/${s.sessionId}/close`))).session.status).toBe(
        'Closed',
      );
      // The closed session's results are final: no more score corrections.
      const old = await t.prisma.resultEntry.findFirstOrThrow({
        where: {
          studentId: s.kid('Chi').id,
          sheet: { sessionId: s.sessionId, status: 'PUBLISHED', subject: { code: 'ENG' } },
        },
        include: { scores: { include: { component: true } } },
      });
      const late = await (await s.as(staff.eng!.person)).post('/api/v1/corrections').send({
        sheetId: old.sheetId,
        studentId: s.kid('Chi').id,
        componentKey: old.scores[0]!.component.key,
        proposed: 1,
        reason: 'Script re-marked after the session closed.',
      });
      expect([late.status, late.body.error?.code]).toEqual([409, 'SESSION_CLOSED']);
      s.at(s.cal.next.firstDay);
      for (const k of kidsIn('SSS 3')) {
        const res = await s.signIn(k.student!);
        expect([res.status, res.body.error?.code]).toEqual([403, 'ACCOUNT_DEACTIVATED']);
      }
      // Graduates free their places: the school can admit again under its limit.
      await s.admit({ first: 'Wale', last: 'New', branch: CAMPUS, level: 'JSS 1' });
      const ife = await s.as(s.kid('Ife').student!);
      expect(
        (await ok(ife.get('/api/v1/student/overview'))).className ??
          JSON.stringify(await ok(ife.get('/api/v1/student/profile'))),
      ).toMatch(/SSS 2/);
      const subjects = await ok(
        (await s.api()).get(`/api/v1/students/${s.kid('Ife').id}/subjects`),
      );
      expect(JSON.stringify(subjects)).toMatch(/BIO|Biology/);
      expect((await ok((await s.api()).get(`/api/v1/students/${s.kid('Ada').id}`))).className).toBe(
        arm('SSS 1').name,
      );
      expect((await ok((await s.api()).get(`/api/v1/students/${s.kid('Chi').id}`))).className).toBe(
        arm('JSS 3').name,
      );
    },
    STEP,
  );
});
