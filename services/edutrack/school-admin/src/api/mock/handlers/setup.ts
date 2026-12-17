import { mock, MockHttpError, type MockRequest } from '@edutrack/web-core/mock';

import { routesPath } from '@/router/routes-path';
import type { SetupProgress, SetupStep } from '@/types';

import { academicsData } from '../academics-db';
import { smsCreditOf } from '../comms-db';
import { setup, setupConfirmed, type AutoStep } from '../db';
import { schoolData } from '../school-db';
import { studentFieldsOf } from '../student-fields-db';
import {
  academicSteps,
  completeAcademicStep,
  currentTerm,
  isAcademicStep,
} from './academics-shared';
import { financeSnapshot } from './finance-shared';
import { currentUser } from './shared';

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

/**
 * The first-sign-in foundation (product decision): school profile confirmed, the current session
 * with its terms started, class levels and arms set. Until it's in place School Admin keeps the
 * school's admins in the Setup Center.
 */
export const FOUNDATION_STEPS = ['school-profile', 'academic-session', 'classes-arms'];

/** Branches missing what parents need to find the campus. */
export const branchIssues = (b: { street: string; city: string; sections: string[] }) => [
  ...(!b.street.trim() || !b.city.trim() ? ['Address incomplete'] : []),
  ...(!b.sections.length ? ['No sections'] : []),
];

/**
 * The Setup Center as the school sees it. Steps backed by built screens (School Profile, Branches,
 * Organogram & Roles, and the Academics steps) complete from those screens and describe the
 * school's real data; the rest keep their stored state until their modules exist.
 */
export function setupView(req: Pick<MockRequest, 'headers'>): SetupProgress {
  const schoolId = currentUser(req).schoolId;
  const base = setup[schoolId]!;
  const confirmed = setupConfirmed[schoolId]!;
  const { profile, branches, positions, roles } = schoolData[schoolId]!;
  const active = branches.filter((b) => b.status === 'Active');
  const live: Record<AutoStep, Pick<SetupStep, 'description' | 'to'>> = {
    'school-profile': {
      description: confirmed['school-profile']
        ? `Name, contact and registration confirmed${profile.logo ? ' · logo added' : ' · no logo yet'}`
        : 'Name, logo, contact and registration',
      to: confirmed['school-profile']
        ? { name: routesPath.school.profile.name }
        : { name: routesPath.school.profileEdit.name, query: { from: 'setup' } },
    },
    branches: {
      description: `${branches.length} branch${branches.length === 1 ? '' : 'es'} · ${active.length} active${
        confirmed.branches ? '' : ' · confirm addresses and sections'
      }`,
      to: { name: routesPath.setupBranches.name },
    },
    staff: (() => {
      const current = schoolData[schoolId]!.staff.filter((s) => !s.left);
      const teachers = current.filter((s) => s.kind === 'Teaching').length;
      const accounts = schoolData[schoolId]!.users.filter(
        (u) => u.staffId && ['Active', 'Invited', 'Suspended'].includes(u.status),
      ).length;
      return {
        description: `${plural(current.length, 'staff member')} · ${plural(teachers, 'teacher')} · ${accounts} with system accounts`,
        to: confirmed.staff
          ? { name: routesPath.staff.directory.name }
          : { name: routesPath.staff.directory.name, query: { from: 'setup' } },
      };
    })(),
    'organogram-roles': {
      description: `${plural(positions.length, 'position')} · ${positions.filter((p) => !p.holderIds.length).length} vacant · ${plural(roles.length, 'role')}`,
      to: { name: routesPath.school.organogram.name, query: { from: 'setup' } },
    },
  };
  const academic = academicSteps(schoolId);
  const steps = base.steps.map((s) => {
    const id = s.id as AutoStep;
    if (isAcademicStep(s.id)) return { ...s, ...academic[s.id], auto: true };
    if (s.id === 'fees') return { ...s, ...feesStep(schoolId), auto: true };
    if (s.id === 'notifications') return { ...s, ...notificationsStep(schoolId), auto: true };
    if (s.id === 'student-fields') return { ...s, ...studentFieldsStep(schoolId), auto: true };
    return id in live
      ? { ...s, ...live[id], done: confirmed[id], auto: true }
      : { ...s, auto: false };
  });
  const running = academicsData[schoolId]!.sessions.some(
    (x) => x.status === 'Active' && x.terms.length,
  );
  return {
    ...base,
    steps,
    foundationSteps: FOUNDATION_STEPS,
    foundationComplete:
      base.finished ||
      (running && FOUNDATION_STEPS.every((id) => steps.find((x) => x.id === id)?.done)),
  };
}

