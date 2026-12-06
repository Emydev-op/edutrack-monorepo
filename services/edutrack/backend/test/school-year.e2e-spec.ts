/* eslint-disable @typescript-eslint/no-explicit-any -- the story reads many screens' answers loosely */
import type request from 'supertest';
import type { InvitationData } from '../src/notifications/templates/templates.js';
import { defaultScheme } from '../src/school/curriculum/curriculum-defaults.js';
import {
  authed,
  createTestApp,
  login,
  nextIp,
  PASSWORD,
  type TestApp,
} from './support/test-app.js';

/**
 * A school year rehearsal: brand-new schools, provisioned from the back office, go through a
 * whole academic year (2027/2028) and into the next one, only through the API the apps use.
 *
 * - School A: one campus, Junior and Senior Secondary, day students only.
 * - School B: one campus with Nursery, Primary and both Secondary sections, some boarders, and
 *   the nursery report (a rating per learning area).
 * - School C: a group of two schools; the second has two branches running different sections.
 *
 * Each school: provisioning and the first admin's invitation, first-time setup (profile, session
 * and terms, sections, classes, subjects, curriculum, grading, promotion rules), teachers invited
 * and assigned, students admitted with their parents invited, then each term: invoices from the fee
 * structure and payments, the class register, scores through the review flow to published report
 * cards that parents and students read, and closing the term. Then the next session, promotion
 * (within a section, into the next section, graduation, a repeat), starting it and closing the
 * old one, and the first day of the new session.
 */

type Api = ReturnType<typeof authed>;
type Json = any;
type Portal = 'school_admin' | 'teacher' | 'parent' | 'student' | 'platform';
type Decision = 'Promote' | 'Repeat' | 'Graduate';

const R = '/api/v1/academics/results';
const P = '/api/v1/academics/promotion';
const F = '/api/v1/finance';
const A = '/api/v1/academics';
const DAY = 86_400_000;
const STEP = 300_000;

/** Provisioning day (a Monday in the long vacation before the school's first session). */
const START = '2027-08-16';
const SESSION = { name: '2027/2028', start: '2027-09-13', end: '2028-07-21' };
/** Each term, and a Tuesday in its middle when the term's work happens. */
const TERMS = [
  { name: 'First Term', start: '2027-09-13', end: '2027-12-10', midterm: '2027-10-05' },
  { name: 'Second Term', start: '2028-01-10', end: '2028-04-07', midterm: '2028-02-08' },
  { name: 'Third Term', start: '2028-04-24', end: '2028-07-21', midterm: '2028-05-16' },
];
const NEXT = { name: '2028/2029', start: '2028-09-11', end: '2029-07-20', firstDay: '2028-09-19' };
const NEXT_TERMS = [
  { name: 'First Term', start: '2028-09-11', end: '2028-12-08' },
  { name: 'Second Term', start: '2029-01-08', end: '2029-04-06' },
  { name: 'Third Term', start: '2029-04-23', end: '2029-07-20' },
];
const TUITION: Record<string, number> = { NUR: 150_000, PRI: 180_000, JSS: 220_000, SSS: 250_000 };
const SECTION_CODE: Record<string, string> = {
  Nursery: 'NUR',
  Primary: 'PRI',
  'Junior Secondary': 'JSS',
  'Senior Secondary': 'SSS',
};
/** The subjects (learning areas in Nursery) each section keeps from the suggested list. */
const SUBJECTS: Record<string, string[]> = {
  NUR: ['NUM', 'LIT'],
  PRI: ['ENG', 'MTH'],
  JSS: ['ENG', 'MTH'],
  SSS: ['ENG', 'MTH'],
};

/* ---------------- The plans ---------------- */

interface Kid {
  first: string;
  last: string;
  gender: 'Male' | 'Female';
  /** What the school decides at the end of the year (weak students are suggested to repeat). */
  decision: Decision;
  boarder?: boolean;
  /** Gets a student login. */
  login?: boolean;
}
interface ClassPlan {
  branch: string;
  section: string;
  level: string;
  kids: Kid[];
  /** Where promoted students go when it isn't the next class at the same branch. */
  promotedAt?: string;
}
interface SchoolPlan {
  key: string;
  name: string;
  branches: { name: string; sections: string[] }[];
  classes: ClassPlan[];
  boarding?: { branch: string; sections: string[] };
}

const suffix = Date.now().toString(36);
const kid = (
  first: string,
  last: string,
  gender: Kid['gender'],
  decision: Decision,
  extra: Partial<Kid> = {},
): Kid => ({ first, last, gender, decision, ...extra });

const SCHOOL_A: SchoolPlan = {
  key: 'a',
  name: `Rehearsal Secondary ${suffix}`,
  branches: [{ name: 'Main Campus', sections: ['Junior Secondary', 'Senior Secondary'] }],
  classes: [
    {
      branch: 'Main Campus',
      section: 'Junior Secondary',
      level: 'JSS 1',
      kids: [kid('Ada', 'Obi', 'Female', 'Promote'), kid('Bayo', 'Lawal', 'Male', 'Repeat')],
    },
    {
      branch: 'Main Campus',
      section: 'Junior Secondary',
      level: 'JSS 3',
      kids: [kid('Chika', 'Eze', 'Female', 'Promote', { login: true })],
    },
    {
      branch: 'Main Campus',
      section: 'Senior Secondary',
      level: 'SSS 3',
      kids: [
        kid('Dayo', 'Ade', 'Male', 'Graduate', { login: true }),
        kid('Efe', 'Okoro', 'Female', 'Graduate'),
      ],
    },
  ],
};

const SCHOOL_B: SchoolPlan = {
  key: 'b',
  name: `Rehearsal Complete ${suffix}`,
  branches: [
    {
      name: 'Main Campus',
      sections: ['Nursery', 'Primary', 'Junior Secondary', 'Senior Secondary'],
    },
  ],
  boarding: { branch: 'Main Campus', sections: ['Junior Secondary', 'Senior Secondary'] },
  classes: [
    {
      branch: 'Main Campus',
      section: 'Nursery',
      level: 'Nursery 2',
      kids: [kid('Fola', 'Bello', 'Female', 'Promote'), kid('Gbenga', 'Ali', 'Male', 'Promote')],
    },
    {
      branch: 'Main Campus',
      section: 'Primary',
      level: 'Primary 6',
      kids: [kid('Halima', 'Sani', 'Female', 'Promote'), kid('Ike', 'Nnaji', 'Male', 'Repeat')],
    },
    {
      branch: 'Main Campus',
      section: 'Junior Secondary',
      level: 'JSS 1',
      kids: [kid('Jumoke', 'Ola', 'Female', 'Promote', { boarder: true, login: true })],
    },
    {
      branch: 'Main Campus',
      section: 'Senior Secondary',
      level: 'SSS 3',
      kids: [kid('Kunle', 'Ojo', 'Male', 'Graduate', { boarder: true, login: true })],
    },
  ],
};

