/* eslint-disable @typescript-eslint/no-explicit-any -- the story reads many screens' answers loosely */
import { PASSWORD, createTestApp, type TestApp } from './support/test-app.js';
import {
  A,
  addDays,
  ok,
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
 * - First Term closes with no results in EduTrack, and Second Term becomes the active term;
 * - Second and Third Term results are kept in EduTrack; the third-term (cumulative) average and
 *   promotion use the two terms there are, and nobody fails for First Term's missing scores;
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

  // GAP (needs a product decision): score sheets are made when a teacher or the office opens
  // Results. Opened while First Term is still the active term, they block closing it ("0 of 1
  // sheets entered"), and nothing but entering made-up First Term scores clears them.
  it.fails(
    'closes First Term even though a teacher opened Results before it was closed',
    async () => {
      try {
        const mine = await ok((await s.as(staff.eng!.person)).get('/api/v1/results'));
        expect(mine.termId).toBe(s.termIds[0]);
        const view = await ok((await s.api()).get(`${A}/sessions`));
        expect((view.termChecklist.items as Json[]).filter((x) => x.status === 'Blocking')).toEqual(
          [],
        );
      } finally {
        // So the rest of the year runs: remove the untouched First Term sheets again.
        await t.prisma.resultSheet.deleteMany({
          where: { termId: s.termIds[0], status: 'NOT_STARTED', entries: { none: {} } },
        });
      }
    },
    STEP,
  );

  it(
    'closes First Term with no results in EduTrack; Second Term becomes active',
    async () => {
      s.at(addDays(s.cal.start, 1));
      const api = await s.api();
      const view = await ok(api.get(`${A}/sessions`));
      const blocking = (view.termChecklist.items as Json[]).filter((x) => x.status === 'Blocking');
      expect(blocking, JSON.stringify(view.termChecklist.items)).toEqual([]);
      const closed = await ok(api.post(`${A}/terms/${s.termIds[0]}/close`));
      expect(closed.next).toBe('Second Term');
      await ok(api.post(`${A}/assignments/copy-previous`));
      // Teachers now work on Second Term.
      s.at(s.cal.terms[1]!.start);
      expect((await ok((await s.as(staff.eng!.person)).get('/api/v1/results'))).termId).toBe(
        s.termIds[1],
      );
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
            // Two terms in EduTrack: First Term is blank (not a zero), and each subject's cumulative
            // is the mean of Second and Third Term.
            for (const sub of cumulative.subjects as {
              totals: (number | null)[];
              average: number;
            }[]) {
              expect(sub.totals[0], `${k.first}: First Term`).toBeNull();
              expect(sub.average).toBeCloseTo((sub.totals[1]! + sub.totals[2]!) / 2, 0);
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
    'promotes on the two terms there are: Primary 6 to JSS 1, a weak JSS 1 student repeats',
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