mock.get('/v1/setup', (req) => setupView(req));

mock.post('/v1/setup/steps/:id/complete', (req) => {
  const schoolId = currentUser(req).schoolId;
  const id = req.params.id!;
  const confirmed = setupConfirmed[schoolId]!;
  const data = schoolData[schoolId]!;
  if (isAcademicStep(id)) {
    completeAcademicStep(schoolId, id);
    return setupView(req).steps.find((s) => s.id === id);
  }
  if (id === 'school-profile')
    throw new MockHttpError(409, 'Save the school profile to complete this step.');
  if (id === 'notifications') {
    const { senderId } = smsCreditOf(schoolId);
    if (senderId.status === 'Not requested' || senderId.status === 'Rejected')
      throw new MockHttpError(
        422,
        'Request an SMS sender ID in Settings › Notifications first. Until it is approved, SMS goes out as “EDUTRACK”.',
      );
    return setupView(req).steps.find((s) => s.id === id);
  }
  if (id === 'student-fields') {
    // Optional: an empty list is fine (saving it in Settings › Students completes it too).
    studentFieldsOf(schoolId).confirmed = true;
    return setupView(req).steps.find((s) => s.id === id);
  }
  if (id === 'fees') {
    completeFeesStep(schoolId);
    return setupView(req).steps.find((s) => s.id === id);
  }
  if (id === 'branches') {
    const active = data.branches.filter((b) => b.status === 'Active');
    if (!active.length) throw new MockHttpError(422, 'Add at least one active branch first.');
    const bad = active.filter((b) => branchIssues(b).length);
    if (bad.length)
      throw new MockHttpError(
        422,
        `Complete these first: ${bad.map((b) => `${b.name} (${branchIssues(b).join(', ').toLowerCase()})`).join('; ')}.`,
      );
    confirmed.branches = true;
  } else if (id === 'staff') {
    if (!data.staff.some((s) => s.kind === 'Teaching' && !s.left))
      throw new MockHttpError(422, 'Add at least one teacher so classes can be assigned.');
    confirmed.staff = true;
  } else if (id === 'organogram-roles') {
    if (data.positions.length < 2)
      throw new MockHttpError(
        422,
        'Add at least one position under the top of your organogram first.',
      );
    const top = data.positions.find((p) => !p.parentId);
    if (!top?.holderIds.length)
      throw new MockHttpError(422, `Assign someone to ${top?.title ?? 'the top position'} first.`);
    confirmed['organogram-roles'] = true;
  } else {
    const step = setup[schoolId]!.steps.find((s) => s.id === id);
    if (!step) throw new MockHttpError(404, 'Setup step not found');
    step.done = true;
  }
  return setupView(req).steps.find((s) => s.id === id);
});

mock.post('/v1/setup/finish', (req) => {
  const view = setupView(req);
  const left = view.steps.filter((x) => x.required && !x.done);
  if (left.length)
    throw new MockHttpError(
      409,
      `Finish the required steps first: ${left.map((x) => x.name).join(', ')}.`,
    );
  setup[currentUser(req).schoolId]!.finished = true;
  return { ...view, finished: true, foundationComplete: true };
});

/* ---------------- Student fields (Settings › Students) ---------------- */

