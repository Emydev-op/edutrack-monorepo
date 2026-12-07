/* eslint-disable @typescript-eslint/no-explicit-any -- the story reads many screens' answers loosely */
import { PASSWORD, createTestApp, type TestApp } from './support/test-app.js';
import {
  A,
  addDays,
  ok,
  P,
  R,
  refused,
  School,
  STEP,
  type Json,
  type Person,
} from './support/school-year.js';

/**
 * Setup 2: one school, two campuses at different locations, each run by its own branch admin:
 * - Ikeja Campus: Nursery and Primary;
 * - Lekki Campus: Junior and Senior Secondary, with subject teachers.
 *
 * Each branch admin hires their campus's staff, admits its students, approves and publishes its
 * results and promotes its classes, and is refused anything at the other campus or school-wide.
 * Primary 6 at Ikeja is promoted into JSS 1 at Lekki (Ikeja doesn't run JSS): the pupils move
 * to Lekki when the new session starts. Then the session rolls over and the branch admins carry
 * on in it.
 */

const PLATFORM: Person = { id: 'tolu@edutrack.ng', password: PASSWORD, portal: 'platform' };
const IKEJA = 'Ikeja Campus';
const LEKKI = 'Lekki Campus';

describe('Setup 2: two campuses, each with its own admin and staff (e2e)', () => {
  let t: TestApp;
  let s: School;
  let ikejaAdmin: Person;
  let lekkiAdmin: Person;
  const staff: Record<string, { staffId: string; person: Person }> = {};
  const arm = (b: string, l: string) => s.arm(b, l);

  beforeAll(async () => {
    t = await createTestApp();
    await t.reseed();
    s = new School(t, {
      key: 's2',
      name: `Twin Rivers Schools ${Date.now().toString(36).slice(-4)}`,
      branches: [
        { name: IKEJA, sections: ['Nursery', 'Primary'] },
        { name: LEKKI, sections: ['Junior Secondary', 'Senior Secondary'] },
      ],
      admins: [
        { key: 'ikeja', name: 'Ife Ikeja', scope: IKEJA },
        { key: 'lekki', name: 'Lola Lekki', scope: LEKKI },
      ],
    });
  });

  afterAll(async () => {
    t.clock.set(Date.now());
    await t.reseed();
    await t.close();
  });

  it(
    'is provisioned with a branch admin per campus; the owner sets up the school-wide parts',
    async () => {
      await s.provision(PLATFORM);
      ikejaAdmin = s.admins.ikeja!;
      lekkiAdmin = s.admins.lekki!;
      await s.foundation();
      expect(
        s.levels.filter((l) => l.branchId === s.branches[IKEJA]).map((l) => l.section),
      ).not.toContain('Junior Secondary');
      expect(
        s.levels.filter((l) => l.branchId === s.branches[LEKKI]).map((l) => l.section),
      ).not.toContain('Primary');
      await s.curriculum({
        NUR: { NUM: 'C', LIT: 'C' },
        PRI: { ENG: 'C', MTH: 'C' },
        JSS: { ENG: 'C', MTH: 'C' },
        SSS: { ENG: 'C', MTH: 'C' },
      });
      // Each branch admin's switcher holds their campus only.
      for (const [p, campus] of [
        [ikejaAdmin, IKEJA],
        [lekkiAdmin, LEKKI],
      ] as const) {
        const o = await ok((await s.as(p)).get('/api/v1/context-options'));
        expect(o.branches.map((b: Json) => b.name)).toEqual([campus]);
      }
      // School-wide set-up stays with the whole-school admin.
      const lekki = await s.as(lekkiAdmin);
      expect((await refused(lekki.put(`${A}/sections`).send({ sections: [] }))).status).toBe(403);
      expect((await refused(lekki.put('/api/v1/school/profile').send({}))).code).toBe(
        'SCHOOL_WIDE_ONLY',
      );
    },
    STEP,
  );

  it(
    'each branch admin hires their campus’s teachers and sets class teachers there only',
    async () => {
      staff.p1 = await s.hire({
        key: 'p1',
        first: 'PrimaryOne',
        role: 'Teacher',
        branches: [IKEJA],
        by: ikejaAdmin,
      });
      staff.n1 = await s.hire({
        key: 'n1',
        first: 'NurseryOne',
        role: 'Teacher',
        branches: [IKEJA],
        by: ikejaAdmin,
      });
      staff.p6 = await s.hire({
        key: 'p6',
        first: 'PrimarySix',
        role: 'Teacher',
        branches: [IKEJA],
        by: ikejaAdmin,
      });
      staff.eng = await s.hire({
        key: 'eng',
        first: 'English',
        role: 'Teacher',
        branches: [LEKKI],
        by: lekkiAdmin,
      });
      staff.mth = await s.hire({
        key: 'mth',
        first: 'Maths',
        role: 'Teacher',
        branches: [LEKKI],
        by: lekkiAdmin,
      });

      // Hiring into the other campus is refused.
      const cross = await refused(
        (await s.as(lekkiAdmin)).post('/api/v1/staff').send({
          title: 'Mr.',
          firstName: 'Cross',
          lastName: 'Campus',
          gender: 'Male',
          phone: '',
          email: s.email('cross'),
          address: '',
          emergencyContact: '',
          kind: 'Teaching',
          position: 'Teacher',
          department: 'Academics',
          employment: 'Full-time',
          since: s.cal.start,
          branchIds: [s.branches[IKEJA]],
          qualified: [],
          maxPeriods: 30,
          access: true,
          role: 'Teacher',
        }),
      );
      expect(cross, JSON.stringify(cross)).toMatchObject({ status: 403 });

      await s.classTeacher(arm(IKEJA, 'Primary 1').id, staff.p1.staffId, ikejaAdmin);
      await s.classTeacher(arm(IKEJA, 'Nursery 1').id, staff.n1.staffId, ikejaAdmin);
      for (const code of ['ENG', 'MTH'])
        await s.assign(staff.p1.staffId, arm(IKEJA, 'Primary 1').id, code, { by: ikejaAdmin });
      await s.classTeacher(arm(IKEJA, 'Primary 6').id, staff.p6.staffId, ikejaAdmin);
      for (const code of ['ENG', 'MTH'])
        await s.assign(staff.p6.staffId, arm(IKEJA, 'Primary 6').id, code, { by: ikejaAdmin });
      for (const l of ['JSS 1', 'SSS 3']) {
        await s.assign(staff.eng.staffId, arm(LEKKI, l).id, 'ENG', { by: lekkiAdmin });
        await s.assign(staff.mth.staffId, arm(LEKKI, l).id, 'MTH', { by: lekkiAdmin });
      }
      await s.classTeacher(arm(LEKKI, 'JSS 1').id, staff.eng.staffId, lekkiAdmin);
      await s.classTeacher(arm(LEKKI, 'SSS 3').id, staff.mth.staffId, lekkiAdmin);

      // The Lekki admin can't put a class teacher or a subject teacher on an Ikeja class.
      const lekki = await s.as(lekkiAdmin);
      expect(
        (
          await refused(
            lekki
              .put(`${A}/classes/arms/${arm(IKEJA, 'Primary 1').id}`)
              .send({ classTeacherId: staff.eng.staffId }),
          )
        ).status,
      ).toBe(403);
      const assign = await refused(
        lekki
          .post(`${A}/assignments`)
          .send({ teacherId: staff.p1.staffId, subject: 'MTH', armId: arm(IKEJA, 'Primary 1').id }),
      );
      expect(assign, JSON.stringify(assign)).toMatchObject({ status: 403, code: 'BRANCH_SCOPE' });
      const remove = await refused(
        lekki.put(`${A}/classes/arms/${arm(IKEJA, 'Primary 1').id}`).send({ classTeacherId: null }),
      );
      expect(remove.status).toBe(403);
      // A Lekki teacher isn't offered for an Ikeja class either.
      const viaOwner = await refused(
        (await s.api()).post(`${A}/assignments`).send({
          teacherId: staff.eng.staffId,
          subject: 'ENG',
          armId: arm(IKEJA, 'Primary 1').id,
        }),
      );
      expect(viaOwner.status).toBe(422);
    },
    STEP,
  );

  it(
    'each branch admin admits their campus’s students and invites the parents',
    async () => {
      s.at(addDays(s.cal.session.start, 1));
      for (const first of ['Ada', 'Bayo'])
        await s.admit({ first, last: 'Ikeja', branch: IKEJA, level: 'Primary 1', by: ikejaAdmin });
      for (const first of ['Femi', 'Gbenga'])
        await s.admit({ first, last: 'Ikeja', branch: IKEJA, level: 'Primary 6', by: ikejaAdmin });
      await s.admit({
        first: 'Nkem',
        last: 'Ikeja',
        branch: IKEJA,
        level: 'Nursery 1',
        by: ikejaAdmin,
      });
      for (const first of ['Kola', 'Lami'])
        await s.admit({ first, last: 'Lekki', branch: LEKKI, level: 'JSS 1', by: lekkiAdmin });
      for (const first of ['Sade', 'Tobi'])
        await s.admit({ first, last: 'Lekki', branch: LEKKI, level: 'SSS 3', by: lekkiAdmin });

      const wrong = await refused(
        (await s.as(lekkiAdmin))
          .post('/api/v1/admissions')
          .send({ branch: IKEJA, level: 'Primary 1' }),
      );
      expect(wrong.code).toBe('BRANCH_SCOPE');

      for (const [p, campus, other] of [
        [ikejaAdmin, IKEJA, 'Lekki'],
        [lekkiAdmin, LEKKI, 'Ikeja'],
      ] as const) {
        const api = await s.as(p);
        const list = JSON.stringify(await ok(api.get('/api/v1/students?pageSize=50')));
        for (const k of s.kids)
          expect(list.includes(k.id), `${k.first} on ${campus}'s list`).toBe(k.last !== other);
        for (const a of [
          ...new Set(s.kids.filter((k) => k.last === campus.split(' ')[0]).map((k) => k.armId)),
        ]) {
          const name = s.levels.flatMap((l) => l.arms).find((x: Json) => x.id === a).name;
          await ok(api.post('/api/v1/guardians/invite').send({ className: name }));
        }
        // A student at the other campus is out of reach.
        const away = s.kids.find((k) => k.last === other)!;
        expect((await refused(api.get(`/api/v1/students/${away.id}`))).code).toBe('BRANCH_SCOPE');
      }
      for (const k of s.kids) await s.accept(k.parent.id, 'Parent', k.last, k.parent.password);
    },
    STEP,
  );

  it(
    'refuses the Lekki admin every change aimed at Ikeja’s classes, pupils and records',
    async () => {
      const lekki = await s.as(lekkiAdmin);
      const p1 = arm(IKEJA, 'Primary 1');
      const p3 = arm(IKEJA, 'Primary 3');
      const ada = s.kid('Ada').id;
      const calls: [string, () => PromiseLike<{ status: number; body: Json }>][] = [
        ['approve a sheet', () => lekki.post(`${R}/sheets/${p1.id}/ENG/approve`).send({})],
        ['return a sheet', () => lekki.post(`${R}/sheets/${p1.id}/ENG/return`).send({ note: 'x' })],
        ['reopen a sheet', () => lekki.post(`${R}/sheets/${p1.id}/ENG/reopen`).send({})],
        [
          'head remarks for a class',
          () => lekki.put(`${R}/head-remarks/${p1.id}`).send({ remarks: [] }),
        ],
        [
          'a head remark',
          () =>
            lekki
              .put(`${R}/report-card/${ada}/head-remark`)
              .send({ remark: 'A fine term overall, well done.' }),
        ],
        [
          'hold a card',
          () =>
            lekki.post(`${R}/report-card/${ada}/hold`).send({ reason: 'Please see the office.' }),
        ],
        ['release a card', () => lekki.post(`${R}/report-card/${ada}/release`).send({})],
        [
          'place a pupil in an arm',
          () => lekki.post('/api/v1/students/assign-arm').send({ studentIds: [ada], arm: 'A' }),
        ],
        [
          'subject choices',
          () => lekki.put(`/api/v1/students/subject-choices/${p1.id}`).send({ choices: [] }),
        ],
        [
          'change a pupil’s subjects',
          () => lekki.put(`/api/v1/students/${ada}/subjects`).send({ religious: 'CRS' }),
        ],
        [
          'add an arm',
          () =>
            lekki
              .post(`${A}/classes/levels/${s.level(IKEJA, 'Primary 3').id}/arms`)
              .send({ capacity: 30 }),
        ],
        [
          'rename a level',
          () =>
            lekki
              .put(`${A}/classes/levels/${s.level(IKEJA, 'Primary 3').id}`)
              .send({ name: 'Basic 3' }),
        ],
        ['delete an arm', () => lekki.delete(`${A}/classes/arms/${p3.id}`)],
        [
          'add a level',
          () =>
            lekki.post(`${A}/classes/levels`).send({
              branchId: s.branches[IKEJA],
              section: 'Primary',
              name: 'Primary 7',
              arms: ['A'],
              capacity: 30,
            }),
        ],
        ['a timetable', () => lekki.put(`${A}/timetable`).send({ armId: p1.id, grid: {} })],
        ['read the class register', () => lekki.get(`${A}/attendance/${p1.id}`)],
      ];
      const through: string[] = [];
      for (const [what, call] of calls) {
        const res = await call();
        if (res.status < 400 || (res.status !== 403 && res.status !== 404))
          through.push(
            `${what}: ${res.status} ${res.body?.error?.code ?? ''} ${res.body?.message ?? ''}`,
          );
      }
      expect(through, through.join('\n')).toEqual([]);

      // Student logins and parent invitations reach only the admin's own campus.
      const logins = await ok(lekki.get('/api/v1/students/logins'));
      expect((logins.students as Json[]).map((x) => x.id)).not.toContain(ada);
      expect(
        (
          await refused(
            lekki.post('/api/v1/students/logins').send({ studentIds: [ada], reissue: true }),
          )
        ).status,
      ).toBe(422);
      const before = t.notifications.sent.length;
      const sent = await ok(lekki.post('/api/v1/guardians/invite').send({ className: p1.name }));
      expect(sent.invited ?? 0).toBe(0);
      expect(t.notifications.sent.length).toBe(before);
    },
    STEP,
  );

  const classes = () => ({
    ikeja: [
      {
        armId: arm(IKEJA, 'Primary 1').id,
        armName: arm(IKEJA, 'Primary 1').name,
        classTeacher: staff.p1!.person,
        teachers: [],
      },
      {
        armId: arm(IKEJA, 'Primary 6').id,
        armName: arm(IKEJA, 'Primary 6').name,
        classTeacher: staff.p6!.person,
        teachers: [],
      },
      {
        armId: arm(IKEJA, 'Nursery 1').id,
        armName: arm(IKEJA, 'Nursery 1').name,
        classTeacher: staff.n1!.person,
        teachers: [],
        nursery: true,
      },
    ],
    lekki: [
      {
        armId: arm(LEKKI, 'JSS 1').id,
        armName: arm(LEKKI, 'JSS 1').name,
        classTeacher: staff.eng!.person,
        teachers: [staff.mth!.person],
      },
      {
        armId: arm(LEKKI, 'SSS 3').id,
        armName: arm(LEKKI, 'SSS 3').name,
        classTeacher: staff.mth!.person,
        teachers: [staff.eng!.person],
      },
    ],
  });

  for (const [i, termName] of ['First Term', 'Second Term', 'Third Term'].entries()) {
    it(
      `${termName}: each branch admin approves and publishes their own campus only`,
      async () => {
        s.at(s.cal.terms[i]!.midterm);
        // Teachers see only their campus's classes.
        const engSheets = (await ok((await s.as(staff.eng!.person)).get('/api/v1/results')))
          .sheets as Json[];
        expect(new Set(engSheets.map((x) => x.arm))).toEqual(
          new Set([arm(LEKKI, 'JSS 1').name, arm(LEKKI, 'SSS 3').name]),
        );

        await s.runTerm(i, classes().ikeja, ikejaAdmin);
        await s.runTerm(i, classes().lekki, lekkiAdmin);
        // Neither admin can publish or open the other campus's results.
        const lekki = await s.as(lekkiAdmin);
        expect(
          (
            await refused(
              lekki.post(`${R}/publish/${arm(IKEJA, 'Primary 1').id}`).send({ acknowledged: true }),
            )
          ).status,
        ).toBe(403);
        expect(
          (await refused(lekki.get(`${R}/report-card/${s.kid('Ada').id}?term=${s.termIds[i]}`)))
            .code,
        ).toBe('BRANCH_SCOPE');

        for (const k of s.kids) {
          const r = await ok(
            (await s.as(k.parent)).get(
              `/api/v1/parent/children/${k.id}/results?term=${s.termIds[i]}`,
            ),
          );
          expect(r.status, `${k.first}'s ${termName} card`).toBe('published');
        }
        // Closing a term is school-wide: the owner does it.
        expect(
          (await refused((await s.as(lekkiAdmin)).post(`${A}/terms/${s.termIds[i]}/close`))).status,
        ).toBeGreaterThanOrEqual(403);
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
    'each branch admin promotes their own classes; not the other campus’s',
    async () => {
      s.at(addDays(s.cal.terms[2]!.end, 3));
      await s.createNextSession();
      const lekki = await s.as(lekkiAdmin);
      const away = await s.promotion(IKEJA, 'Primary 1');
      const save = await lekki
        .put(`/api/v1/academics/promotion/${away.key}`)
        .send({ decisions: [{ studentId: s.kid('Ada').id, decision: 'Repeat', reason: 'x' }] });
      expect([save.status, save.body], 'saving another campus’s decisions').toMatchObject([
        403,
        { error: { code: 'BRANCH_SCOPE' } },
      ]);
      const apply = await refused(lekki.post(`/api/v1/academics/promotion/${away.key}/apply`));
      expect(apply, JSON.stringify(apply)).toMatchObject({ status: 403, code: 'BRANCH_SCOPE' });
      // The Lekki admin's promotion list holds only Lekki classes.
      const v = await ok(lekki.get('/api/v1/academics/promotion'));
      expect((v.classes as Json[]).every((c) => !c.name.includes(IKEJA))).toBe(true);

      expect((await s.promote(IKEJA, 'Primary 1', () => ['Promote'], ikejaAdmin)).applied).toBe(
        true,
      );
      expect((await s.promote(IKEJA, 'Nursery 1', () => ['Promote'], ikejaAdmin)).applied).toBe(
        true,
      );
      expect((await s.promote(LEKKI, 'JSS 1', () => ['Promote'], lekkiAdmin)).applied).toBe(true);
      expect((await s.promote(LEKKI, 'SSS 3', () => ['Graduate'], lekkiAdmin)).applied).toBe(true);

      // Primary 6 at Ikeja moves up to JSS 1 at Lekki, the campus that runs it.
      const ikeja = await s.as(ikejaAdmin);
      const p6 = await s.promotion(IKEJA, 'Primary 6', ikeja);
      expect(p6.view).toMatchObject({
        nextLevel: 'JSS 1',
        nextBranch: LEKKI,
        nextBranches: [{ id: s.branches[LEKKI], name: LEKKI }],
      });
      const wrongCampus = await refused(
        ikeja.put(`${P}/${p6.key}`).send({ decisions: [], nextBranchId: s.branches[IKEJA] }),
      );
      expect(wrongCampus.code).toBe('NEXT_BRANCH_INVALID');
      const applied = await s.promote(IKEJA, 'Primary 6', () => ['Promote'], ikejaAdmin);
      expect(applied.applied).toBe(true);
      for (const row of applied.students as Json[])
        expect(row.next, row.name).toBe(`JSS 1 · arm A at ${LEKKI}`);
    },
    STEP,
  );

  it(
    'rolls over; branch admins and teachers carry on at their campus in 2028/2029',
    async () => {
      const owner = await s.api();
      expect(
        (await refused((await s.as(lekkiAdmin)).post(`${A}/sessions/${s.nextSessionId}/start`)))
          .status,
      ).toBeGreaterThanOrEqual(403);
      await ok(owner.post(`${A}/sessions/${s.nextSessionId}/start`));
      expect((await ok(owner.post(`${A}/sessions/${s.sessionId}/close`))).session.status).toBe(
        'Closed',
      );

      s.at(s.cal.next.firstDay);
      const lekki = await s.as(lekkiAdmin);
      const list = JSON.stringify(await ok(lekki.get('/api/v1/students?pageSize=50')));
      expect(list).toContain(s.kid('Kola').id);
      expect(list).not.toContain(s.kid('Ada').id);
      expect((await ok(lekki.get(`/api/v1/students/${s.kid('Kola').id}`))).className).toBe(
        arm(LEKKI, 'JSS 2').name,
      );
      expect((await ok(lekki.get(`/api/v1/students/${s.kid('Sade').id}`))).status).toBe(
        'Graduated',
      );
      const ikeja = await s.as(ikejaAdmin);
      expect((await ok(ikeja.get(`/api/v1/students/${s.kid('Ada').id}`))).className).toBe(
        arm(IKEJA, 'Primary 2').name,
      );
      // Primary 6 moved to Lekki with the new session: JSS 1 there, out of Ikeja's reach.
      for (const first of ['Femi', 'Gbenga']) {
        expect((await ok(lekki.get(`/api/v1/students/${s.kid(first).id}`))).className).toBe(
          arm(LEKKI, 'JSS 1').name,
        );
        expect((await refused(ikeja.get(`/api/v1/students/${s.kid(first).id}`))).code).toBe(
          'BRANCH_SCOPE',
        );
      }
      // Lekki's JSS 1 teachers have them on their sheets.
      const jss1 = (await s.sheets(staff.eng!.person, arm(LEKKI, 'JSS 1').name)).ENG;
      const rows = (await ok((await s.as(staff.eng!.person)).get(`/api/v1/results/${jss1.id}`)))
        .rows as Json[];
      expect(rows.map((r) => r.studentId)).toEqual(
        expect.arrayContaining([s.kid('Femi').id, s.kid('Gbenga').id]),
      );
      // Teachers' sheets carried into the new First Term at their own campus.
      const eng = await ok((await s.as(staff.eng!.person)).get('/api/v1/results'));
      expect(eng.termId).toBe(s.nextTermIds[0]);
    },
    STEP,
  );
});
