/* eslint-disable @typescript-eslint/no-explicit-any -- the story reads many screens' answers loosely */
import { PASSWORD, createTestApp, type TestApp } from './support/test-app.js';
import {
  A,
  addDays,
  F,
  ok,
  P,
  R,
  refused,
  School,
  STEP,
  type Json,
  type Kid,
  type Person,
} from './support/school-year.js';

/**
 * Setup 1: a single-campus Nursery & Primary school on the Starter plan (Parent Portal, no Student
 * Portal), as many small Nigerian schools run:
 * - each Primary class teacher teaches every compulsory subject of their class;
 * - a part-time teacher comes in for the Religious Studies elective (CRS) across Primary;
 * - Nursery has a rating per learning area, entered by the class teacher only.
 *
 * Through one session: score entry with recall and a returned sheet, the register and its edit
 * window, approval and publishing, a result hold, cumulative Third Term cards with shared
 * positions, then promotion (a repeat overridden with a reason, a transfer out, Primary 6
 * graduating, the fees block) and rolling over into 2028/2029.
 * Complements test/school-year.e2e-spec.ts, which runs three other layouts through the year.
 */

const PLATFORM: Person = { id: 'tolu@edutrack.ng', password: PASSWORD, portal: 'platform' };
const CAMPUS = 'Main Campus';

