/* eslint-disable @typescript-eslint/no-explicit-any -- the scenarios read many screens' answers loosely */
import type request from 'supertest';
import type { InvitationData } from '../../src/notifications/templates/templates.js';
import { defaultScheme } from '../../src/school/curriculum/curriculum-defaults.js';
import { authed, login, nextIp, PASSWORD, type TestApp } from './test-app.js';

/**
 * A driver for the school-setup scenario specs (test/school-year-*.e2e-spec.ts). It provisions a
 * brand-new school in the back office and walks it through the year with the API calls the apps
 * make, the way test/school-year.e2e-spec.ts does for its three layouts. Each helper fails with the
 * API's own answer, so a broken step reads like what the school would see.
 */

export type Api = ReturnType<typeof authed>;
export type Json = any;
export type Portal = 'school_admin' | 'teacher' | 'parent' | 'student' | 'platform';

export const A = '/api/v1/academics';
export const R = '/api/v1/academics/results';
export const P = '/api/v1/academics/promotion';
export const F = '/api/v1/finance';
export const DAY = 86_400_000;
/** A long budget for scenario steps (many calls each). */
export const STEP = 300_000;

export const SECTION_CODE: Record<string, string> = {
  Nursery: 'NUR',
  Primary: 'PRI',
  'Junior Secondary': 'JSS',
  'Senior Secondary': 'SSS',
};

/** Someone who signs in: their handle, password and portal (and the school host for portals). */
export interface Person {
  id: string;
  password: string;
  portal: Portal;
  host?: string;
}

/** The data of a successful answer; anything else fails with the answer in the message. */
export async function ok(req: PromiseLike<request.Response>): Promise<Json> {
  const res = await req;
  if (res.status >= 300) {
    const r = res as request.Response & { req?: { method?: string; path?: string } };
    throw new Error(
      `${r.req?.method ?? ''} ${r.req?.path ?? ''} → ${res.status} ${JSON.stringify(res.body)}`,
    );
  }
  return res.body.data;
}

/** A refused answer's status, code and message (fails the test if it succeeded). */
export async function refused(req: PromiseLike<request.Response>) {
  const res = await req;
  if (res.status < 400)
    throw new Error(`Expected a refusal, got ${res.status} ${JSON.stringify(res.body)}`);
  return {
    status: res.status,
    code: res.body.error?.code as string | undefined,
    message: res.body.message as string,
  };
}

