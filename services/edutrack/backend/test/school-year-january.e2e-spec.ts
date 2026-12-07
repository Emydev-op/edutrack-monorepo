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
  type Calendar,
  type Json,
  type Kid,
  type Person,
} from './support/school-year.js';

/**
 * Setup 5: a school that starts on EduTrack in January, halfway through its session (the first
 * schools go live in January 2027). First Term happened before EduTrack, on paper:
 * - the 2026/2027 session is set up with First Term already over; teachers are hired and look at
 *   their score sheets before First Term is closed;
 * - First Term closes even though a teacher opened (empty) First Term sheets, and Second Term
 *   becomes the active term;
 * - the school uploads JSS 1's First Term results from its records (term totals per subject):
 *   only terms that ended before it started on EduTrack take an upload, a check catches mistakes,
 *   and uploading again fixes a typo;
 * - Second and Third Term results are kept in EduTrack; the cumulative average uses all three
 *   terms where First Term was uploaded, and the two there are where it wasn't (no zeros);
 * - Primary 6 moves up to JSS 1 at the same campus, and the school rolls into 2027/2028.
 */

const PLATFORM: Person = { id: 'tolu@edutrack.ng', password: PASSWORD, portal: 'platform' };
const CAMPUS = 'Main Campus';

const JANUARY: Calendar = {
  start: '2027-01-04',
  session: { name: '2026/2027', start: '2026-09-14', end: '2027-07-23' },
  terms: [
    { name: 'First Term', start: '2026-09-14', end: '2026-12-11', midterm: '2026-10-06' },
    { name: 'Second Term', start: '2027-01-11', end: '2027-04-09', midterm: '2027-02-09' },
    { name: 'Third Term', start: '2027-04-26', end: '2027-07-23', midterm: '2027-05-18' },
  ],
  next: { name: '2027/2028', start: '2027-09-13', end: '2028-07-21', firstDay: '2027-09-21' },
  nextTerms: [
    { name: 'First Term', start: '2027-09-13', end: '2027-12-10' },
    { name: 'Second Term', start: '2028-01-10', end: '2028-04-07' },
    { name: 'Third Term', start: '2028-04-24', end: '2028-07-21' },
  ],
};