const SCHOOL_C1: SchoolPlan = {
  key: 'c1',
  name: `Rehearsal Group North ${suffix}`,
  branches: [{ name: 'Main Campus', sections: ['Primary', 'Junior Secondary'] }],
  classes: [
    {
      branch: 'Main Campus',
      section: 'Primary',
      level: 'Primary 6',
      kids: [kid('Lola', 'Fashola', 'Female', 'Promote')],
    },
    {
      branch: 'Main Campus',
      section: 'Junior Secondary',
      level: 'JSS 3',
      kids: [
        kid('Musa', 'Garba', 'Male', 'Graduate', { login: true }),
        kid('Nneka', 'Uche', 'Female', 'Repeat'),
      ],
    },
  ],
};

const SCHOOL_C2: SchoolPlan = {
  key: 'c2',
  name: `Rehearsal Group South ${suffix}`,
  branches: [
    { name: 'Ikoyi Campus', sections: ['Nursery', 'Primary'] },
    { name: 'Lekki Campus', sections: ['Junior Secondary', 'Senior Secondary'] },
  ],
  classes: [
    {
      branch: 'Ikoyi Campus',
      section: 'Primary',
      level: 'Primary 6',
      promotedAt: 'Lekki Campus',
      kids: [kid('Obinna', 'Kalu', 'Male', 'Promote')],
    },
    {
      branch: 'Lekki Campus',
      section: 'Junior Secondary',
      level: 'JSS 1',
      kids: [kid('Peju', 'Alade', 'Female', 'Promote', { login: true })],
    },
    {
      branch: 'Lekki Campus',
      section: 'Senior Secondary',
      level: 'SSS 3',
      kids: [kid('Quadri', 'Bakare', 'Male', 'Graduate', { login: true })],
    },
  ],
};

/* ---------------- People and sessions ---------------- */

interface Person {
  id: string;
  password: string;
  portal: Portal;
  host?: string;
}

interface KidState {
  id: string;
  admissionNo: string;
  parent: Person;
  student?: Person;
}

interface ClassState {
  plan: ClassPlan;
  key: string;
  branchId: string;
  armId: string;
  armName: string;
  teacher: { staffId: string; person: Person };
}

interface SchoolState {
  plan: SchoolPlan;
  schoolId: string;
  host: string;
  admin: Person;
  adminEmail: string;
  /** The Bursar (fees and payments) and the Principal (approves results), hired at setup. */
  bursar: Person;
  principal: Person;
  inviteLink: string;
  branches: Record<string, string>;
  levels: Json[];
  sessionId: string;
  termIds: string[];
  classes: ClassState[];
  kids: Map<Kid, KidState>;
  subjectIds: Record<string, string>;
  tuitionId: string;
  cashId: string;
  bankId: string;
  nextSessionId: string;
  nextTermIds: string[];
}