describe('Setup 1: one campus, Nursery and Primary, class teachers teach everything (e2e)', () => {
  let t: TestApp;
  let s: School;
  /** Primary class teachers (Primary 1 and Primary 6), the Nursery 1 teacher, the part-timer. */
  const teachers: Record<string, { staffId: string; person: Person }> = {};
  let bursar: Person;
  const p1 = () => s.arm(CAMPUS, 'Primary 1');
  const p6 = () => s.arm(CAMPUS, 'Primary 6');
  const n1 = () => s.arm(CAMPUS, 'Nursery 1');
  const inArm = (armId: string) => s.kids.filter((k) => k.armId === armId);
  /** Primary totals out of 100 by pupil (CA 1, CA 2, exam): Bayo and Femi are weak. */
  const marks = (k: Kid, n: number) =>
    (['Bayo', 'Femi'].includes(k.first)
      ? [5, 5, 20]
      : k.first === 'Chidi'
        ? [15, 15, 50]
        : [16, 16, 60]
    ).slice(0, n);

  beforeAll(async () => {
    t = await createTestApp();
    await t.reseed();
    s = new School(t, {
      key: 's1',
      name: `Little Stars Academy ${Date.now().toString(36).slice(-4)}`,
      plan: 'Starter',
      branches: [{ name: CAMPUS, sections: ['Nursery', 'Primary'] }],
    });
  });

  afterAll(async () => {
    t.clock.set(Date.now());
    await t.reseed();
    await t.close();
  });

  it(
    'is provisioned on Starter and set up: Nursery and Primary only, no student logins',
    async () => {
      await s.provision(PLATFORM);
      const { sections } = await s.foundation({ studentLogins: [] });
      expect(sections.map((x: Json) => x.code)).toEqual(['NUR', 'PRI']);
      const levels = s.levels.map((l) => l.name);
      expect(levels).toEqual(expect.arrayContaining(['Nursery 1', 'Primary 1', 'Primary 6']));
      expect(levels.some((l: string) => l.startsWith('JSS'))).toBe(false);
      await s.curriculum(
        { NUR: { NUM: 'C', LIT: 'C' }, PRI: { ENG: 'C', MTH: 'C', BST: 'C', CRS: 'E', IRS: 'E' } },
        {
          groups: [
            {
              name: 'Religious Studies',
              section: 'Primary',
              subjects: ['CRS', 'IRS'],
              min: 1,
              max: 1,
            },
          ],
          // This school prints class positions in Primary (the suggested scheme leaves them off).
          positions: ['PRI'],
        },
      );
      // The plan has no Student Portal: the school is told so.
      const modules = (await s.signIn(s.admin)).body.data.school.modules as string[];
      expect(modules).toContain('parent');
      expect(modules).not.toContain('student');
    },
    STEP,
  );

  it(
    'hires class teachers who teach all their class’s subjects, and a part-time CRS teacher',
    async () => {
      for (const [key, arm] of [
        ['p1', p1()],
        ['p6', p6()],
        ['n1', n1()],
      ] as const) {
        const hired = await s.hire({ key, first: `Teacher${key.toUpperCase()}`, role: 'Teacher' });
        teachers[key] = hired;
        await s.classTeacher(arm.id, hired.staffId);
        if (key !== 'n1')
          for (const code of ['ENG', 'MTH', 'BST']) await s.assign(hired.staffId, arm.id, code);
      }
      const pt = await s.hire({
        key: 'crs',
        first: 'Partimer',
        role: 'Teacher',
        employment: 'Part-time',
      });
      teachers.crs = pt;
      for (const arm of [p1(), p6()])
        await s.assign(pt.staffId, arm.id, 'CRS', { type: 'Part-time' });

      // A part-timer may take a Nursery learning area's lessons, but only the class teacher rates it.
      await s.assign(pt.staffId, n1().id, 'NUM');

      const me = await ok((await s.as(teachers.p1!.person)).get('/api/v1/me'));
      expect(me).toMatchObject({ isClassTeacher: true, classArm: { name: p1().name } });
      const ptMe = await ok((await s.as(pt.person)).get('/api/v1/me'));
      expect(ptMe.isClassTeacher).toBe(false);

      bursar = (
        await s.hire({ key: 'bursar', first: 'Bursar', role: 'Bursar', kind: 'Non-teaching' })
      ).person;
    },
    STEP,
  );

  it(
    'admits pupils, invites their parents (Parent Portal), and has no student logins to give',
    async () => {
      s.at(addDays(s.cal.session.start, 1));
      for (const [first, last] of [
        ['Ada', 'Obi'],
        ['Bayo', 'Lawal'],
        ['Chidi', 'Eze'],
        ['Dami', 'Ojo'],
      ])
        await s.admit({ first, last, branch: CAMPUS, level: 'Primary 1', religious: 'CRS' });
      for (const [first, last] of [
        ['Femi', 'Ade'],
        ['Gbenga', 'Ola'],
      ])
        await s.admit({ first, last, branch: CAMPUS, level: 'Primary 6', religious: 'CRS' });
      for (const [first, last] of [
        ['Nkem', 'Uba'],
        ['Obi', 'Kalu'],
      ])
        await s.admit({ first, last, branch: CAMPUS, level: 'Nursery 1' });

      const api = await s.api();
      for (const arm of [p1(), p6(), n1()]) {
        const sent = await ok(api.post('/api/v1/guardians/invite').send({ className: arm.name }));
        expect(sent.invited).toBe(inArm(arm.id).length);
      }
      for (const k of s.kids) {
        await s.accept(k.parent.id, 'Parent', k.last, k.parent.password);
        const children = await ok((await s.as(k.parent)).get('/api/v1/parent/children'));
        expect(children).toEqual([expect.objectContaining({ id: k.id })]);
      }
      // No Student Portal on this plan: no slips, and pupils can't sign in.
      const slips = await ok(
        api.post('/api/v1/students/logins').send({ studentIds: [s.kids[0]!.id] }),
      );
      expect(slips).toMatchObject({ created: 0, slips: [] });
    },
    STEP,
  );

  it(
    'finishes the Setup Center once fees are set',
    async () => {
      const api = await s.api();
      // The School Admin sets fees alone (finance.invoice), as decided for first admins.
      await ok(api.post(`${F}/fees/start`).send({ mode: 'tuition' }));
      const fees = await ok(api.get(`${F}/fees`));
      const tuition = (fees.items as Json[]).find((x) => x.name === 'Tuition').id;
      const branchId = s.branches[CAMPUS]!;
      const view = await ok(api.get(`${F}/fees/structure?term=${s.termIds[0]}&branch=${branchId}`));
      const amounts: Record<string, Record<string, number | null>> = {};
      for (const sec of view.sections as Json[])
        for (const l of sec.levels as Json[])
          amounts[l.name] = { ...l.amounts, [tuition]: 150_000 };
      await ok(api.put(`${F}/fees/structure`).send({ termId: s.termIds[0], branchId, amounts }));
      await ok(api.post(`${F}/fees/structure/publish`).send({ termId: s.termIds[0], branchId }));
      await ok(
        api
          .post(`${F}/accounts`)
          .send({
            name: 'Bursary cash',
            kind: 'Cash',
            branchId: null,
            openingBalance: 0,
            openingDate: s.cal.start,
          }),
      );

      await s.confirmBranches();
      await s.organogram(teachers.p6!.staffId, [
        teachers.p1!.staffId,
        teachers.n1!.staffId,
        teachers.crs!.staffId,
      ]);
      const setup = await ok(api.get('/api/v1/setup'));
      const left = (setup.steps as Json[]).filter((x) => x.required && !x.done).map((x) => x.id);
      // Steps without their own screen yet are confirmed by hand.
      for (const id of left) await api.post(`/api/v1/setup/steps/${id}/complete`);
      const after = await ok(api.get('/api/v1/setup'));
      expect(
        (after.steps as Json[])
          .filter((x) => x.required && !x.done)
          .map((x) => `${x.id}: ${x.description}`),
      ).toEqual([]);
      expect((await ok(api.post('/api/v1/setup/finish'))).finished).toBe(true);
    },
    STEP,
  );

  it(
    'First Term: issues invoices; the bursar takes payments and can’t touch results',
    async () => {
      s.at(s.cal.terms[0]!.midterm);
      const api = await s.as(bursar);
      const body = { termId: s.termIds[0], branchId: s.branches[CAMPUS], issue: true };
      const preview = await ok(api.post(`${F}/invoices/generate/preview`).send(body));
      if (preview.toCreate) await ok(api.post(`${F}/invoices/generate`).send(body));
      const drafts = (
        await ok(api.get(`${F}/invoices?term=${s.termIds[0]}&pageSize=100&status=Draft`))
      ).data as Json[];
      if (drafts.length)
        await ok(api.post(`${F}/invoices/issue`).send({ ids: drafts.map((d) => d.id) }));
      const cash = (await ok(api.get(`${F}/accounts`))).rows[0].id;
      // Everyone pays in full except Dami's family.
      for (const k of s.kids.filter((x) => x.first !== 'Dami')) {
        const owed = (await ok(api.get(`${F}/students/${k.id}`))).outstanding;
        await ok(
          api
            .post(`${F}/payments`)
            .send({
              studentKey: k.id,
              amount: owed,
              date: s.today(),
              method: 'Cash',
              accountId: cash,
              reference: '',
              payer: '',
              note: '',
              allocations: [],
              matched: false,
            }),
        );
      }
      expect((await ok(api.get(`${F}/students/${s.kid('Dami').id}`))).outstanding).toBeGreaterThan(
        0,
      );
      // Role boundary: the bursar sees no results and approves nothing.
      expect((await api.get(R)).status).toBe(403);
      expect((await api.post(`${R}/sheets/${p1().id}/ENG/approve`).send({})).status).toBe(403);
    },
    STEP,
  );

  for (const [i, termName] of ['First Term', 'Second Term', 'Third Term'].entries()) {
    it(
      `${termName}: class teachers take the register, inside the edit window only`,
      async () => {
        s.at(s.cal.terms[i]!.midterm);
        for (const [key, arm] of [
          ['p1', p1()],
          ['p6', p6()],
          ['n1', n1()],
        ] as const) {
          const teacher = await s.as(teachers[key]!.person);
          const ids = inArm(arm.id).map((k) => k.id);
          const saved = await ok(
            teacher.put(`/api/v1/class-teacher/register/${s.today()}`).send({
              marks: ids.map((studentId, n) => ({
                studentId,
                status: n === 0 && i === 1 ? 'Absent' : 'Present',
              })),
            }),
          );
          expect(saved.register.taken).toBe(true);
        }
        // The part-timer isn't a class teacher: no register.
        expect(
          (
            await (
              await s.as(teachers.crs!.person)
            ).get(`/api/v1/class-teacher/register?date=${s.today()}`)
          ).status,
        ).toBeGreaterThanOrEqual(400);
        if (i === 0) {
          // Older than the 5 school days the school allows: locked.
          const old = await refused(
            (await s.as(teachers.p1!.person))
              .put(`/api/v1/class-teacher/register/${addDays(s.today(), -14)}`)
              .send({ marks: inArm(p1().id).map((k) => ({ studentId: k.id, status: 'Present' })) }),
          );
          expect(old.status).toBeGreaterThanOrEqual(400);
        }
        if (i === 1) {
          // The absence reaches the parent's attendance screen.
          const ada = s.kid('Ada');
          const att = await ok(
            (await s.as(ada.parent)).get(`/api/v1/parent/children/${ada.id}/attendance`),
          );
          expect(JSON.stringify(att)).toContain('Absent');
        }
      },
      STEP,
    );

    it(
      `${termName}: scores go through entry${i === 0 ? ', recall and a return' : ''}, approval and publishing`,
      async () => {
        s.at(s.cal.terms[i]!.midterm);
        const office = await s.api();
        const pt = teachers.crs!.person;
        // The part-timer only sees CRS, for the arms they're assigned; never the Nursery NUM they teach.
        const ptSheets = (await ok((await s.as(pt)).get('/api/v1/results'))).sheets as Json[];
        expect([...new Set(ptSheets.map((x) => x.subject))]).toEqual(['CRS']);
        expect(ptSheets.map((x) => x.arm).sort()).toEqual([p1().name, p6().name].sort());

        for (const [key, arm] of [
          ['p1', p1()],
          ['p6', p6()],
        ] as const) {
          const ct = teachers[key]!.person;
          const mine = await s.sheets(ct, arm.name);
          expect(Object.keys(mine).sort()).toEqual(['BST', 'ENG', 'MTH']);
          for (const code of ['ENG', 'MTH', 'BST']) {
            await s.enter(ct, mine[code].id, marks);
            await ok((await s.as(ct)).post(`/api/v1/results/${mine[code].id}/submit`));
          }
          const crs = (await s.sheets(pt, arm.name)).CRS;
          await s.enter(pt, crs.id, marks);
          await ok((await s.as(pt)).post(`/api/v1/results/${crs.id}/submit`));

          if (i === 0 && key === 'p1') {
            // Recall: the teacher takes ENG back before anyone acts, fixes it and resubmits.
            const recalled = await ok(
              (await s.as(ct)).post(`/api/v1/results/${mine.ENG.id}/recall`),
            );
            expect(recalled.status).toMatch(/Draft|In progress|Not submitted/);
            await s.enter(ct, mine.ENG.id, marks);
            await ok((await s.as(ct)).post(`/api/v1/results/${mine.ENG.id}/submit`));
            // The office sends MTH back; it reopens for the teacher.
            const back = await ok(
              office
                .post(`${R}/sheets/${arm.id}/MTH/return`)
                .send({ note: 'Check CA 2 for Chidi.' }),
            );
            expect(back.status).toBe('Returned');
            await s.enter(ct, mine.MTH.id, marks);
            await ok((await s.as(ct)).post(`/api/v1/results/${mine.MTH.id}/submit`));
          }
          for (const code of ['ENG', 'MTH', 'BST', 'CRS'])
            expect(
              (await ok(office.post(`${R}/sheets/${arm.id}/${code}/approve`).send({}))).status,
            ).toBe('Approved');
          if (i === 0 && key === 'p1') {
            // After approval the teacher can no longer recall.
            const late = await refused(
              (await s.as(ct)).post(`/api/v1/results/${mine.ENG.id}/recall`),
            );
            expect(late.status).toBe(409);
          }
        }

        // Nursery: the class teacher rates each learning area, plus height and weight.
        const nt = teachers.n1!.person;
        const nSheets = await s.sheets(nt, n1().name);
        expect(Object.keys(nSheets).sort()).toEqual(['LIT', 'NUM']);
        for (const code of ['LIT', 'NUM']) {
          await s.enter(nt, nSheets[code].id, () => [1]);
          await ok((await s.as(nt)).post(`/api/v1/results/${nSheets[code].id}/submit`));
          await ok(office.post(`${R}/sheets/${n1().id}/${code}/approve`).send({}));
        }
        for (const k of inArm(n1().id))
          await ok(
            (await s.as(nt))
              .put(`/api/v1/class-teacher/report-cards/${k.id}`)
              .send({
                remark: `${k.first} had a cheerful, curious term with us.`,
                height: 100 + i,
                weight: 16 + i,
              }),
          );

        for (const arm of [p1(), p6(), n1()]) {
          const pub = await office.post(`${R}/publish/${arm.id}`).send({ acknowledged: true });
          expect([pub.status, pub.body.message], JSON.stringify(pub.body)).toEqual([
            200,
            `${arm.name} results published.`,
          ]);
        }
      },
      STEP,
    );

    it(
      `${termName}: parents read the card${i === 1 ? ', except Bayo’s, which the school holds' : ''}`,
      async () => {
        s.at(s.cal.terms[i]!.midterm);
        const office = await s.api();
        const bayo = s.kid('Bayo');
        if (i === 1)
          await ok(
            office
              .post(`${R}/report-card/${bayo.id}/hold`)
              .send({ term: s.termIds[i], reason: 'Please see the head teacher.' }),
          );
        for (const k of s.kids) {
          const r = await ok(
            (await s.as(k.parent)).get(
              `/api/v1/parent/children/${k.id}/results?term=${s.termIds[i]}`,
            ),
          );
          if (i === 1 && k === bayo) {
            expect(r.status).toBe('held');
            expect(r.card ?? null).toBeNull();
            continue;
          }
          expect(r.status, `${k.first}'s ${termName} card`).toBe('published');
          if (i === 2 && k.armId === p1().id) {
            expect(r.card.cumulative?.terms).toEqual(['First Term', 'Second Term', 'Third Term']);
          }
        }
        if (i === 2) {
          // Released at the end of the year: the Second Term card is there again.
          await ok(office.post(`${R}/report-card/${bayo.id}/release`).send({ term: s.termIds[1] }));
          const r = await ok(
            (await s.as(bayo.parent)).get(
              `/api/v1/parent/children/${bayo.id}/results?term=${s.termIds[1]}`,
            ),
          );
          expect(r.status).toBe('published');
          // Shared positions: Ada and Dami have the same totals, so both are 1st and Chidi is 3rd.
          const card = async (k: Kid) =>
            await ok(office.get(`${R}/report-card/${k.id}?term=${s.termIds[2]}`));
          const pos = async (k: Kid) => (await card(k)).position as string | null;
          expect(await pos(s.kid('Ada'))).toBe('1st of 4');
          expect(await pos(s.kid('Dami'))).toBe('1st of 4');
          expect(await pos(s.kid('Chidi'))).toBe('3rd of 4');
          expect(await pos(s.kid('Bayo'))).toBe('4th of 4');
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
    'promotes Primary 1: a repeat overridden with a reason, a transfer, and the fees block',
    async () => {
      s.at(addDays(s.cal.terms[2]!.end, 3));
      const api = await s.api();
      await s.createNextSession();
      await ok(api.put('/api/v1/settings/academic').send({ blockPromotionOnFees: true }));
      const { key, view } = await s.promotion(CAMPUS, 'Primary 1');
      const row = (k: Kid) => (view.students as Json[]).find((x) => x.id === k.id);
      expect(row(s.kid('Ada')).suggestion).toBe('Promote');
      expect(row(s.kid('Bayo')).suggestion).toBe('Repeat');
      expect(row(s.kid('Dami')).balance).toBeGreaterThan(0);

      const decisions = [
        { studentId: s.kid('Ada').id, decision: 'Promote', reason: '' },
        { studentId: s.kid('Bayo').id, decision: 'Promote', reason: '' },
        {
          studentId: s.kid('Chidi').id,
          decision: 'Transfer',
          reason: 'Family relocating to Abuja',
        },
        { studentId: s.kid('Dami').id, decision: 'Promote', reason: '' },
      ];
      await ok(api.put(`${P}/${key}`).send({ decisions }));
      expect((await refused(api.post(`${P}/${key}/apply`))).code).toBe('FEES_OUTSTANDING');
      // The bursar records Dami's balance; the exception still needs its reason.
      const b = await s.as(bursar);
      const owed = (await ok(b.get(`${F}/students/${s.kid('Dami').id}`))).outstanding;
      const cash = (await ok(b.get(`${F}/accounts`))).rows[0].id;
      await ok(
        b
          .post(`${F}/payments`)
          .send({
            studentKey: s.kid('Dami').id,
            amount: owed,
            date: s.today(),
            method: 'Cash',
            accountId: cash,
            reference: '',
            payer: '',
            note: '',
            allocations: [],
            matched: false,
          }),
      );
      expect((await refused(api.post(`${P}/${key}/apply`))).code).toBe('REASON_REQUIRED');
      decisions[1]!.reason = 'Improved strongly in Third Term; on watch';
      await ok(api.put(`${P}/${key}`).send({ decisions }));
      const applied = await ok(api.post(`${P}/${key}/apply`));
      expect(applied.applied).toBe(true);
    },
    STEP,
  );

  it(
    'promotes Nursery 1 by staff decision and graduates Primary 6 (a weak pupil repeats)',
    async () => {
      const api = await s.api();
      const n = await s.promotion(CAMPUS, 'Nursery 1');
      // No score rule for Nursery: no suggestion, staff decide.
      expect((n.view.students as Json[]).every((x) => x.suggestion === null)).toBe(true);
      await ok(
        api
          .put(`${P}/${n.key}`)
          .send({
            decisions: inArm(n1().id).map((k) => ({
              studentId: k.id,
              decision: 'Promote',
              reason: '',
            })),
          }),
      );
      expect((await ok(api.post(`${P}/${n.key}/apply`))).applied).toBe(true);

      const p = await s.promotion(CAMPUS, 'Primary 6');
      expect(p.view.nextLevel).toBeNull();
      const bad = await refused(
        api
          .put(`${P}/${p.key}`)
          .send({
            decisions: [{ studentId: s.kid('Gbenga').id, decision: 'Promote', reason: '' }],
          }),
      );
      expect(bad.code).toBe('DECISION_INVALID');
      await ok(
        api.put(`${P}/${p.key}`).send({
          decisions: [
            { studentId: s.kid('Gbenga').id, decision: 'Graduate', reason: '' },
            { studentId: s.kid('Femi').id, decision: 'Repeat', reason: '' },
          ],
        }),
      );
      expect((await ok(api.post(`${P}/${p.key}/apply`))).applied).toBe(true);
    },
    STEP,
  );

  it(
    'rolls over: starts 2028/2029, closes 2027/2028, and the new year carries on',
    async () => {
      const office = await s.api();
      await ok(office.post(`${A}/sessions/${s.nextSessionId}/start`));
      const closed = await ok(office.post(`${A}/sessions/${s.sessionId}/close`));
      expect(closed.session.status).toBe('Closed');

      s.at(s.cal.next.firstDay);
      const api = await s.api();
      const where = async (k: Kid) => await ok(api.get(`/api/v1/students/${k.id}`));
      expect((await where(s.kid('Ada'))).className).toBe(s.arm(CAMPUS, 'Primary 2').name);
      expect((await where(s.kid('Bayo'))).className).toBe(s.arm(CAMPUS, 'Primary 2').name);
      expect((await where(s.kid('Femi'))).className).toBe(p6().name);
      expect((await where(s.kid('Nkem'))).className).toBe(s.arm(CAMPUS, 'Nursery 2').name);
      expect((await where(s.kid('Gbenga'))).status).toBe('Graduated');
      expect((await where(s.kid('Chidi'))).status).toBe('Transferred');

      // Leavers' parents keep read-only access to last year's cards.
      for (const first of ['Gbenga', 'Chidi']) {
        const k = s.kid(first);
        const child = (
          (await ok((await s.as(k.parent)).get('/api/v1/parent/children'))) as Json[]
        ).find((x) => x.id === k.id);
        expect(child.access).not.toBe('full');
        const old = await ok(
          (await s.as(k.parent)).get(
            `/api/v1/parent/children/${k.id}/results?term=${s.termIds[2]}`,
          ),
        );
        expect(old.status).toBe('published');
      }

      // Primary 6's class teacher keeps the class (Femi repeating) and all its subjects.
      const sheets = await s.sheets(teachers.p6!.person, p6().name);
      expect(Object.keys(sheets).sort()).toEqual(['BST', 'ENG', 'MTH']);
      const day = await ok(
        (await s.as(teachers.p6!.person)).get(`/api/v1/class-teacher/register?date=${s.today()}`),
      );
      expect((day.rows as Json[]).map((r) => r.studentId)).toEqual([s.kid('Femi').id]);
      // The part-timer still has CRS for Primary 6 (Femi took CRS).
      expect(Object.keys(await s.sheets(teachers.crs!.person, p6().name))).toEqual(['CRS']);
    },
    STEP,
  );
});