function studentFieldsStep(schoolId: string): Pick<SetupStep, 'description' | 'to' | 'done'> {
  const { fields, confirmed } = studentFieldsOf(schoolId);
  const labels = fields.map((f) => f.label);
  return {
    done: confirmed,
    description: fields.length
      ? `${fields.length} captured: ${labels.slice(0, 3).join(', ')}${fields.length > 3 ? '…' : ''}`
      : 'Choose or create extra things to record about each student',
    to: { name: routesPath.settings.name, query: { tab: 'students' } },
  };
}

/* ---------------- Notifications (Communication) ---------------- */

/** Done once the school has asked for its own SMS sender ID; the event channels have defaults. */
function notificationsStep(schoolId: string): Pick<SetupStep, 'description' | 'to' | 'done'> {
  const { senderId } = smsCreditOf(schoolId);
  const to = { name: routesPath.settings.name, query: { tab: 'notifications' } };
  const description = {
    'Not requested': 'Request your SMS sender ID and choose which events notify parents',
    'Pending approval': `SMS sender ID “${senderId.name}” awaiting approval`,
    Approved: `SMS sender ID “${senderId.name}” approved`,
    Rejected: `SMS sender ID “${senderId.name}” was rejected · request another`,
  }[senderId.status];
  return {
    description,
    to,
    done: senderId.status === 'Pending approval' || senderId.status === 'Approved',
  };
}

/* ---------------- Fees (Finance) ---------------- */

function feesState(schoolId: string) {
  const snap = financeSnapshot(schoolId);
  const acad = academicsData[schoolId]!;
  const term = snap.terms.find((t) => t.id === currentTerm(acad)?.id) ?? null;
  const branches = schoolData[schoolId]!.branches.filter(
    (b) => b.status === 'Active' && acad.levels.some((l) => l.branchId === b.id),
  );
  const published = term
    ? branches.filter((b) =>
        snap.fin.structures.some(
          (x) => x.termId === term.id && x.branchId === b.id && x.status === 'Published',
        ),
      )
    : [];
  const parentAccount = snap.fin.accounts.some((a) => a.status === 'Active' && a.showToParents);
  const invoices = term
    ? snap.fin.invoices.filter((i) => i.termId === term.id && i.status === 'Issued').length
    : 0;
  return { snap, term, branches, published, parentAccount, invoices };
}

function feesStep(schoolId: string): Pick<SetupStep, 'description' | 'to' | 'done'> {
  const x = feesState(schoolId);
  const items = x.snap.fin.items.filter((i) => i.status === 'Active').length;
  const to = { name: routesPath.finance.fees.name, query: { from: 'setup' } };
  if (!items || !x.term)
    return {
      description: 'Fee items, amounts per class, discounts and due dates',
      to,
      done: false,
    };
  const parts = [
    plural(items, 'fee item'),
    x.published.length === x.branches.length
      ? `${x.term.name} published`
      : `${x.term.name} published at ${x.published.length} of ${x.branches.length} branches`,
    x.invoices ? plural(x.invoices, 'invoice') + ' issued' : 'no invoices yet',
    ...(x.parentAccount ? [] : ['no bank account for parents']),
  ];
  return { description: parts.join(' · '), to, done: x.snap.fin.confirmed };
}

function completeFeesStep(schoolId: string) {
  const x = feesState(schoolId);
  if (!x.snap.fin.items.some((i) => i.status === 'Active' && i.type === 'Compulsory'))
    throw new MockHttpError(422, 'Add your fee items first, starting with Tuition.');
  if (!x.term) throw new MockHttpError(422, 'Create the academic session and its terms first.');
  const missing = x.branches.filter((b) => !x.published.includes(b));
  if (missing.length)
    throw new MockHttpError(
      422,
      `Publish ${x.term.name} fees for ${missing.map((b) => b.name).join(', ')} first.`,
    );
  if (!x.parentAccount)
    throw new MockHttpError(
      422,
      'Add the bank account parents pay into (Finance › Bank & Cash Accounts) and mark it “Shown to parents”.',
    );
  x.snap.fin.confirmed = true;
}