describe('Setup 5: onboarding in January, halfway through the session (e2e)', () => {
  let t: TestApp;
  let s: School;
  const staff: Record<string, { staffId: string; person: Person }> = {};
  const arm = (l: string) => s.arm(CAMPUS, l);
  const classes = () => [
    {
      armId: arm('Primary 6').id,
      armName: arm('Primary 6').name,
      classTeacher: staff.pri!.person,
      teachers: [],
    },
    {
      armId: arm('JSS 1').id,
      armName: arm('JSS 1').name,
      classTeacher: staff.eng!.person,
      teachers: [staff.mth!.person],
    },
  ];
  /** Second Term strong, Third Term weaker; Kemi is weak both terms. */
  const score = (term: number) => (k: Kid, n: number) =>
    (k.first === 'Kemi' ? [5, 5, 20] : term === 1 ? [15, 15, 40] : [10, 10, 30]).slice(0, n);

  beforeAll(async () => {
    t = await createTestApp();
    await t.reseed();
    s = new School(
      t,
      {
        key: 's5',
        name: `Harmony Schools ${Date.now().toString(36).slice(-4)}`,
        plan: 'Growth',
        branches: [{ name: CAMPUS, sections: ['Primary', 'Junior Secondary'] }],
      },
      JANUARY,
    );
  });

  afterAll(async () => {
    t.clock.set(Date.now());
    await t.reseed();
    await t.close();
  });

  it(
    'is provisioned on 4 January and sets up 2026/2027 with First Term already over',
    async () => {
      await s.provision(PLATFORM);
      await s.foundation({ studentLogins: ['JSS'] });
      await s.curriculum({ PRI: { ENG: 'C', MTH: 'C' }, JSS: { ENG: 'C', MTH: 'C' } });
      const view = await ok((await s.api()).get(`${A}/sessions`));
      const current = (view.sessions as Json[]).find((x) => x.id === s.sessionId);
      expect(current.status).toBe('Active');
      expect((current.terms as Json[]).map((x) => x.status)).toEqual([
        'Active',
        'Upcoming',
        'Upcoming',
      ]);
    },
    STEP,
  );

  it(
    'hires and assigns teachers and admits pupils before First Term is closed',
    async () => {
      staff.pri = await s.hire({ key: 'pri', first: 'Primary', role: 'Teacher' });
      staff.eng = await s.hire({ key: 'eng', first: 'English', role: 'Teacher' });
      staff.mth = await s.hire({ key: 'mth', first: 'Maths', role: 'Teacher' });
      await s.classTeacher(arm('Primary 6').id, staff.pri.staffId);
      await s.classTeacher(arm('JSS 1').id, staff.eng.staffId);
      for (const c of ['ENG', 'MTH']) await s.assign(staff.pri.staffId, arm('Primary 6').id, c);
      await s.assign(staff.eng.staffId, arm('JSS 1').id, 'ENG');
      await s.assign(staff.mth.staffId, arm('JSS 1').id, 'MTH');
      for (const [level, first] of [
        ['Primary 6', 'Ife'],
        ['Primary 6', 'Jide'],
        ['JSS 1', 'Kemi'],
        ['JSS 1', 'Lola'],
      ] as const)
        await s.admit({ first, last: 'Harmony', branch: CAMPUS, level });
    },
    STEP,
  );

  it(
    'takes past results only for terms that ended before the school started on EduTrack',
    async () => {
      const api = await s.api();
      const past = await ok(api.get(`${R}/past`));
      expect(past.startedOn).toBe(s.cal.start);
      // Only First Term ended before the school started on EduTrack.
      expect((past.terms as Json[]).map((x) => x.name)).toEqual(['First Term']);
      const classes = past.terms[0].classes as Json[];
      for (const l of ['Primary 6', 'JSS 1'])
        expect(
          classes.find((c) => c.armId === arm(l).id),
          l,
        ).toMatchObject({ uploaded: 0, subjects: 2 });
      // Second Term hasn't started yet (it starts on 11 January): nothing can be uploaded for it.
      const later = await refused(
        api
          .post(`${R}/past/${s.termIds[1]}/${arm('JSS 1').id}/preview`)
          .send({ fileName: 'x.csv', text: 'x' }),
      );
      expect(later.code).toBe('TERM_NOT_STARTED');
      const template = await api.get(`${R}/past/${s.termIds[0]}/${arm('JSS 1').id}/template`);
      expect(template.status).toBe(200);
      expect(template.headers['content-type']).toMatch(/spreadsheetml/);
    },
    STEP,
  );

  it(
    'closes First Term even though a teacher opened Results while it was still active',
    async () => {
      s.at(addDays(s.cal.start, 1));
      // A teacher signs in and opens Results while First Term is still the active term.
      const mine = await ok((await s.as(staff.eng!.person)).get('/api/v1/results'));
      expect(mine.termId).toBe(s.termIds[0]);
      const api = await s.api();
      const view = await ok(api.get(`${A}/sessions`));
      const items = view.termChecklist.items as Json[];
      expect(
        items.filter((x) => x.status === 'Blocking'),
        JSON.stringify(items),
      ).toEqual([]);
      expect(items.find((x) => x.label === 'Past results')?.status).toBe('Optional');
      const closed = await ok(api.post(`${A}/terms/${s.termIds[0]}/close`));
      expect(closed.next).toBe('Second Term');
      await ok(api.post(`${A}/assignments/copy-previous`));
      // Teachers now work on Second Term.
      s.at(s.cal.terms[1]!.start);
      expect((await ok((await s.as(staff.eng!.person)).get('/api/v1/results'))).termId).toBe(
        s.termIds[1],
      );
      // Once it has started, Second Term is still entered by teachers, not uploaded.
      const running = await refused(
        (await s.api())
          .post(`${R}/past/${s.termIds[1]}/${arm('JSS 1').id}/preview`)
          .send({ fileName: 'x.csv', text: 'x' }),
      );
      expect(running.code).toBe('NOT_A_PAST_TERM');
    },
    STEP,
  );

  it(
    'uploads JSS 1’s First Term results from the school’s records, after a check catches mistakes',
    async () => {
      const api = await s.api();
      const url = `${R}/past/${s.termIds[0]}/${arm('JSS 1').id}`;
      const [kemi, lola] = [s.kid('Kemi'), s.kid('Lola')];
      const header = 'Admission No*,Student name,English Language (ENG),Mathematics (MTH)';
      const bad = await ok(
        api.post(`${url}/preview`).send({
          fileName: 'first-term.csv',
          text: [header, `${kemi.admissionNo},Kemi,30,130`, 'NOPE-1,Someone,50,50'].join('\n'),
        }),
      );
      expect(bad.withIssues).toBe(2);
      expect((bad.rows as Json[])[0].issues.join(' ')).toMatch(/between 0 and 100/);
      expect((bad.rows as Json[])[1].issues.join(' ')).toMatch(/isn’t in/);
      expect(
        (
          await refused(
            api.post(url).send({
              fileName: 'first-term.csv',
              text: [header, `${kemi.admissionNo},Kemi,30,130`].join('\n'),
            }),
          )
        ).code,
      ).toBe('IMPORT_INVALID');

      const good = [
        header,
        `${kemi.admissionNo},Kemi,30,28`,
        `${lola.admissionNo},Lola,80,70`,
      ].join('\n');
      expect(
        await ok(api.post(url).send({ fileName: 'first-term.csv', text: good })),
      ).toMatchObject({ saved: 4, subjectsSaved: 2 });
      // A typo is fixed by uploading again.
      const fixed = good.replace(
        `${lola.admissionNo},Lola,80,70`,
        `${lola.admissionNo},Lola,80,76`,
      );
      expect(
        (await ok(api.post(url).send({ fileName: 'first-term.csv', text: fixed }))).saved,
      ).toBe(4);
      const past = await ok(api.get(`${R}/past`));
      expect(
        (past.terms[0].classes as Json[]).find((c) => c.armId === arm('JSS 1').id).uploaded,
      ).toBe(2);
    },
    STEP,
  );

  for (const i of [1, 2]) {
    const termName = s5TermName(i);
    it(
      `${termName}: results are entered, approved and published`,
      async () => {
        await s.runTerm(i, classes(), s.admin, score(i));
        for (const k of s.kids) {
          const card = await ok(
            (await s.api()).get(`${A}/results/report-card/${k.id}?term=${s.termIds[i]}`),
          );
          if (i === 2) {
            const cumulative = card.cumulative ?? card.card?.cumulative;
            expect(cumulative, `${k.first}'s cumulative`).toBeTruthy();
            // Primary 6 had no First Term upload: it's blank (not a zero) and the cumulative is
            // the mean of Second and Third Term. JSS 1 uploaded First Term: all three count.
            const uploaded = k.armId === arm('JSS 1').id;
            for (const sub of cumulative.subjects as {
              name: string;
              totals: (number | null)[];
              average: number;
            }[]) {
              const [first, second, third] = sub.totals;
              if (!uploaded) {
                expect(first, `${k.first}: First Term`).toBeNull();
                expect(sub.average).toBeCloseTo((second! + third!) / 2, 0);
              } else {
                const expected = {
                  Kemi: { English: 30, Mathematics: 28 },
                  Lola: { English: 80, Mathematics: 76 },
                } as Record<string, Record<string, number>>;
                expect(first, `${k.first}: First Term ${sub.name}`).toBe(
                  expected[k.first]![sub.name.split(' ')[0]!],
                );
                expect(sub.average).toBeCloseTo((first! + second! + third!) / 3, 0);
              }
            }
          }
        }
      },
      STEP,
    );

    it(
      `closes ${termName}`,
      async () => {
        expect((await s.closeTerm(i)).next).toBe(i === 1 ? 'Third Term' : null);
      },
      STEP,
    );
  }

  it(
    'promotes on the session’s results: Primary 6 to JSS 1, a weak JSS 1 student repeats',
    async () => {
      s.at(addDays(s.cal.terms[2]!.end, 3));
      await s.createNextSession();
      const p6 = await s.promotion(CAMPUS, 'Primary 6');
      expect(p6.view.nextLevel).toBe('JSS 1');
      for (const row of p6.view.students as Json[]) expect(row.suggestion).toBe('Promote');
      const j1 = await s.promotion(CAMPUS, 'JSS 1');
      const suggested = Object.fromEntries(
        (j1.view.students as Json[]).map((r) => [r.id, r.suggestion]),
      );
      expect(suggested[s.kid('Lola').id]).toBe('Promote');
      expect(suggested[s.kid('Kemi').id]).toBe('Repeat');
      expect((await s.promote(CAMPUS, 'Primary 6', () => ['Promote'])).applied).toBe(true);
      expect(
        (await s.promote(CAMPUS, 'JSS 1', (k) => [k.first === 'Kemi' ? 'Repeat' : 'Promote']))
          .applied,
      ).toBe(true);
    },
    STEP,
  );

  it(
    'rolls into 2027/2028, a full session from the start',
    async () => {
      const api = await s.api();
      await ok(api.post(`${A}/sessions/${s.nextSessionId}/start`));
      expect((await ok(api.post(`${A}/sessions/${s.sessionId}/close`))).session.status).toBe(
        'Closed',
      );
      s.at(s.cal.next.firstDay);
      const now = await s.api();
      expect((await ok(now.get(`/api/v1/students/${s.kid('Ife').id}`))).className).toBe(
        arm('JSS 1').name,
      );
      expect((await ok(now.get(`/api/v1/students/${s.kid('Lola').id}`))).className).toBe(
        arm('JSS 2').name,
      );
      expect((await ok(now.get(`/api/v1/students/${s.kid('Kemi').id}`))).className).toBe(
        arm('JSS 1').name,
      );
      expect((await ok((await s.as(staff.eng!.person)).get('/api/v1/results'))).termId).toBe(
        s.nextTermIds[0],
      );
    },
    STEP,
  );
});

function s5TermName(i: number) {
  return ['First Term', 'Second Term', 'Third Term'][i]!;
}
