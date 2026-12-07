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
  type Person,
} from './support/school-year.js';

/**
 * Setup 4: a full school (Nursery to Senior Secondary) on one campus, boarding in secondary only,
 * with day students and boarders in the same classes. Both portals are on.
 * - boarding is refused in Nursery and Primary; JSS and SSS take boarders;
 * - a Mathematics teacher is also the girls' house mistress: she approves exeats for her own
 *   house's boarders only, doesn't work the gate, and has no say over results;
 * - day students and boarders share one score sheet and one report card process;
 * - a parent asks for an exeat; a day student's parent has no boarding screen to use;
 * - the session runs three terms, then promotion (boarders keep their status) and rollover.
 */

const PLATFORM: Person = { id: 'tolu@edutrack.ng', password: PASSWORD, portal: 'platform' };
const CAMPUS = 'Main Campus';
const B = '/api/v1/boarding';
const S = '/api/v1/staff-boarding';
const PB = '/api/v1/parent/boarding';
const HOUR = 3_600_000;
/** "2027-10-01T15:00" in Lagos time, as the screens send it. */
const lagos = (ms: number) => new Date(ms + HOUR).toISOString().slice(0, 16);

describe('Setup 4: full school, boarding in secondary only, day and boarders mixed (e2e)', () => {
  let t: TestApp;
  let s: School;
  const staff: Record<string, { staffId: string; person: Person }> = {};
  const hostels: Record<string, { id: string; room: string }> = {};
  const arm = (l: string) => s.arm(CAMPUS, l);
  const kidsIn = (l: string) => s.kids.filter((k) => k.armId === arm(l).id);
  const BOARDERS = ['Ada', 'Bayo', 'Efe'];

  beforeAll(async () => {
    t = await createTestApp();
    await t.reseed();
    s = new School(t, {
      key: 's4',
      name: `Royal Oak Schools ${Date.now().toString(36).slice(-4)}`,
      plan: 'Enterprise',
      branches: [
        { name: CAMPUS, sections: ['Nursery', 'Primary', 'Junior Secondary', 'Senior Secondary'] },
      ],
    });
  });

  afterAll(async () => {
    t.clock.set(Date.now());
    await t.reseed();
    await t.close();
  });

  it(
    'is set up as a full school with both portals',
    async () => {
      await s.provision(PLATFORM);
      const { sections } = await s.foundation({ studentLogins: ['JSS', 'SSS'] });
      expect(sections.map((x: Json) => x.code)).toEqual(['NUR', 'PRI', 'JSS', 'SSS']);
      await s.curriculum({
        NUR: { NUM: 'C', LIT: 'C' },
        PRI: { ENG: 'C', MTH: 'C', BST: 'C' },
        JSS: { ENG: 'C', MTH: 'C' },
        SSS: { ENG: 'C', MTH: 'C' },
      });
      const modules = (await s.signIn(s.admin)).body.data.school.modules as string[];
      expect(modules).toEqual(expect.arrayContaining(['parent', 'student']));
    },
    STEP,
  );

  it(
    'hires class and subject teachers; the Mathematics teacher is posted as house mistress',
    async () => {
      staff.nur = await s.hire({ key: 'nur', first: 'Nursery', role: 'Teacher' });
      staff.pri = await s.hire({ key: 'pri', first: 'Primary', role: 'Teacher' });
      staff.eng = await s.hire({ key: 'eng', first: 'English', role: 'Teacher' });
      staff.mth = await s.hire({ key: 'mth', first: 'Maths', role: 'Teacher' });
      await s.classTeacher(arm('Nursery 1').id, staff.nur.staffId);
      await s.classTeacher(arm('Primary 1').id, staff.pri.staffId);
      await s.classTeacher(arm('JSS 1').id, staff.eng.staffId);
      await s.classTeacher(arm('SSS 1').id, staff.mth.staffId);
      for (const code of ['ENG', 'MTH', 'BST'])
        await s.assign(staff.pri.staffId, arm('Primary 1').id, code);
      for (const l of ['JSS 1', 'SSS 1']) {
        await s.assign(staff.eng.staffId, arm(l).id, 'ENG');
        await s.assign(staff.mth.staffId, arm(l).id, 'MTH');
      }

      // Boarding: Junior and Senior Secondary at the campus, every class.
      const api = await s.api();
      const branchId = s.branches[CAMPUS]!;
      const settings = await ok(api.get(`${B}/settings`));
      const campus = (settings.campuses as Json[]).find((x) => x.branchId === branchId);
      await ok(
        api.put(`${B}/settings`).send({
          campuses: [
            {
              branchId,
              sections: (campus.sections as Json[]).map((x) => ({
                sectionId: x.sectionId,
                boarding: ['Junior Secondary', 'Senior Secondary'].includes(x.name),
                levelIds: ['Junior Secondary', 'Senior Secondary'].includes(x.name)
                  ? x.levels.map((l: { id: string }) => l.id)
                  : [],
              })),
            },
          ],
        }),
      );
      for (const gender of ['Boys', 'Girls']) {
        const hostel = await ok(
          api.post(`${B}/hostels`).send({ branchId, name: `${gender} House`, gender }),
        );
        const built = await ok(
          api.post(`${B}/hostels/${hostel.id}/rooms/generate`).send({
            count: 1,
            prefix: 'Room',
            startAt: 1,
            capacity: 4,
            bedStyle: 'letters',
          }),
        );
        hostels[gender] = { id: hostel.id, room: built.rooms[0].id };
      }
      // The girls' house keeps a room for the JSS 1 intake.
      const jss1Room = await ok(
        api.post(`${B}/hostels/${hostels.Girls!.id}/rooms`).send({
          name: 'JSS 1 Room',
          capacity: 2,
          beds: ['A', 'B'],
          levelIds: [s.level(CAMPUS, 'JSS 1').id.split('~')[0]],
        }),
      );
      const intake = (jss1Room.rooms as Json[]).find((r) => r.name === 'JSS 1 Room');
      expect(intake.levels).toEqual(['JSS 1']);
      hostels.Intake = { id: hostels.Girls!.id, room: intake.id };
      // A room can only be kept for classes its hostel takes.
      const nursery = await refused(
        api.post(`${B}/hostels/${hostels.Girls!.id}/rooms`).send({
          name: 'Little Room',
          capacity: 2,
          levelIds: [s.level(CAMPUS, 'Nursery 1').id.split('~')[0]],
        }),
      );
      expect(nursery.status).toBe(422);
      await ok(
        api
          .put(`${B}/hostels/${hostels.Girls!.id}/staff`)
          .send({ entries: [{ staffId: staff.mth.staffId, role: 'House master / mistress' }] }),
      );
    },
    STEP,
  );

  it(
    'admits day students and boarders; Nursery and Primary pupils can’t board',
    async () => {
      s.at(addDays(s.cal.session.start, 1));
      const roll: [string, string, 'Male' | 'Female'][] = [
        ['Nursery 1', 'Nnamdi', 'Male'],
        ['Primary 1', 'Pemi', 'Female'],
        ['JSS 1', 'Ada', 'Female'],
        ['JSS 1', 'Bayo', 'Male'],
        ['JSS 1', 'Chika', 'Female'],
        ['SSS 1', 'Dayo', 'Male'],
        ['SSS 1', 'Efe', 'Female'],
      ];
      for (const [level, first, gender] of roll)
        await s.admit({ first, last: 'Oak', gender, branch: CAMPUS, level });

      const api = await s.api();
      for (const first of ['Nnamdi', 'Pemi']) {
        const no = await refused(
          api.put(`${B}/students/${s.kid(first).id}`).send({ boarding: true }),
        );
        expect(no.status, `${first} can’t board`).toBe(422);
        expect((await ok(api.get(`${B}/students/${s.kid(first).id}`))).eligible).toBe(false);
      }
      for (const first of BOARDERS) {
        const k = s.kid(first);
        expect(await ok(api.put(`${B}/students/${k.id}`).send({ boarding: true }))).toMatchObject({
          boarding: true,
          status: 'Boarder',
        });
        const house = first === 'Bayo' ? 'Boys' : 'Girls';
        // Ada (JSS 1) sleeps in the JSS 1 room; the others in Room 1 of their house.
        const roomId = first === 'Ada' ? hostels.Intake!.room : hostels[house]!.room;
        const placed = await ok(api.put(`${B}/allocations`).send({ studentId: k.id, roomId }));
        expect(placed.place).toMatchObject({ hostel: `${house} House` });
        // Efe (SSS 1) isn't put in the JSS 1 room without a warning.
        if (first === 'Efe') {
          const warned = await refused(
            api.put(`${B}/allocations`).send({ studentId: k.id, roomId: hostels.Intake!.room }),
          );
          expect(JSON.stringify(warned)).toMatch(/kept for other classes/);
        }
      }
      for (const first of ['Chika', 'Dayo'])
        expect(await ok(api.get(`${B}/students/${s.kid(first).id}`))).toMatchObject({
          eligible: true,
          status: 'Day',
        });

      // Both portals: parents are invited, secondary students get slips.
      expect((await ok(api.post('/api/v1/guardians/invite').send({}))).invited).toBe(s.kids.length);
      for (const k of s.kids) await s.accept(k.parent.id, 'Parent', k.last, k.parent.password);
      const secondary = [...kidsIn('JSS 1'), ...kidsIn('SSS 1')];
      const slips = await ok(
        api.post('/api/v1/students/logins').send({ studentIds: s.kids.map((k) => k.id) }),
      );
      // Logins are on for JSS and SSS only.
      expect(slips.created).toBe(secondary.length);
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
    },
    STEP,
  );

  it(
    'keeps the house mistress to her own house and her own teaching',
    async () => {
      s.at(addDays(s.cal.terms[0]!.start, 10));
      const mth = await s.as(staff.mth!.person);
      const access = await ok(mth.get(`${S}/access`));
      expect(access.can).toMatchObject({
        view: true,
        exeats: true,
        rollcall: true,
        manage: false,
        gate: false,
      });
      expect(access.hostelIds).toEqual([hostels.Girls!.id]);
      const mine = await ok(mth.get(`${S}/students?boarders=true`));
      const listed = ((mine.students ?? mine) as Json[]).map((x) => x.id ?? x.studentId);
      expect(listed.sort()).toEqual([s.kid('Ada').id, s.kid('Efe').id].sort());

      // Ada's parent asks for a weekend exeat; the house mistress approves it.
      const now = t.clock.now().getTime();
      const window = {
        kind: 'Weekend',
        leaveAt: lagos(now + 2 * HOUR),
        returnBy: lagos(now + 50 * HOUR),
      };
      const adaParent = await s.as(s.kid('Ada').parent);
      const asked = await ok(adaParent.post(`${PB}/${s.kid('Ada').id}/exeats`).send(window));
      expect(asked).toMatchObject({ status: 'Requested', requestedBy: 'Parent' });
      expect(
        (await ok(mth.post(`${S}/exeats/${asked.id}/decide`).send({ approve: true }))).status,
      ).toBe('Approved');
      // Bayo is in the boys' house: not hers to decide.
      const bayoAsk = await ok(
        (await s.as(s.kid('Bayo').parent)).post(`${PB}/${s.kid('Bayo').id}/exeats`).send(window),
      );
      expect(
        (await mth.post(`${S}/exeats/${bayoAsk.id}/decide`).send({ approve: true })).status,
      ).toBeGreaterThanOrEqual(403);
      // The School Admin can decide any house's exeats.
      expect(
        (await ok((await s.api()).post(`${B}/exeats/${bayoAsk.id}/decide`).send({ approve: true })))
          .status,
      ).toBe('Approved');
      // She doesn't work the gate, and has no say over results or the school's setup.
      expect((await mth.get(`${S}/gate`)).status).toBe(403);
      expect((await mth.get(R)).status).toBeGreaterThanOrEqual(401);
      expect((await mth.put(`${B}/settings`).send({ campuses: [] })).status).toBeGreaterThanOrEqual(
        401,
      );

      // A day student's parent has no exeats to ask for.
      const chika = s.kid('Chika');
      const dayAsk = await (await s.as(chika.parent)).post(`${PB}/${chika.id}/exeats`).send(window);
      expect(dayAsk.status, JSON.stringify(dayAsk.body)).toBeGreaterThanOrEqual(400);
      // The English teacher holds no house post: no boarding in her workspace.
      const eng = await s.as(staff.eng!.person);
      expect((await ok(eng.get('/api/v1/me'))).boarding?.houseStaff ?? false).toBe(false);
      expect((await eng.get(`${S}/exeats`)).status).toBe(403);

      // Day students and boarders share one score sheet.
      const sheet = (await s.sheets(staff.mth!.person, arm('JSS 1').name)).MTH;
      const rows = (await ok(mth.get(`/api/v1/results/${sheet.id}`))).rows as Json[];
      expect(rows.map((r) => r.studentId).sort()).toEqual(
        kidsIn('JSS 1')
          .map((k) => k.id)
          .sort(),
      );
    },
    STEP,
  );

  for (const [i, termName] of ['First Term', 'Second Term', 'Third Term'].entries()) {
    it(
      `${termName}: every class’s results are approved and published, boarders and day students alike`,
      async () => {
        await s.runTerm(
          i,
          [
            {
              armId: arm('Nursery 1').id,
              armName: arm('Nursery 1').name,
              classTeacher: staff.nur!.person,
              teachers: [],
              nursery: true,
            },
            {
              armId: arm('Primary 1').id,
              armName: arm('Primary 1').name,
              classTeacher: staff.pri!.person,
              teachers: [],
            },
            {
              armId: arm('JSS 1').id,
              armName: arm('JSS 1').name,
              classTeacher: staff.eng!.person,
              teachers: [staff.mth!.person],
            },
            {
              armId: arm('SSS 1').id,
              armName: arm('SSS 1').name,
              classTeacher: staff.mth!.person,
              teachers: [staff.eng!.person],
            },
          ],
          s.admin,
        );
        for (const k of s.kids) {
          const r = await ok(
            (await s.as(k.parent)).get(
              `/api/v1/parent/children/${k.id}/results?term=${s.termIds[i]}`,
            ),
          );
          expect(r.status, `${k.first}'s ${termName} card`).toBe('published');
        }
        for (const k of [...kidsIn('JSS 1'), ...kidsIn('SSS 1')]) {
          const r = await ok(
            (await s.as(k.student!)).get(`/api/v1/student/results?term=${s.termIds[i]}`),
          );
          expect(r.status).toBe('published');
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
    'promotes every class; boarders in JSS 1 and SSS 1 move up with day classmates',
    async () => {
      s.at(addDays(s.cal.terms[2]!.end, 3));
      await s.createNextSession();
      for (const level of ['Nursery 1', 'Primary 1', 'JSS 1', 'SSS 1'])
        expect((await s.promote(CAMPUS, level, () => ['Promote']))!.applied, level).toBe(true);
      // Before the new session starts the office can see and change next session's rooms.
      const api = await s.api();
      const now = await ok(api.get(`${B}/boarders`));
      expect(now.nextSession).toMatchObject({ unplaced: 0 });
      const next = await ok(api.get(`${B}/boarders?session=next`));
      expect(next).toMatchObject({ next: true, session: now.nextSession.name });
      const ada = (next.boarders as Json[]).find((b) => b.studentId === s.kid('Ada').id)!;
      expect(ada).toMatchObject({ className: arm('JSS 2').name, place: { room: 'Room 1' } });
      await ok(api.delete(`${B}/allocations/${s.kid('Ada').id}?session=next`));
      expect((await ok(api.get(`${B}/boarders`))).nextSession.unplaced).toBe(1);
      // This session's place is untouched.
      expect((await ok(api.get(`${B}/students/${s.kid('Ada').id}`))).place.room).toBe('JSS 1 Room');
      await ok(
        api
          .put(`${B}/allocations`)
          .send({ studentId: s.kid('Ada').id, roomId: ada.place.roomId, session: 'next' }),
      );
      expect((await ok(api.get(`${B}/boarders`))).nextSession.unplaced).toBe(0);
    },
    STEP,
  );

  it(
    'rolls over: boarders are still boarders in their new classes, day students still day',
    async () => {
      const api = await s.api();
      await ok(api.post(`${A}/sessions/${s.nextSessionId}/start`));
      expect((await ok(api.post(`${A}/sessions/${s.sessionId}/close`))).session.status).toBe(
        'Closed',
      );
      s.at(s.cal.next.firstDay);
      const now = await s.api();
      for (const k of s.kids) {
        const b = await ok(now.get(`${B}/students/${k.id}`));
        if (BOARDERS.includes(k.first)) {
          expect(b.status, `${k.first} still boards`).toBe('Boarder');
          // Bayo and Efe keep last year's room and bed; Ada leaves the JSS 1 room for a free
          // place in her house that takes JSS 2.
          expect(b.place, `${k.first}'s place`).toMatchObject({
            hostel: `${k.first === 'Bayo' ? 'Boys' : 'Girls'} House`,
            room: 'Room 1',
          });
        } else expect(b.status, k.first).toBe('Day');
      }
      expect((await ok(now.get(`/api/v1/students/${s.kid('Ada').id}`))).className).toBe(
        arm('JSS 2').name,
      );
      expect((await ok(now.get(`/api/v1/students/${s.kid('Pemi').id}`))).className).toBe(
        arm('Primary 2').name,
      );
      // Primary 2 still can't board.
      expect((await ok(now.get(`${B}/students/${s.kid('Pemi').id}`))).eligible).toBe(false);
    },
    STEP,
  );
});