export const addDays = (iso: string, n: number) =>
  new Date(Date.parse(`${iso}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10);

/** The calendar of a full session (a Tuesday in each term's middle is when its work happens). */
export interface Calendar {
  start: string;
  session: { name: string; start: string; end: string };
  terms: { name: string; start: string; end: string; midterm: string }[];
  next: { name: string; start: string; end: string; firstDay: string };
  nextTerms: { name: string; start: string; end: string }[];
}

export const CALENDAR: Calendar = {
  start: '2027-08-16',
  session: { name: '2027/2028', start: '2027-09-13', end: '2028-07-21' },
  terms: [
    { name: 'First Term', start: '2027-09-13', end: '2027-12-10', midterm: '2027-10-05' },
    { name: 'Second Term', start: '2028-01-10', end: '2028-04-07', midterm: '2028-02-08' },
    { name: 'Third Term', start: '2028-04-24', end: '2028-07-21', midterm: '2028-05-16' },
  ],
  next: { name: '2028/2029', start: '2028-09-11', end: '2029-07-20', firstDay: '2028-09-19' },
  nextTerms: [
    { name: 'First Term', start: '2028-09-11', end: '2028-12-08' },
    { name: 'Second Term', start: '2029-01-08', end: '2029-04-06' },
    { name: 'Third Term', start: '2029-04-23', end: '2029-07-20' },
  ],
};

export interface SchoolPlan {
  key: string;
  name: string;
  plan?: string;
  branches: { name: string; sections: string[] }[];
  /** Extra admins provisioned with the school, e.g. a branch admin (`scope`: a branch name). */
  admins?: { key: string; name: string; scope: string; position?: string }[];
}

export interface Kid {
  id: string;
  admissionNo: string;
  first: string;
  last: string;
  armId: string;
  parent: Person;
  student?: Person;
}

/**
 * One school's state and the steps every scenario shares. Construct it in `beforeAll` (after the
 * test app), then call the steps from the spec's `it`s.
 */
export class School {
  readonly suffix: string;
  schoolId = '';
  host = '';
  admin!: Person;
  /** Other provisioned admins, by key. */
  admins: Record<string, Person> = {};
  branches: Record<string, string> = {};
  levels: Json[] = [];
  sessionId = '';
  termIds: string[] = [];
  nextSessionId = '';
  nextTermIds: string[] = [];
  subjectIds: Record<string, string> = {};
  kids: Kid[] = [];
  private cache = new Map<Person, { at: number; api: Api }>();
  private phones = 0;
  private rotations = 0;
  private readonly phoneBase: number;

  constructor(
    readonly t: TestApp,
    readonly plan: SchoolPlan,
    readonly cal: Calendar = CALENDAR,
  ) {
    this.suffix = `${Date.now().toString(36).slice(-5)}${plan.key}`;
    this.phoneBase =
      ((Math.floor(Date.now() / 1000) + plan.key.charCodeAt(0) * 977) % 90_000) * 100;
  }

  /* ---------- time ---------- */

  at(iso: string) {
    this.t.clock.set(Date.parse(`${iso}T08:00:00Z`));
  }

  today() {
    return new Date(this.t.clock.now()).toISOString().slice(0, 10);
  }

  newPhone() {
    return `0817${String(this.phoneBase + ++this.phones).padStart(7, '0')}`;
  }

  email(key: string) {
    return `${key}.${this.suffix}@scenario.ng`;
  }

  /* ---------- people ---------- */

  /** Signs a person in (once per moment on the clock), replacing a password the rule expired. */
  async as(p: Person): Promise<Api> {
    const cached = this.cache.get(p);
    if (cached && cached.at === this.t.clock.nowMs()) return cached.api;
    let res = await login(this.t, p.id, p.password, { portal: p.portal, host: p.host });
    if (res.status === 403 && res.body.error?.code === 'PASSWORD_EXPIRED') {
      const next = `Scenario-${++this.rotations}-${this.suffix}!A1`;
      let r = this.t.http().post('/api/v1/auth/password/expired').set('X-Forwarded-For', nextIp());
      if (p.host) r = r.set('Host', p.host);
      res = await r.send({ portal: p.portal, email: p.id, current: p.password, next });
      if (res.status === 200) p.password = next;
    }
    if (res.status !== 200)
      throw new Error(`Sign-in failed for ${p.id}: ${res.status} ${JSON.stringify(res.body)}`);
    const api = authed(this.t, res.body.data.accessToken as string, { host: p.host });
    this.cache.set(p, { at: this.t.clock.nowMs(), api });
    return api;
  }

  /** The raw sign-in answer (to check refusals). */
  signIn(p: Person) {
    return login(this.t, p.id, p.password, { portal: p.portal, host: p.host });
  }

  api() {
    return this.as(this.admin);
  }

  inviteLink(to: string) {
    const m = this.t.notifications.find(to, 'invitation');
    if (!m) throw new Error(`No invitation for ${to}`);
    return (m.data as InvitationData).link;
  }

  accept(to: string, firstName: string, lastName: string, password: string) {
    const token = decodeURIComponent(this.inviteLink(to).split('/').pop()!.split('?')[0]!);
    return ok(
      this.t
        .http()
        .post(`/api/v1/auth/invitations/${encodeURIComponent(token)}/accept`)
        .set('X-Forwarded-For', nextIp())
        .send({ firstName, lastName, phone: '', password }),
    );
  }

  /* ---------- provisioning and setup ---------- */

  /** Back office: provisions the school; its admins accept their invitations. */
  async provision(platform: Person) {
    this.at(this.cal.start);
    const office = await this.as(platform);
    const adminEmail = this.email('admin');
    const extra = this.plan.admins ?? [];
    const school = await ok(
      office.post('/api/v1/platform/schools').send({
        name: this.plan.name,
        legalName: `${this.plan.name} Ltd`,
        ownership: 'Private',
        registrationNumber: `RC-${this.suffix}`,
        email: this.email('info'),
        phone: '0803 555 0199',
        state: 'Lagos',
        lga: 'Ikeja',
        brandColor: '#1f6feb',
        branches: this.plan.branches.map((b) => ({
          name: b.name,
          address: '',
          sections: b.sections,
        })),
        plan: this.plan.plan ?? 'Growth',
        startDate: this.cal.start,
        admins: [
          {
            name: 'Ronke Admin',
            email: adminEmail,
            phone: '',
            position: 'Proprietress',
            scope: 'All branches',
          },
          ...extra.map((a) => ({
            name: a.name,
            email: this.email(a.key),
            phone: '',
            position: a.position ?? 'Branch Admin',
            scope: a.scope,
          })),
        ],
      }),
    );
    this.schoolId = school.id;
    this.host = school.subdomain;
    this.admin = { id: adminEmail, password: `Admin-${this.suffix}!A1`, portal: 'school_admin' };
    await this.accept(adminEmail, 'Ronke', 'Admin', this.admin.password);
    for (const a of extra) {
      const p: Person = {
        id: this.email(a.key),
        password: `Admin-${a.key}-${this.suffix}!A1`,
        portal: 'school_admin',
      };
      await this.accept(p.id, a.name.split(' ')[0]!, a.name.split(' ')[1] ?? 'Admin', p.password);
      this.admins[a.key] = p;
    }
    return school;
  }

  /** Profile, session and terms, sections (student logins per section) and default classes. */
  async foundation(o: { studentLogins?: string[] } = {}) {
    const api = await this.api();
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
        street: '4 Allen Avenue',
        city: 'Ikeja',
        approvingBody: 'Lagos State Ministry of Education',
        approvalNumber: `LSMOE/${this.suffix}`,
      }),
    );
    const { session, terms } = this.cal;
    const created = await ok(
      api.post(`${A}/sessions`).send({
        name: session.name,
        start: session.start,
        end: session.end,
        structure: '3 terms',
        termNames: terms.map((x) => x.name),
        copy: [],
      }),
    );
    this.sessionId = created.id;
    const saved = await ok(
      api.put(`${A}/sessions/${this.sessionId}/terms`).send({
        terms: terms.map((x, i) => ({
          id: created.terms[i].id,
          name: x.name,
          start: x.start,
          end: x.end,
          events: [],
        })),
      }),
    );
    this.termIds = saved.terms.map((x: Json) => x.id);
    const sections = (await ok(api.get(`${A}/sections`))).sections as Json[];
    const logins = o.studentLogins ?? ['JSS', 'SSS'];
    await ok(
      api.put(`${A}/sections`).send({
        sections: sections.map((x) => ({
          id: x.id,
          name: x.name,
          code: x.code,
          description: x.description,
          studentLogins: logins.includes(x.code),
        })),
      }),
    );
    await ok(api.post('/api/v1/setup/steps/academic-sections/complete'));
    const classes = await ok(api.post(`${A}/classes/defaults`));
    await ok(api.post('/api/v1/setup/steps/classes-arms/complete'));
    this.levels = classes.levels;
    for (const b of classes.branches as Json[]) this.branches[b.name] = b.id;
    return { sections, classes };
  }

  /** Suggested subjects, a curriculum per section (`codes`: section code → code → C|E), grading. */
  async curriculum(
    codes: Record<string, Record<string, 'C' | 'E'>>,
    o: {
      groups?: Json[];
      promotion?: Record<string, { minAverage: number | null; mustPass: string[] }>;
      /** Section codes whose report cards show positions (default: the suggested scheme's). */
      positions?: string[];
    } = {},
  ) {
    const api = await this.api();
    await ok(api.post(`${A}/subjects/defaults`));
    const v = await ok(api.get(`${A}/curriculum`));
    // The curriculum screen works by code; choices are sent as the subjects' ids.
    for (const sub of await this.t.prisma.subject.findMany({ where: { schoolId: this.schoolId } }))
      this.subjectIds[sub.code] = sub.id;
    const curriculum: Record<string, Record<string, Record<string, 'C' | 'E'>>> = {};
    for (const [section, levels] of Object.entries(v.curriculum as Record<string, Json>))
      curriculum[section] = Object.fromEntries(
        Object.keys(levels).map((level) => [level, codes[SECTION_CODE[section]!] ?? {}]),
      );
    await ok(api.put(`${A}/curriculum`).send({ curriculum, groups: o.groups ?? [] }));
    const a = await ok(api.get(`${A}/assessment`));
    const sections = a.sections as Json[];
    const promotion =
      o.promotion ??
      Object.fromEntries(
        sections
          .filter((s) => s.code !== 'NUR')
          .map((s) => {
            const maths = (a.promotionSubjects[s.name] as Json[]).find(
              (x) => x.name === 'Mathematics',
            );
            return [s.name, { minAverage: 45, mustPass: maths ? [maths.id] : [] }];
          }),
      );
    const saved = await ok(
      api.put(`${A}/assessment`).send({
        same: false,
        schemes: Object.fromEntries(
          sections.map((x) => {
            const scheme = defaultScheme(x.code);
            return [
              x.name,
              o.positions ? { ...scheme, showPosition: o.positions.includes(x.code) } : scheme,
            ];
          }),
        ),
        rounding: 'Whole number',
        passMark: 40,
        promotion,
      }),
    );
    return { assessment: a, saved };
  }

  /** A staff member with portal access, who accepts and sets a password. */
  async hire(o: {
    key: string;
    first: string;
    role: string;
    position?: string;
    kind?: 'Teaching' | 'Non-teaching';
    employment?: 'Full-time' | 'Part-time' | 'Contract';
    branches?: string[];
    /** Who hires (default: the whole-school admin). */
    by?: Person;
  }) {
    const api = await this.as(o.by ?? this.admin);
    const email = this.email(o.key);
    const staff = await ok(
      api.post('/api/v1/staff').send({
        title: 'Mrs.',
        firstName: o.first,
        lastName: this.plan.key.toUpperCase(),
        gender: 'Female',
        phone: '',
        email,
        address: '',
        emergencyContact: '',
        kind: o.kind ?? 'Teaching',
        position: o.position ?? o.role,
        department: 'Academics',
        employment: o.employment ?? 'Full-time',
        since: this.cal.start,
        branchIds: (o.branches ?? Object.keys(this.branches)).map((b) => this.branches[b]!),
        qualified: [],
        maxPeriods: o.kind === 'Non-teaching' ? 0 : 30,
        access: true,
        role: o.role,
      }),
    );
    const password = `Staff-${o.key}-${this.suffix}!A1`;
    await this.accept(email, o.first, this.plan.key.toUpperCase(), password);
    const teaching = (o.kind ?? 'Teaching') === 'Teaching';
    const person: Person = teaching
      ? { id: email, password, portal: 'teacher', host: this.host }
      : { id: email, password, portal: 'school_admin' };
    return { staffId: staff.id as string, email, person };
  }

  /** Setup Center › Branches: gives each branch its address (the step needs one). */
  async confirmBranches() {
    const api = await this.api();
    for (const [name, id] of Object.entries(this.branches)) {
      const b = await ok(api.get(`/api/v1/branches/${id}`));
      await ok(
        api.patch(`/api/v1/branches/${id}`).send({
          name,
          code: b.code,
          street: `${Object.keys(this.branches).indexOf(name) + 1} School Road`,
          city: 'Ikeja',
          lga: 'Ikeja',
          state: 'Lagos',
          phone: '0803 555 0199',
          email: '',
          headId: null,
          sections: b.sections,
          hasStore: false,
        }),
      );
    }
    return ok(api.post('/api/v1/setup/steps/branches/complete'));
  }

  /** Setup Center › Organogram: the head at the top (held) and a position under it. */
  async organogram(headStaffId: string, underStaffIds: string[] = []) {
    const api = await this.api();
    const chart = await ok(api.get('/api/v1/organogram'));
    const list = (chart.positions ?? chart) as Json[];
    let top = list.find((x) => !x.parentId);
    if (top)
      await ok(
        api
          .patch(`/api/v1/organogram/positions/${top.id}`)
          .send({ ...top, holderIds: [headStaffId] }),
      );
    else
      top = await ok(
        api.post('/api/v1/organogram/positions').send({
          title: 'Head of School',
          parentId: null,
          holderIds: [headStaffId],
          suggestedRoles: [],
          responsibilities: '',
          approvals: [],
        }),
      );
    await ok(
      api.post('/api/v1/organogram/positions').send({
        title: 'Teachers',
        parentId: top.id,
        holderIds: underStaffIds,
        suggestedRoles: ['Teacher'],
        responsibilities: '',
        approvals: [],
      }),
    );
    return ok(api.post('/api/v1/setup/steps/organogram-roles/complete'));
  }

  level(branch: string, name: string) {
    const l = this.levels.find((x) => x.branchId === this.branches[branch] && x.name === name);
    if (!l) throw new Error(`No ${name} at ${branch}`);
    return l;
  }

  /** The first arm of a level (`{ id, name }`). */
  arm(branch: string, name: string) {
    return this.level(branch, name).arms[0] as { id: string; name: string };
  }

  async classTeacher(armId: string, staffId: string | null, by?: Person) {
    return ok(
      (await this.as(by ?? this.admin))
        .put(`${A}/classes/arms/${armId}`)
        .send({ classTeacherId: staffId }),
    );
  }

  async assign(
    staffId: string,
    armId: string,
    subject: string,
    { by, ...o }: { role?: 'Lead' | 'Co-teacher'; type?: string; by?: Person } = {},
  ) {
    return ok(
      (await this.as(by ?? this.admin))
        .post(`${A}/assignments`)
        .send({ teacherId: staffId, subject, armId, ...o }),
    );
  }

  /** Admits a pupil into a class with a new parent (not invited yet). */
  async admit(o: {
    first: string;
    last: string;
    gender?: 'Male' | 'Female';
    branch: string;
    level: string;
    arm?: string;
    religious?: string;
    elective?: string;
    /** Subject choices by code: `{ electives: ['BIO'] }` (sent as the subjects' ids). */
    subjects?: { religious?: string; electives?: string[] };
    by?: Person;
  }): Promise<Kid> {
    const api = await this.as(o.by ?? this.admin);
    const email = this.email(`parent.${o.first.toLowerCase()}`);
    const admitted = await ok(
      api.post('/api/v1/admissions').send({
        applicationId: null,
        surname: o.last,
        firstName: o.first,
        otherNames: '',
        gender: o.gender ?? 'Female',
        dateOfBirth: '2016-03-04',
        stateOfOrigin: 'lagos',
        previousSchool: '',
        guardian: { mode: 'new', name: `Mr. ${o.last}`, phone: this.newPhone(), email },
        relationship: 'Father',
        paysFees: true,
        invite: false,
        branch: o.branch,
        level: o.level,
        arm: o.arm ?? 'A',
        admissionType: 'New intake',
        admissionDate: '',
        religious: o.religious ?? '',
        elective: o.elective ?? '',
        documents: { birth: 'birth.pdf', photo: null, report: null },
        billing: 'full',
        siblingDiscount: false,
        ...(o.subjects && {
          subjects: {
            religious: o.subjects.religious ? this.subjectIds[o.subjects.religious] : null,
            electives: (o.subjects.electives ?? []).map((c) => this.subjectIds[c]),
          },
        }),
      }),
    );
    const kid: Kid = {
      id: admitted.studentId,
      admissionNo: admitted.admissionNo,
      first: o.first,
      last: o.last,
      armId: this.arm(o.branch, o.level).id,
      parent: {
        id: email,
        password: `Parent-${o.first}-${this.suffix}!A1`,
        portal: 'parent',
        host: this.host,
      },
    };
    this.kids.push(kid);
    return kid;
  }

  kid(first: string) {
    const k = this.kids.find((x) => x.first === first);
    if (!k) throw new Error(`No pupil ${first}`);
    return k;
  }

  /** The teacher's sheets for an arm this term, by subject code. */
  async sheets(teacher: Person, armName: string) {
    const mine = await ok((await this.as(teacher)).get('/api/v1/results'));
    return Object.fromEntries(
      (mine.sheets as Json[]).filter((x) => x.arm === armName).map((x) => [x.subject as string, x]),
    ) as Record<string, Json>;
  }

  /** Enters scores (by pupil first name → component scores) on a sheet; returns the saved sheet. */
  async enter(teacher: Person, sheetId: string, scores: (k: Kid, components: number) => number[]) {
    const api = await this.as(teacher);
    const sheet = await ok(api.get(`/api/v1/results/${sheetId}`));
    const rows = (sheet.rows as Json[]).map((r) => ({
      studentId: r.studentId,
      scores: scores(
        this.kids.find((k) => k.id === r.studentId)!,
        sheet.components.length,
      ),
    }));
    return ok(
      api.put(`/api/v1/results/${sheetId}/scores`).send({ rows, revision: sheet.revision }),
    );
  }

  /**
   * One term's results for some classes: every teacher of each class enters scores on their
   * sheets and submits, the office approves, the class teacher writes remarks and the office
   * publishes. Nursery classes get a rating per learning area from their class teacher.
   */
  async runTerm(
    i: number,
    classes: {
      armId: string;
      armName: string;
      classTeacher: Person;
      teachers: Person[];
      nursery?: boolean;
    }[],
    office: Person,
    score: (k: Kid, components: number) => number[] = (_k, n) => [15, 15, 55].slice(0, n),
    /** Heads of department by staff id: a sheet submitted to one is forwarded by them first. */
    hods: Record<string, Person> = {},
  ) {
    this.at(this.cal.terms[i]!.midterm);
    const approver = await this.as(office);
    for (const c of classes) {
      const done = new Set<string>();
      for (const teacher of [c.classTeacher, ...c.teachers]) {
        const mine = await this.sheets(teacher, c.armName);
        for (const [code, sh] of Object.entries(mine)) {
          if (done.has(code)) continue;
          done.add(code);
          await this.enter(teacher, sh.id, c.nursery ? () => [1] : score);
          await ok((await this.as(teacher)).post(`/api/v1/results/${sh.id}/submit`));
          const sent = await this.t.prisma.resultSheet.findUniqueOrThrow({
            where: { id: sh.id },
            select: { status: true, reviewerStaffId: true },
          });
          if (sent.status === 'SUBMITTED' && sent.reviewerStaffId) {
            const hod = hods[sent.reviewerStaffId];
            if (!hod)
              throw new Error(`${c.armName} ${code} waits for an HOD the test doesn't know`);
            await ok((await this.as(hod)).post(`/api/v1/reviews/sheets/${sh.id}/forward`));
          }
          await ok(approver.post(`${R}/sheets/${c.armId}/${code}/approve`).send({}));
        }
      }
      const ct = await this.as(c.classTeacher);
      for (const k of this.kids.filter((x) => x.armId === c.armId))
        await ok(
          ct.put(`/api/v1/class-teacher/report-cards/${k.id}`).send(
            c.nursery
              ? {
                  remark: `${k.first} had a cheerful, curious term with us.`,
                  height: 100 + i,
                  weight: 16 + i,
                }
              : {
                  remark: `${k.first} worked steadily through the term.`,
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
      await ok(approver.post(`${R}/publish/${c.armId}`).send({ acknowledged: true }));
    }
    return classes.map((c) => c.armName);
  }

  /** Saves every decision for a class and applies them. */
  async promote(branch: string, level: string, decide: (k: Kid) => [string, string?], as?: Person) {
    const api = await this.as(as ?? this.admin);
    const { key, view } = await this.promotion(branch, level, api);
    const decisions = (view.students as Json[]).map((row) => {
      const k = this.kids.find((x) => x.id === row.id)!;
      const [decision, reason] = decide(k);
      return { studentId: k.id, decision, reason: reason ?? '' };
    });
    await ok(api.put(`${P}/${key}`).send({ decisions }));
    return ok(api.post(`${P}/${key}/apply`));
  }

  /** Closes the active term after it ends, and copies its teachers into the next. */
  async closeTerm(i: number) {
    this.at(addDays(this.cal.terms[i]!.end, 1));
    const api = await this.api();
    const res = await ok(api.post(`${A}/terms/${this.termIds[i]}/close`));
    if (this.cal.terms[i + 1]) await ok(api.post(`${A}/assignments/copy-previous`));
    return res;
  }

  /** Creates the next session (copying everything offered) with its term dates. */
  async createNextSession() {
    const api = await this.api();
    const views = await ok(api.get(`${A}/sessions`));
    const { next, nextTerms } = this.cal;
    const created = await ok(
      api.post(`${A}/sessions`).send({
        name: next.name,
        start: next.start,
        end: next.end,
        structure: '3 terms',
        termNames: nextTerms.map((x) => x.name),
        copy: (views.copyAreas as Json[]).map((x) => x.id),
      }),
    );
    this.nextSessionId = created.id;
    const terms = await ok(
      api.put(`${A}/sessions/${this.nextSessionId}/terms`).send({
        terms: nextTerms.map((x, n) => ({
          id: created.terms[n].id,
          name: x.name,
          start: x.start,
          end: x.end,
          events: [],
        })),
      }),
    );
    this.nextTermIds = terms.terms.map((x: Json) => x.id);
    return created;
  }

  /** The promotion screen for a class (`levelId~branchId`). */
  async promotion(branch: string, level: string, api?: Api) {
    // A class on the promotion screen is a level at a branch: the classes view's level id.
    const key = this.level(branch, level).id as string;
    const view = await ok((api ?? (await this.api())).get(`${P}?class=${encodeURIComponent(key)}`));
    return { key, view };
  }
}