describe('A school year, from provisioning into the next session (e2e)', () => {
  let t: TestApp;
  const platform: Person = { id: 'tolu@edutrack.ng', password: PASSWORD, portal: 'platform' };
  const sessions = new Map<Person, { at: number; api: Api }>();
  let rotations = 0;
  let phones = 0;
  const phoneBase = (Math.floor(Date.now() / 1000) % 90_000) * 100;

  /* ---------- helpers: time, answers, people ---------- */

  const at = (iso: string) => t.clock.set(Date.parse(`${iso}T08:00:00Z`));
  const today = () => new Date(t.clock.now()).toISOString().slice(0, 10);
  const addDays = (iso: string, n: number) =>
    new Date(Date.parse(`${iso}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10);
  /** A fresh Nigerian mobile number for this run. */
  const newPhone = () => `0816${String(phoneBase + ++phones).padStart(7, '0')}`;

  /** The data of a successful answer; anything else fails with the answer in the message. */
  async function ok(req: PromiseLike<request.Response>): Promise<Json> {
    const res = await req;
    if (res.status >= 300) {
      const r = res as request.Response & { req?: { method?: string; path?: string } };
      throw new Error(
        `${r.req?.method ?? ''} ${r.req?.path ?? ''} → ${res.status} ${JSON.stringify(res.body)}`,
      );
    }
    return res.body.data;
  }

  /**
   * Signs a person in (once per moment on the clock). Months pass between steps, so a password the
   * school's rule has expired is replaced the way the sign-in page asks for.
   */
  async function as(p: Person): Promise<Api> {
    const cached = sessions.get(p);
    if (cached && cached.at === t.clock.nowMs()) return cached.api;
    let res = await login(t, p.id, p.password, { portal: p.portal, host: p.host });
    if (res.status === 403 && res.body.error?.code === 'PASSWORD_EXPIRED') {
      const next = `Rehearsal-${++rotations}-${suffix}!A1`;
      let r = t.http().post('/api/v1/auth/password/expired').set('X-Forwarded-For', nextIp());
      if (p.host) r = r.set('Host', p.host);
      res = await r.send({ portal: p.portal, email: p.id, current: p.password, next });
      if (res.status === 200) p.password = next;
    }
    if (res.status !== 200)
      throw new Error(`Sign-in failed for ${p.id}: ${res.status} ${JSON.stringify(res.body)}`);
    const api = authed(t, res.body.data.accessToken as string, { host: p.host });
    sessions.set(p, { at: t.clock.nowMs(), api });
    return api;
  }

  const tokenOf = (link: string) => decodeURIComponent(link.split('/').pop()!.split('?')[0]!);
  const inviteTo = (to: string) => {
    const m = t.notifications.find(to, 'invitation');
    if (!m) throw new Error(`No invitation for ${to}`);
    return (m.data as InvitationData).link;
  };
  const accept = (link: string, firstName: string, lastName: string, password: string) =>
    ok(
      t
        .http()
        .post(`/api/v1/auth/invitations/${encodeURIComponent(tokenOf(link))}/accept`)
        .set('X-Forwarded-For', nextIp())
        .send({ firstName, lastName, phone: '', password }),
    );

  beforeAll(async () => {
    t = await createTestApp();
    await t.reseed();
  });

  afterAll(async () => {
    t.clock.set(Date.now());
    await t.reseed();
    await t.close();
  });

  /* ---------- provisioning (back office) ---------- */

  async function provision(plan: SchoolPlan): Promise<SchoolState> {
    at(START);
    const office = await as(platform);
    const adminEmail = `admin.${plan.key}.${suffix}@rehearsal.ng`;
    const school = await ok(
      office.post('/api/v1/platform/schools').send({
        name: plan.name,
        legalName: `${plan.name} Ltd`,
        ownership: 'Private',
        registrationNumber: `RC-${plan.key}-${suffix}`,
        email: `info.${plan.key}.${suffix}@rehearsal.ng`,
        phone: '0803 555 0199',
        state: 'Lagos',
        lga: 'Eti Osa',
        brandColor: '#1f6feb',
        branches: plan.branches.map((b) => ({ name: b.name, address: '', sections: b.sections })),
        plan: 'Enterprise',
        startDate: START,
        admins: [
          {
            name: `Ronke ${plan.key.toUpperCase()}`,
            email: adminEmail,
            phone: '',
            position: 'Principal',
            scope: 'All branches',
          },
        ],
      }),
    );
    expect(school).toMatchObject({ name: plan.name, status: 'Onboarding' });
    return {
      plan,
      schoolId: school.id,
      host: school.subdomain,
      adminEmail,
      inviteLink: inviteTo(adminEmail),
      admin: { id: adminEmail, password: `Admin-${plan.key}-${suffix}!A1`, portal: 'school_admin' },
      bursar: { id: '', password: '', portal: 'school_admin' },
      principal: { id: '', password: '', portal: 'school_admin' },
      branches: {},
      levels: [],
      sessionId: '',
      termIds: [],
      classes: [],
      kids: new Map(),
      subjectIds: {},
      tuitionId: '',
      cashId: '',
      bankId: '',
      nextSessionId: '',
      nextTermIds: [],
    };
  }

  /** Adds a staff member with portal access; they accept the invitation and set a password. */
  async function hire(
    s: SchoolState,
    o: {
      key: string;
      first: string;
      role: string;
      position: string;
      kind?: string;
      branchIds?: string[];
    },
  ) {
    const api = await as(s.admin);
    const email = `${o.key}.${s.plan.key}.${suffix}@rehearsal.ng`;
    const staff = await ok(
      api.post('/api/v1/staff').send({
        title: 'Mrs.',
        firstName: o.first,
        lastName: s.plan.key.toUpperCase(),
        gender: 'Female',
        phone: '',
        email,
        address: '',
        emergencyContact: '',
        kind: o.kind ?? 'Teaching',
        position: o.position,
        department: 'Academics',
        employment: 'Full-time',
        since: START,
        branchIds: o.branchIds ?? Object.values(s.branches),
        qualified: [],
        maxPeriods: o.kind === 'Non-teaching' ? 0 : 30,
        access: true,
        role: o.role,
      }),
    );
    expect(staff.account).toBe('Invited');
    const password = `Staff-${o.key}-${s.plan.key}-${suffix}!A1`;
    await accept(inviteTo(email), o.first, s.plan.key.toUpperCase(), password);
    return { staffId: staff.id as string, email, password };
  }

  /* ---------- the story every school goes through ---------- */

  function schoolYear(plan: SchoolPlan, provisioned?: () => SchoolState) {
    let s: SchoolState;
    const levelOf = (branch: string, level: string) =>
      s.levels.find((l) => l.branchId === s.branches[branch] && l.name === level);
    const classesOf = (section?: string) =>
      s.classes.filter((c) => !section || c.plan.section === section);
    const isNursery = (c: ClassState) => SECTION_CODE[c.plan.section] === 'NUR';
    /** Boarders in this class who stay at school next session (and so keep a bed). */
    const boardersStaying = (c: ClassState) =>
      c.plan.kids.some((k) => k.boarder && k.decision !== 'Graduate');
    const kidsOf = (c: ClassState) => c.plan.kids.map((k) => ({ kid: k, ...s.kids.get(k)! }));
    const allKids = () => s.classes.flatMap(kidsOf);
    const admin = () => as(s.admin);

    it(
      'is provisioned from the back office; its first admin accepts and signs in',
      async () => {
        s = provisioned ? provisioned() : await provision(plan);
        at(START);
        await accept(s.inviteLink, 'Ronke', plan.key.toUpperCase(), s.admin.password);
        const signedIn = await login(t, s.admin.id, s.admin.password, { portal: 'school_admin' });
        expect(signedIn.status).toBe(200);
        expect(signedIn.body.data.school.name).toBe(plan.name);
        const office = await as(platform);
        const view = await ok(office.get(`/api/v1/platform/schools/${s.schoolId}`));
        expect(view.currentStep).toBe('School Profile');
      },
      STEP,
    );

    it(
      'sets up the foundation: profile, the session and its terms, sections and classes',
      async () => {
        at(START);
        const api = await admin();
        const setup0 = await ok(api.get('/api/v1/setup'));
        expect(setup0).toMatchObject({ onboarding: true, foundationComplete: false });

        const profile = await ok(api.get('/api/v1/school/profile'));
        const keys = [
          'name',
          'motto',
          'founded',
          'logo',
          'email',
          'phone',
          'website',
          'street',
          'city',
          'lga',
          'state',
          'approvingBody',
          'approvalNumber',
          'cacNumber',
          'certificate',
        ];
        await ok(
          api.put('/api/v1/school/profile').send({
            ...Object.fromEntries(keys.map((k) => [k, profile[k]])),
            motto: 'Learning for life',
            street: '1 Admiralty Way',
            city: 'Lekki',
            approvingBody: 'Lagos State Ministry of Education',
            approvalNumber: `LSMOE/${plan.key}/${suffix}`,
          }),
        );

        const created = await ok(
          api.post(`${A}/sessions`).send({
            name: SESSION.name,
            start: SESSION.start,
            end: SESSION.end,
            structure: '3 terms',
            termNames: TERMS.map((x) => x.name),
            copy: [],
          }),
        );
        expect(created.status).toBe('Active');
        s.sessionId = created.id;
        const terms = await ok(
          api.put(`${A}/sessions/${s.sessionId}/terms`).send({
            terms: TERMS.map((x, i) => ({
              id: created.terms[i].id,
              name: x.name,
              start: x.start,
              end: x.end,
              events: [],
            })),
          }),
        );
        s.termIds = terms.terms.map((x: { id: string }) => x.id);
        expect(terms.terms.map((x: { status: string }) => x.status)).toEqual([
          'Active',
          'Upcoming',
          'Upcoming',
        ]);

        // Sections came from provisioning; secondary students get logins.
        const sections = (await ok(api.get(`${A}/sections`))).sections as Json[];
        expect(sections.map((x) => x.name as string).sort((a, b) => a.localeCompare(b))).toEqual(
          [...new Set(plan.branches.flatMap((b) => b.sections))].sort(),
        );
        await ok(
          api.put(`${A}/sections`).send({
            sections: sections.map((x) => ({
              id: x.id,
              name: x.name,
              code: x.code,
              description: x.description,
              studentLogins: ['JSS', 'SSS'].includes(x.code),
            })),
          }),
        );
        await ok(api.post('/api/v1/setup/steps/academic-sections/complete'));
        const classes = await ok(api.post(`${A}/classes/defaults`));
        await ok(api.post('/api/v1/setup/steps/classes-arms/complete'));
        s.levels = classes.levels;
        for (const b of classes.branches as { id: string; name: string }[])
          s.branches[b.name] = b.id;
        for (const b of plan.branches)
          for (const sec of b.sections)
            expect(
              s.levels.some((l) => l.branchId === s.branches[b.name] && l.section === sec),
            ).toBe(true);

        const setup = await ok(api.get('/api/v1/setup'));
        expect(setup.foundationComplete).toBe(true);
      },
      STEP,
    );

    it(
      'sets subjects, the curriculum, grading per section and promotion rules',
      async () => {
        at(START);
        const api = await admin();
        await ok(api.post(`${A}/subjects/defaults`));
        const v = await ok(api.get(`${A}/curriculum`));
        for (const sub of v.subjects as { id?: string; code: string }[])
          if (sub.id) s.subjectIds[sub.code] = sub.id;
        // Keep two subjects (learning areas in Nursery) per section, compulsory everywhere.
        const curriculum: Record<string, Record<string, Record<string, 'C'>>> = {};
        for (const [section, levels] of Object.entries(v.curriculum as Record<string, Json>)) {
          const codes = SUBJECTS[SECTION_CODE[section]!]!;
          curriculum[section] = Object.fromEntries(
            Object.keys(levels).map((level) => [
              level,
              Object.fromEntries(codes.map((c) => [c, 'C' as const])),
            ]),
          );
        }
        await ok(api.put(`${A}/curriculum`).send({ curriculum, groups: [] }));
        const after = await ok(api.get(`${A}/curriculum`));
        for (const c of plan.classes)
          expect(Object.keys(after.curriculum[c.section][c.level]).sort()).toEqual(
            [...SUBJECTS[SECTION_CODE[c.section]!]!].sort(),
          );

        // Grading: the suggested scheme per section (ratings for Nursery); rules for the rest.
        const a = await ok(api.get(`${A}/assessment`));
        const sections = a.sections as { name: string; code: string }[];
        const promotion: Record<string, { minAverage: number | null; mustPass: string[] }> = {};
        for (const sec of sections) {
          if (sec.code === 'NUR') continue;
          const maths = (a.promotionSubjects[sec.name] as { id: string; name: string }[]).find(
            (x) => x.name === 'Mathematics',
          )!;
          promotion[sec.name] = { minAverage: 45, mustPass: [maths.id] };
        }
        const saved = await ok(
          api.put(`${A}/assessment`).send({
            same: false,
            schemes: Object.fromEntries(sections.map((x) => [x.name, defaultScheme(x.code)])),
            rounding: 'Whole number',
            passMark: 40,
            promotion,
          }),
        );
        expect(saved.missing).toEqual([]);
        for (const sec of sections)
          expect(saved.promotion[sec.name].minAverage).toBe(sec.code === 'NUR' ? null : 45);
      },
      STEP,
    );

    it(
      'hires a Bursar and a Principal, who accept their invitations',
      async () => {
        at(START);
        const bursar = await hire(s, {
          key: 'bursar',
          first: 'Bursar',
          role: 'Bursar',
          position: 'Bursar',
          kind: 'Non-teaching',
        });
        s.bursar = { id: bursar.email, password: bursar.password, portal: 'school_admin' };
        const principal = await hire(s, {
          key: 'principal',
          first: 'Principal',
          role: 'Principal',
          position: 'Principal',
        });
        s.principal = { id: principal.email, password: principal.password, portal: 'school_admin' };
        expect(await ok((await as(s.bursar)).get(`${F}/overview`))).toBeTruthy();
      },
      STEP,
    );

    it(
      'invites a teacher per class, who accepts and gets the class and its subjects',
      async () => {
        at(START);
        const api = await admin();
        for (const [i, c] of plan.classes.entries()) {
          const level = levelOf(c.branch, c.level);
          expect(level, `${c.branch} ${c.level}`).toBeTruthy();
          const arm = level.arms[0];
          const hired = await hire(s, {
            key: `teacher${i}`,
            first: `Teacher${i}`,
            role: 'Teacher',
            position: 'Teacher',
            branchIds: [s.branches[c.branch]!],
          });
          const staff = { id: hired.staffId };
          const person: Person = {
            id: hired.email,
            password: hired.password,
            portal: 'teacher',
            host: s.host,
          };
          const cls: ClassState = {
            plan: c,
            key: level.id,
            branchId: s.branches[c.branch]!,
            armId: arm.id,
            armName: arm.name,
            teacher: { staffId: staff.id, person },
          };
          s.classes.push(cls);
          await ok(api.put(`${A}/classes/arms/${arm.id}`).send({ classTeacherId: staff.id }));
          // Nursery's class teacher rates every learning area; elsewhere subjects are assigned.
          if (!isNursery(cls))
            for (const code of SUBJECTS[SECTION_CODE[c.section]!]!)
              await ok(
                api
                  .post(`${A}/assignments`)
                  .send({ teacherId: staff.id, subject: code, armId: arm.id }),
              );
          const me = await ok((await as(person)).get('/api/v1/me'));
          expect(me).toMatchObject({ isClassTeacher: true, classArm: { name: arm.name } });
        }
      },
      STEP,
    );

    it(
      'sets up fees: tuition per class, published for First Term, and the bursary accounts',
      async () => {
        at(START);
        const api = await as(s.bursar);
        await ok(api.post(`${F}/fees/start`).send({ mode: 'tuition' }));
        const fees = await ok(api.get(`${F}/fees`));
        s.tuitionId = (fees.items as { id: string; name: string }[]).find(
          (x) => x.name === 'Tuition',
        )!.id;
        for (const branchId of Object.values(s.branches)) {
          const view = await ok(
            api.get(`${F}/fees/structure?term=${s.termIds[0]}&branch=${branchId}`),
          );
          const amounts: Record<string, Record<string, number | null>> = {};
          for (const sec of view.sections as Json[])
            for (const l of sec.levels as Json[])
              amounts[l.name] = {
                ...l.amounts,
                [s.tuitionId]: TUITION[SECTION_CODE[sec.name] ?? 'PRI'] ?? 180_000,
              };
          await ok(
            api.put(`${F}/fees/structure`).send({ termId: s.termIds[0], branchId, amounts }),
          );
          const pub = await ok(
            api.post(`${F}/fees/structure/publish`).send({ termId: s.termIds[0], branchId }),
          );
          expect(pub.status).toBe('Published');
        }
        s.cashId = (
          await ok(
            api.post(`${F}/accounts`).send({
              name: 'Bursary cash',
              kind: 'Cash',
              branchId: null,
              openingBalance: 0,
              openingDate: START,
            }),
          )
        ).id;
        s.bankId = (
          await ok(
            api.post(`${F}/accounts`).send({
              name: 'Fees collection',
              kind: 'Bank',
              bank: 'GTBank',
              accountNumber: '0123456789',
              accountName: plan.name,
              branchId: null,
              showToParents: true,
              openingBalance: 0,
              openingDate: START,
            }),
          )
        ).id;
      },
      STEP,
    );

    it(
      'admits students into their classes and invites their parents, who accept',
      async () => {
        at(addDays(SESSION.start, 1));
        const api = await admin();
        for (const c of s.classes)
          for (const k of c.plan.kids) {
            const email = `parent.${k.first.toLowerCase()}.${suffix}@rehearsal.ng`;
            const admitted = await ok(
              api.post('/api/v1/admissions').send({
                applicationId: null,
                surname: k.last,
                firstName: k.first,
                otherNames: '',
                gender: k.gender,
                dateOfBirth: '2012-03-04',
                stateOfOrigin: 'lagos',
                previousSchool: '',
                guardian: { mode: 'new', name: `Mr. ${k.last}`, phone: newPhone(), email },
                relationship: 'Father',
                paysFees: true,
                invite: false,
                branch: c.plan.branch,
                level: c.plan.level,
                arm: c.armName.slice(-1),
                admissionType: 'New intake',
                admissionDate: '',
                religious: '',
                elective: '',
                documents: { birth: 'birth.pdf', photo: null, report: null },
                billing: 'full',
                siblingDiscount: false,
              }),
            );
            expect(admitted.className).toBe(c.armName);
            expect(admitted.invited).toBe(false);
            const parent: Person = {
              id: email,
              password: `Parent-${k.first}-${suffix}!A1`,
              portal: 'parent',
              host: s.host,
            };
            s.kids.set(k, { id: admitted.studentId, admissionNo: admitted.admissionNo, parent });
          }

        // Admission creates no accounts: the school invites each class's parents, who accept.
        for (const c of s.classes) {
          const sent = await ok(
            api.post('/api/v1/guardians/invite').send({ className: c.armName }),
          );
          expect(sent.invited).toBe(c.plan.kids.length);
          for (const k of kidsOf(c)) {
            await accept(inviteTo(k.parent.id), 'Parent', k.kid.last, k.parent.password);
            const children = await ok((await as(k.parent)).get('/api/v1/parent/children'));
            expect(children).toEqual([expect.objectContaining({ id: k.id, className: c.armName })]);
          }
        }

        // Student logins: slips with a one-time password, changed at the first sign-in.
        const wanted = allKids().filter((x) => x.kid.login);
        if (wanted.length) {
          const slips = await ok(
            api.post('/api/v1/students/logins').send({ studentIds: wanted.map((x) => x.id) }),
          );
          expect(slips.created).toBe(wanted.length);
          for (const slip of slips.slips as { studentId: string; oneTimePassword: string }[]) {
            const k = wanted.find((x) => x.id === slip.studentId)!;
            const person: Person = {
              id: k.admissionNo,
              password: slip.oneTimePassword,
              portal: 'student',
              host: s.host,
            };
            await as(person); // replaces the one-time password
            s.kids.get(k.kid)!.student = person;
          }
        }
      },
      STEP,
    );

    if (plan.boarding) {
      it(
        'takes boarders into a hostel room and bed',
        async () => {
          at(addDays(SESSION.start, 1));
          const api = await admin();
          const settings = await ok(api.get('/api/v1/boarding/settings'));
          const branchId = s.branches[plan.boarding!.branch]!;
          const campus = (settings.campuses as Json[]).find((x) => x.branchId === branchId);
          await ok(
            api.put('/api/v1/boarding/settings').send({
              campuses: [
                {
                  branchId,
                  sections: (campus.sections as Json[])
                    .filter((x) => plan.boarding!.sections.includes(x.name))
                    .map((x) => ({
                      sectionId: x.sectionId,
                      boarding: true,
                      levelIds: x.levels.map((l: { id: string }) => l.id),
                    })),
                },
              ],
            }),
          );
          for (const gender of ['Boys', 'Girls']) {
            const hostel = await ok(
              api
                .post('/api/v1/boarding/hostels')
                .send({ branchId, name: `${gender} House`, gender }),
            );
            const built = await ok(
              api.post(`/api/v1/boarding/hostels/${hostel.id}/rooms/generate`).send({
                count: 2,
                prefix: 'Room',
                startAt: 1,
                capacity: 4,
                bedStyle: 'letters',
              }),
            );
            for (const k of allKids().filter(
              (x) => x.kid.boarder && (x.kid.gender === 'Male') === (gender === 'Boys'),
            )) {
              const b = await ok(
                api.put(`/api/v1/boarding/students/${k.id}`).send({ boarding: true }),
              );
              expect(b).toMatchObject({ boarding: true, status: 'Boarder' });
              const placed = await ok(
                api
                  .put('/api/v1/boarding/allocations')
                  .send({ studentId: k.id, roomId: built.rooms[0].id }),
              );
              expect(placed.place).toMatchObject({ hostel: `${gender} House`, room: 'Room 1' });
            }
          }
        },
        STEP,
      );
    }

    /* ---------- the terms ---------- */

    const scoresFor = (k: Kid, components: number, termIndex: number) =>
      k.decision === 'Repeat'
        ? [6, 5, 20 + termIndex].slice(0, components)
        : [16, 15 + termIndex, 72].slice(0, components);

    for (const [i, term] of TERMS.entries()) {
      it(
        `${term.name}: bills every student from the fee structure and takes payments`,
        async () => {
          at(term.midterm);
          const api = await as(s.bursar);
          const termId = s.termIds[i]!;
          for (const branchId of Object.values(s.branches)) {
            if (i > 0) {
              await ok(
                api
                  .post(`${F}/fees/structure/copy`)
                  .send({ fromTermId: s.termIds[i - 1], toTermId: termId, branchId }),
              );
              await ok(api.post(`${F}/fees/structure/publish`).send({ termId, branchId }));
            }
            const body = { termId, branchId, issue: true };
            const preview = await ok(api.post(`${F}/invoices/generate/preview`).send(body));
            const kidsHere = allKids().filter(
              (x) => s.classes.find((c) => c.plan.kids.includes(x.kid))!.branchId === branchId,
            );
            if (preview.toCreate) await ok(api.post(`${F}/invoices/generate`).send(body));
            // Admission left a draft for First Term; issuing it bills those students too.
            const drafts = (
              await ok(api.get(`${F}/invoices?term=${termId}&pageSize=100&status=Draft`))
            ).data as { id: string }[];
            if (drafts.length)
              await ok(api.post(`${F}/invoices/issue`).send({ ids: drafts.map((d) => d.id) }));
            const rows = (await ok(api.get(`${F}/invoices?term=${termId}&pageSize=100`)))
              .data as Json[];
            for (const k of kidsHere) {
              const inv = rows.filter((r) => r.studentKey === k.id);
              expect(inv, `${k.kid.first}'s ${term.name} invoice`).toHaveLength(1);
              expect(inv[0].status).not.toBe('Draft');
              expect(inv[0].total).toBeGreaterThan(0);
            }
          }

          // One family pays cash at the bursary; another transfers and the bursar verifies it.
          const [cash, transfer] = allKids();
          const before = await ok(api.get(`${F}/students/${cash!.id}`));
          const paid = await ok(
            api.post(`${F}/payments`).send({
              studentKey: cash!.id,
              amount: before.outstanding,
              date: today(),
              method: 'Cash',
              accountId: s.cashId,
              reference: '',
              payer: '',
              note: 'Paid at the bursary',
              allocations: [],
              matched: false,
            }),
          );
          expect(paid.status).toBe('Confirmed');
          expect((await ok(api.get(`${F}/students/${cash!.id}`))).outstanding).toBe(0);
          if (transfer) {
            const owed = (await ok(api.get(`${F}/students/${transfer.id}`))).outstanding;
            const p = await ok(
              api.post(`${F}/payments`).send({
                studentKey: transfer.id,
                amount: 50_000,
                date: today(),
                method: 'Bank transfer',
                accountId: s.bankId,
                reference: `NIP/${plan.key}/${i}/${suffix}`,
                payer: '',
                note: '',
                allocations: [],
                matched: false,
              }),
            );
            expect(p.status).toBe('Pending verification');
            expect((await ok(api.post(`${F}/payments/${p.id}/verify`))).status).toBe('Confirmed');
            expect((await ok(api.get(`${F}/students/${transfer.id}`))).outstanding).toBe(
              owed - 50_000,
            );
          }
        },
        STEP,
      );

      it(
        `${term.name}: class teachers take the register`,
        async () => {
          at(term.midterm);
          for (const c of s.classes) {
            const teacher = await as(c.teacher.person);
            const day = await ok(teacher.get(`/api/v1/class-teacher/register?date=${today()}`));
            expect(day.lock ?? null).toBeNull();
            expect(day.arm).toBe(c.armName);
            const ids = kidsOf(c).map((x) => x.id);
            expect((day.rows as { studentId: string }[]).map((r) => r.studentId).sort()).toEqual(
              [...ids].sort(),
            );
            const saved = await ok(
              teacher.put(`/api/v1/class-teacher/register/${today()}`).send({
                marks: ids.map((studentId, n) => ({
                  studentId,
                  status: n === 0 && i === 1 ? 'Absent' : 'Present',
                })),
              }),
            );
            expect(saved.register.taken).toBe(true);
          }
        },
        STEP,
      );

      it(
        `${term.name}: teachers enter scores, the office approves and publishes every class`,
        async () => {
          at(term.midterm);
          const api = await admin();
          const office = await as(s.principal);
          for (const c of s.classes) {
            const teacher = await as(c.teacher.person);
            const mine = await ok(teacher.get('/api/v1/results'));
            expect(mine.termId).toBe(s.termIds[i]);
            const sheets = (mine.sheets as Json[]).filter((x) => x.arm === c.armName);
            expect(
              sheets.map((x) => x.subject as string).sort((a, b) => a.localeCompare(b)),
            ).toEqual([...SUBJECTS[SECTION_CODE[c.plan.section]!]!].sort());
            for (const sh of sheets) {
              const sheet = await ok(teacher.get(`/api/v1/results/${sh.id}`));
              const rows = (sheet.rows as { studentId: string }[]).map((r) => {
                const k = kidsOf(c).find((x) => x.id === r.studentId)!.kid;
                return {
                  studentId: r.studentId,
                  scores: isNursery(c)
                    ? [k.decision === 'Repeat' ? 4 : 1]
                    : scoresFor(k, sheet.components.length, i),
                };
              });
              expect(rows).toHaveLength(c.plan.kids.length);
              await ok(
                teacher
                  .put(`/api/v1/results/${sh.id}/scores`)
                  .send({ rows, revision: sheet.revision }),
              );
              const sub = await ok(teacher.post(`/api/v1/results/${sh.id}/submit`));
              expect(sub.status).toBe('Under review');
              const approved = await ok(
                office.post(`${R}/sheets/${c.armId}/${sh.subject}/approve`).send({}),
              );
              expect(approved.status).toBe('Approved');
            }
            for (const k of kidsOf(c))
              await ok(
                teacher.put(`/api/v1/class-teacher/report-cards/${k.id}`).send(
                  isNursery(c)
                    ? {
                        remark: `${k.kid.first} had a cheerful, curious term with us.`,
                        height: 104 + i,
                        weight: 17 + i,
                      }
                    : {
                        remark: `${k.kid.first} worked steadily through the ${term.name.toLowerCase()}.`,
                        ratings: {
                          Punctuality: 4,
                          Neatness: 4,
                          Attentiveness: 4,
                          'Relationship with others': 4,
                          Leadership: 3,
                        },
                      },
                ),
              );
            const check = await ok(api.get(`${R}/publish/${c.armId}`));
            expect(check.notApproved).toEqual([]);
            const pub = await api.post(`${R}/publish/${c.armId}`).send({ acknowledged: true });
            expect([pub.status, pub.body.message]).toEqual([
              200,
              `${c.armName} results published.`,
            ]);
          }
        },
        STEP,
      );

      it(
        `${term.name}: parents and students read the published report cards`,
        async () => {
          at(term.midterm);
          for (const c of s.classes)
            for (const k of kidsOf(c)) {
              const parent = await as(k.parent);
              const r = await ok(
                parent.get(`/api/v1/parent/children/${k.id}/results?term=${s.termIds[i]}`),
              );
              expect(r.status, `${k.kid.first}'s ${term.name} card`).toBe('published');
              expect(r.card.title).toBe(`${term.name} Report · ${SESSION.name}`);
              expect(r.card.subjects).toHaveLength(SUBJECTS[SECTION_CODE[c.plan.section]!]!.length);
              if (i === 2 && !isNursery(c))
                expect(r.card.cumulative?.terms).toEqual(TERMS.map((x) => x.name));
              if (k.student) {
                const me = await as(k.student);
                const mine = await ok(me.get(`/api/v1/student/results?term=${s.termIds[i]}`));
                expect(mine.status).toBe('published');
                expect(mine.card.title).toBe(r.card.title);
              }
            }
        },
        STEP,
      );

      it(
        `closes ${term.name}${TERMS[i + 1] ? ` and opens ${TERMS[i + 1]!.name}` : ''}`,
        async () => {
          at(addDays(term.end, 1));
          const api = await admin();
          const res = await ok(api.post(`${A}/terms/${s.termIds[i]}/close`));
          expect(res.next).toBe(TERMS[i + 1]?.name ?? null);
          if (!TERMS[i + 1]) return;
          // The new term starts with last term's teachers.
          const copied = await ok(api.post(`${A}/assignments/copy-previous`));
          expect(copied.copied).toBe(classesOf().filter((c) => !isNursery(c)).length * 2);
        },
        STEP,
      );
    }

    /* ---------- the end of the year ---------- */

    it(
      `creates ${NEXT.name} and applies each class's promotion decisions`,
      async () => {
        at(addDays(TERMS[2]!.end, 3));
        const api = await admin();
        const views = await ok(api.get(`${A}/sessions`));
        const created = await ok(
          api.post(`${A}/sessions`).send({
            name: NEXT.name,
            start: NEXT.start,
            end: NEXT.end,
            structure: '3 terms',
            termNames: NEXT_TERMS.map((x) => x.name),
            copy: (views.copyAreas as { id: string }[]).map((x) => x.id),
          }),
        );
        expect(created.status).toBe('Upcoming');
        s.nextSessionId = created.id;
        const terms = await ok(
          api.put(`${A}/sessions/${s.nextSessionId}/terms`).send({
            terms: NEXT_TERMS.map((x, n) => ({
              id: created.terms[n].id,
              name: x.name,
              start: x.start,
              end: x.end,
              events: [],
            })),
          }),
        );
        s.nextTermIds = terms.terms.map((x: { id: string }) => x.id);

        for (const c of s.classes) {
          if (c.plan.promotedAt || boardersStaying(c)) continue; // their own steps below
          const v = await ok(api.get(`${P}?class=${encodeURIComponent(c.key)}`));
          expect(v).toMatchObject({ from: SESSION.name, to: NEXT.name });
          const decisions = kidsOf(c).map((k) => {
            const row = (v.students as Json[]).find((x) => x.id === k.id);
            expect(row, `${k.kid.first} on the promotion list`).toBeTruthy();
            // Scores drive the suggestion; Nursery (ratings) and final classes are decided by staff.
            if (!isNursery(c) && k.kid.decision !== 'Graduate')
              expect(row.suggestion, `${k.kid.first}'s suggestion`).toBe(k.kid.decision);
            return { studentId: k.id, decision: k.kid.decision, reason: '' };
          });
          await ok(api.put(`${P}/${c.key}`).send({ decisions }));
          const applied = await ok(api.post(`${P}/${c.key}/apply`));
          expect(applied.applied).toBe(true);
        }
      },
      STEP,
    );

    const decideAndApply = async (c: ClassState) => {
      const api = await admin();
      const decisions = kidsOf(c).map((k) => ({
        studentId: k.id,
        decision: k.kid.decision,
        reason: '',
      }));
      await ok(api.put(`${P}/${c.key}`).send({ decisions }));
      return ok(api.post(`${P}/${c.key}/apply`));
    };

    if (plan.classes.some((c) => c.kids.some((k) => k.boarder && k.decision !== 'Graduate'))) {
      it(
        'promotes boarders, who keep their room and bed in 2028/2029',
        async () => {
          for (const c of s.classes.filter(boardersStaying)) {
            expect((await decideAndApply(c)).applied).toBe(true);
            for (const k of kidsOf(c).filter(
              (x) => x.kid.boarder && x.kid.decision !== 'Graduate',
            )) {
              const [before, after] = await Promise.all(
                [s.sessionId, s.nextSessionId].map((sessionId) =>
                  t.prisma.enrollment.findFirstOrThrow({
                    where: { studentId: k.id, sessionId },
                    select: {
                      boarding: true,
                      bedAllocation: { select: { roomId: true, bed: true } },
                    },
                  }),
                ),
              );
              expect(after.boarding, `${k.kid.first} still boards`).toBe(true);
              expect(after.bedAllocation, `${k.kid.first}'s bed`).toEqual(before!.bedAllocation);
            }
          }
        },
        STEP,
      );
    }

    const crossBranch = plan.classes.filter((c) => c.promotedAt);
    for (const cp of crossBranch) {
      // Primary 6 at a Nursery/Primary campus moves up to JSS 1 at the group's secondary campus.
      it(
        `promotes ${cp.level} at ${cp.branch} into the next class at ${cp.promotedAt}`,
        async () => {
          const c = s.classes.find((x) => x.plan === cp)!;
          const applied = await decideAndApply(c);
          expect(applied.applied).toBe(true);
          expect(applied.nextBranch).toBe(cp.promotedAt);
        },
        STEP,
      );
    }

    it(
      `starts ${NEXT.name}; ${SESSION.name} moves to Closing and then closes`,
      async () => {
        at(addDays(TERMS[2]!.end, 3));
        const api = await admin();
        const started = await ok(api.post(`${A}/sessions/${s.nextSessionId}/start`));
        expect(started.terms[0].status).toBe('Active');
        const check = await ok(api.get(`${A}/sessions/${s.sessionId}/close`));
        expect(
          (check.checklist.items as { label: string; status: string }[]).filter(
            (x) => x.status === 'Blocking',
          ),
        ).toEqual([]);
        expect(check.checklist.canClose).toBe(true);
        const closed = await ok(api.post(`${A}/sessions/${s.sessionId}/close`));
        expect(closed.session.status).toBe('Closed');
      },
      STEP,
    );

    it(
      `starts ${NEXT.name} with last year's curriculum, grading and teachers`,
      async () => {
        at(NEXT.firstDay);
        for (const c of s.classes) {
          // Each teacher has the same score sheets in the new First Term, set up as last year.
          const teacher = await as(c.teacher.person);
          const mine = await ok(teacher.get('/api/v1/results'));
          expect(mine.termId, `${c.armName}: the new First Term`).toBe(s.nextTermIds[0]);
          const sheets = (mine.sheets as Json[]).filter((x) => x.arm === c.armName);
          expect(
            sheets.map((x) => x.subject as string).sort((a, b) => a.localeCompare(b)),
            `${c.armName}: sheets carried over`,
          ).toEqual([...SUBJECTS[SECTION_CODE[c.plan.section]!]!].sort());
          const sheet = await ok(teacher.get(`/api/v1/results/${sheets[0]!.id}`));
          // The scheme came across too: CA 1, CA 2 and the exam, or one rating in Nursery.
          expect(sheet.components, `${c.armName}: assessment`).toHaveLength(isNursery(c) ? 1 : 3);
        }
      },
      STEP,
    );

    it(
      `opens ${NEXT.name}: new classes, leavers read-only, last year's reports, the first register`,
      async () => {
        at(NEXT.firstDay);
        const api = await admin();
        const classes = await ok(api.get(`${A}/classes`));
        const armOf = (branchId: string, level: string) =>
          (classes.levels as Json[]).find((l) => l.branchId === branchId && l.name === level)
            ?.arms[0];
        const nextLevel = (c: ClassState) =>
          (classes.levels as Json[]).find((l) => l.id === c.key)?.next as string | null;

        // Where everyone should be now.
        const where = new Map<string, { armId: string; armName: string; branchId: string }>();
        for (const c of s.classes)
          for (const k of kidsOf(c)) {
            if (k.kid.decision === 'Graduate' || c.plan.promotedAt) continue;
            const level = k.kid.decision === 'Repeat' ? c.plan.level : nextLevel(c)!;
            const arm = armOf(c.branchId, level);
            where.set(k.id, { armId: arm.id, armName: arm.name, branchId: c.branchId });
          }

        for (const c of s.classes)
          for (const k of kidsOf(c)) {
            const detail = await ok(api.get(`/api/v1/students/${k.id}`));
            const parent = await as(k.parent);
            const children = (await ok(parent.get('/api/v1/parent/children'))) as Json[];
            const child = children.find((x) => x.id === k.id);
            if (k.kid.decision === 'Graduate') {
              expect(detail.status, `${k.kid.first} graduated`).toBe('Graduated');
              expect(child, `${k.kid.first} still on the parent's list`).toBeTruthy();
              expect(child.leftOn).toBeTruthy();
              expect(child.access).not.toBe('full');
            } else if (where.has(k.id)) {
              expect(detail.className, `${k.kid.first}'s class`).toBe(where.get(k.id)!.armName);
              expect(child).toMatchObject({ className: where.get(k.id)!.armName, access: 'full' });
              if (k.kid.boarder) {
                const b = await ok(api.get(`/api/v1/boarding/students/${k.id}`));
                expect(b).toMatchObject({ boarding: true, status: 'Boarder' });
              }
            }
            // Last year's Third Term report is still there for the family.
            const old = await ok(
              parent.get(`/api/v1/parent/children/${k.id}/results?term=${s.termIds[2]}`),
            );
            expect(old.status, `${k.kid.first}'s last report`).toBe('published');
            if (k.student && k.kid.decision === 'Graduate') {
              // A leaver's own login closes; their parents keep the read-only history.
              const closed = await login(t, k.student.id, k.student.password, {
                portal: 'student',
                host: s.host,
              });
              expect([closed.status, closed.body.error?.code]).toEqual([
                403,
                'ACCOUNT_DEACTIVATED',
              ]);
            } else if (k.student) {
              const me = await as(k.student);
              const mine = await ok(me.get(`/api/v1/student/results?term=${s.termIds[2]}`));
              expect(mine.status).toBe('published');
            }
          }

        // Each class with students gets a class teacher for the year, who takes the first register.
        const arms = new Map<string, { armName: string; branchId: string; ids: string[] }>();
        for (const [id, w] of where) {
          const a = arms.get(w.armId) ?? { armName: w.armName, branchId: w.branchId, ids: [] };
          a.ids.push(id);
          arms.set(w.armId, a);
        }
        const pool = [...s.classes];
        for (const [armId, a] of arms) {
          const same = pool.find((c) => c.armId === armId);
          const teacherOf =
            same ??
            pool.find((c) => c.branchId === a.branchId && ![...arms.keys()].includes(c.armId)) ??
            pool.find((c) => c.branchId === a.branchId)!;
          pool.splice(pool.indexOf(teacherOf), 1);
          if (same) {
            // Class teachers carry over with the session: the same arm keeps its teacher.
            const arm = await ok(api.get(`${A}/classes/${armId}`));
            expect(arm.arm.classTeacherId).toBe(same.teacher.staffId);
          } else {
            // Moving a teacher to another class: free their old class first.
            await ok(
              api.put(`${A}/classes/arms/${teacherOf.armId}`).send({ classTeacherId: null }),
            );
            await ok(
              api
                .put(`${A}/classes/arms/${armId}`)
                .send({ classTeacherId: teacherOf.teacher.staffId }),
            );
          }
          const teacher = await as(teacherOf.teacher.person);
          const day = await ok(teacher.get(`/api/v1/class-teacher/register?date=${today()}`));
          expect(day.lock ?? null).toBeNull();
          expect(day.arm).toBe(a.armName);
          expect((day.rows as { studentId: string }[]).map((r) => r.studentId).sort()).toEqual(
            [...a.ids].sort(),
          );
          const saved = await ok(
            teacher.put(`/api/v1/class-teacher/register/${today()}`).send({
              marks: a.ids.map((studentId) => ({ studentId, status: 'Present' })),
            }),
          );
          expect(saved.register.taken).toBe(true);
        }
      },
      STEP,
    );
  }

  /* ---------- the three schools ---------- */

  describe('School A: one campus, secondary only, day students', () => {
    schoolYear(SCHOOL_A);
  });

  describe('School B: nursery to secondary on one campus, with boarders', () => {
    schoolYear(SCHOOL_B);
  });

  describe('School C: a group of two schools, one with two branches', () => {
    let north: SchoolState;
    let south: SchoolState;

    it(
      'provisions both schools and puts them in a group with a group owner',
      async () => {
        north = await provision(SCHOOL_C1);
        south = await provision(SCHOOL_C2);
        const office = await as(platform);
        const group = await ok(
          office.post('/api/v1/platform/groups').send({ name: `Rehearsal Group ${suffix}` }),
        );
        for (const sc of [north, south])
          await ok(
            office
              .post(`/api/v1/platform/groups/${group.id}/schools`)
              .send({ schoolId: sc.schoolId }),
          );
        const owner = `owner.${suffix}@rehearsal.ng`;
        await ok(
          office
            .post(`/api/v1/platform/groups/${group.id}/staff`)
            .send({ name: 'Chief Tunde Bello', email: owner, role: 'Group owner' }),
        );
        const password = `Owner-${suffix}!A1`;
        await accept(inviteTo(owner), 'Tunde', 'Bello', password);
        const signedIn = await login(t, owner, password);
        expect(signedIn.status).toBe(200);
        const overview = await ok(
          authed(t, signedIn.body.data.accessToken as string).get('/api/v1/group/overview'),
        );
        expect((overview.schools as { name: string }[]).map((x) => x.name).sort()).toEqual(
          [SCHOOL_C1.name, SCHOOL_C2.name].sort(),
        );
      },
      STEP,
    );

    describe('C North: Primary and Junior Secondary', () => {
      schoolYear(SCHOOL_C1, () => north);
    });

    describe('C South: Nursery and Primary at Ikoyi, Secondary at Lekki', () => {
      schoolYear(SCHOOL_C2, () => south);
    });
  });
});
