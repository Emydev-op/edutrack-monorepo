import type { PageQuery, TimelineEntry } from './common';
import type { StudentFieldValue } from './settings';

export type StudentStatus =
  'Active' | 'Incomplete profile' | 'Transferred' | 'Withdrawn' | 'Graduated';
export type Gender = 'Female' | 'Male';

export interface StudentRow {
  id: string;
  name: string;
  admissionNo: string;
  gender: Gender;
  /** e.g. "JSS 2B"; empty when admitted but not yet placed in an arm. */
  className: string;
  branch: string;
  guardianName: string | null;
  /** Naira owed across all sessions. */
  balance: number;
  status: StudentStatus;
  /** Admitted in this session and not yet enrolled into an arm. */
  awaitingEnrollment: boolean;
  admittedToday: boolean;
  /** Boards this session (only where the school has boarding). */
  boarder: boolean;
}

export interface StudentQuery extends PageQuery {
  status?: string;
  className?: string;
  gender?: string;
  /** Boarder or Day. */
  boarding?: string;
  /** The header's branch; "All branches" (or none) for every branch. */
  branch?: string;
}

export interface StudentGuardianLink {
  guardianId: string;
  name: string;
  relationship: string;
  primary: boolean;
  phone: string;
  email: string;
  paysFees: boolean;
  portal: string;
  otherChildren: string[];
}

export interface StudentInvoice {
  id: string;
  number: string;
  period: string;
  total: number;
  paid: number;
  pending: number;
  balance: number;
  status: string;
}

export interface StudentDetail extends StudentRow {
  /** A signed link to the student's photo (an hour), or null. */
  photoUrl?: string | null;
  firstName: string;
  surname: string;
  otherNames: string;
  dateOfBirth: string;
  age: number | null;
  stateOfOrigin: string;
  address: string;
  /** Null when the viewer may not see medical notes (needs students.edit). */
  medicalNotes: string | null;
  admittedOn: string;
  admissionType: string;
  admittedInto: string;
  previousSchool: string;
  section: string;
  classTeacher: string;
  enrolledSince: string;
  termResults: string;
  assignments: string;
  enrollments: {
    session: string;
    className: string;
    branch: string;
    status: string;
    outcome: string;
  }[];
  results: { session: string; terms: [string, string][] }[];
  subjects: { name: string; type: string; teacher: string; since: string }[];
  invoices: StudentInvoice[];
  payments: TimelineEntry[];
  /** Key of the student's account in Finance. */
  financeKey: string;
  /** Credit on account (overpayments), available to apply or refund. */
  credit: number;
  guardians: StudentGuardianLink[];
  documents: { name: string; required: string; uploaded: string; status: string }[];
  activity: TimelineEntry[];
  /** Set once a transfer or withdrawal is recorded. */
  exit: { kind: string; date: string; reason: string; destination: string } | null;
  /** The school's student fields with this student's values (Settings › Students). */
  extraFields: StudentFieldValue[];
}

export interface TransferPayload {
  kind: 'Transfer' | 'Withdrawal';
  date: string;
  reason: string;
  destination: string;
  notes: string;
  document: string | null;
}

/* ---------------- Admissions ---------------- */

export type ApplicationStage =
  | 'Pending'
  | 'Under review'
  | 'Offer sent'
  | 'Offer accepted'
  | 'Admitted'
  | 'Rejected'
  | 'Declined';

export type AdmissionType = 'New intake' | 'Transfer in';

export interface AdmissionApplication {
  id: string;
  /** e.g. APP-2026-0012. */
  number: string;
  applicant: string;
  note: string;
  /** e.g. "JSS 1 · Main Campus". */
  applyingFor: string;
  type: AdmissionType;
  applied: string;
  /** YYYY-MM-DD. */
  appliedOn: string;
  guardian: string;
  stage: ApplicationStage;
  stageNote: string;
  /** Set once admitted. */
  studentId: string | null;
  /** YYYY-MM-DD the family has to accept the offer by, while an offer is out. */
  offerExpiresOn: string | null;
}

/** What the office records when a family applies (create and edit). */
export interface ApplicationInput {
  firstName: string;
  surname: string;
  otherNames?: string;
  gender?: Gender | null;
  dateOfBirth?: string | null;
  type: AdmissionType;
  /** Branch name. */
  branch: string;
  /** Class level name. */
  level: string;
  guardianName: string;
  guardianPhone?: string;
  guardianEmail?: string;
  previousSchool?: string;
  note?: string;
  appliedOn?: string;
  /** The family wants a boarding place. */
  wantsBoarding?: boolean;
}

export interface ApplicationDetail {
  id: string;
  number: string;
  firstName: string;
  surname: string;
  otherNames: string;
  applicant: string;
  gender: Gender | '';
  dateOfBirth: string | null;
  type: AdmissionType;
  session: string;
  branch: string;
  level: string;
  guardianName: string;
  guardianPhone: string;
  guardianEmail: string;
  previousSchool: string;
  note: string;
  appliedOn: string;
  applied: string;
  stage: ApplicationStage;
  stageNote: string;
  assessmentOn: string | null;
  assessmentResult: string;
  offerSentOn: string | null;
  offerExpiresOn: string | null;
  offerExpired: boolean;
  studentId: string | null;
  /** Stages it can move to from here. */
  next: ApplicationStage[];
  canEdit: boolean;
  canAdmit: boolean;
  /** The family wants a boarding place. */
  wantsBoarding: boolean;
  history: { at: string; title: string; detail: string; by: string }[];
}

export interface ApplicationStagePayload {
  stage: ApplicationStage;
  note?: string;
  assessmentOn?: string;
  assessmentResult?: string;
  offerExpiresOn?: string;
}

/** What the admission wizard needs to know about the school. */
export interface AdmissionOptions {
  session: string;
  term: string;
  branches: string[];
  /** Class level → arms with how many places are used of the capacity (the first branch's). */
  arms: Record<string, { arm: string; used: number; capacity: number }[]>;
  /** Branch → class level → arms, as each branch runs its own arms (real API only). */
  armsByBranch?: Record<string, Record<string, { arm: string; used: number; capacity: number }[]>>;
  compulsorySubjects: string[];
  religiousSubjects: [code: string, name: string][];
  electives: string[];
  /** Electives with no teacher this session. */
  unstaffedElectives: string[];
  states: string[];
  feeItems: [label: string, amount: number][];
  admissionFee: number;
  siblingDiscount: number;
  /** Per "branch|level": this term's compulsory fees, one-time fees for new students, sibling discount. */
  feeLines: Record<
    string,
    { items: [string, number][]; once: [string, number][]; sibling: number }
  >;
  /** A published fee structure exists for the current term. */
  feesReady: boolean;
  requiredDocuments: { key: string; label: string; required: 'always' | 'transfer' | 'optional' }[];
}

/** Students and guardians that look related to a new applicant. */
export interface AdmissionMatches {
  duplicate: { id: string; name: string; className: string; admissionNo: string } | null;
  sibling: {
    studentId: string;
    studentName: string;
    className: string;
    guardianId: string;
    guardianName: string;
    guardianPhone: string;
    relationship: string;
  } | null;
}

export interface AdmitPayload {
  applicationId: string | null;
  surname: string;
  firstName: string;
  otherNames: string;
  gender: Gender;
  dateOfBirth: string;
  stateOfOrigin: string;
  previousSchool: string;
  guardian:
    | { mode: 'link'; guardianId: string }
    | { mode: 'new'; name: string; phone: string; email: string }
    | { mode: 'skip' };
  relationship: string;
  paysFees: boolean;
  invite: boolean;
  branch: string;
  level: string;
  arm: string;
  admissionType: 'New intake' | 'Transfer in';
  admissionDate: string;
  /** Subject ids: one religious subject (when the level offers any) and the chosen electives. */
  subjects: SubjectChoice;
  documents: Record<string, string | null>;
  billing: 'full' | 'defer';
  siblingDiscount: boolean;
  /** Boards this session (only where the campus and class take boarders). */
  boarding?: boolean;
  /** Values for the school's student fields, by key (subject-choice fields excluded). */
  extraFields?: Record<string, string | null>;
}

export interface AdmitResult {
  studentId: string;
  name: string;
  admissionNo: string;
  className: string;
  branch: string;
  guardianName: string | null;
  invited: boolean;
  invoiceTotal: number;
}

/* ---------------- Subject choices ---------------- */

export interface SubjectRef {
  subjectId: string;
  code: string;
  name: string;
}

/** An elective group from Academics › Curriculum; electives in no group form "Other electives". */
export interface SubjectGroup<S extends SubjectRef = SubjectRef> {
  id: string | null;
  name: string;
  minPicks: number;
  maxPicks: number;
  note: string;
  /** e.g. "choose 2 to 3" */
  rule: string;
  subjects: S[];
}

/** A student's religious subject and electives, as subject ids. */
export interface SubjectChoice {
  religious: string | null;
  electives: string[];
}

/** What a class level offers this session, for the admission wizard. */
export interface SubjectOptions {
  sessionId: string;
  levelId: string;
  compulsory: SubjectRef[];
  religious: SubjectRef[];
  groups: SubjectGroup[];
  /** Subject ids with no teacher this term. */
  unstaffed: string[];
}

export interface TaughtSubject extends SubjectRef {
  teacher: string | null;
  since: string | null;
}

/** Student › Subjects: what the student takes this session and what their class offers. */
export interface StudentSubjects {
  name: string;
  session: string | null;
  enrolled: boolean;
  editable: boolean;
  /** The signed-in member may change subjects (students.edit). */
  canEdit: boolean;
  className: string | null;
  armId?: string | null;
  compulsory: TaughtSubject[];
  religious: TaughtSubject[];
  groups: SubjectGroup<TaughtSubject>[];
  chosen: SubjectChoice;
  /** Whether the choices meet every rule of the class level. */
  complete: boolean;
  arms: { id: string; label: string; capacity: number; used: number }[];
}

export interface ChangeSubjectsPayload extends SubjectChoice {
  effectiveOn?: string;
  armId?: string | null;
  reason?: string;
}

export interface ClassChoiceRow extends SubjectChoice {
  studentId: string;
  name: string;
  admissionNo: string;
  complete: boolean;
}

/** Students › Subject choices: everyone in an arm with their choices for the session. */
export interface ClassSubjectChoices {
  session: string;
  sessionId: string;
  className: string;
  compulsory: SubjectRef[];
  religious: SubjectRef[];
  groups: SubjectGroup[];
  students: ClassChoiceRow[];
  needChoosing: number;
  /** Set after a save. */
  changed?: number;
}

export interface ClassSubjectChoicesPayload {
  sessionId?: string;
  students: ({ studentId: string } & SubjectChoice)[];
}

/* ---------------- Import ---------------- */

export interface ImportIssue {
  row: number;
  student: string;
  kind: 'error' | 'warning';
  /** What the issue is about, so the UI can offer the right fix ('invalid': exclude the row). */
  code: 'class' | 'dob' | 'duplicate' | 'no-guardian' | 'guardian-match' | 'invalid';
  message: string;
  /** For class: the suggested class. */
  suggestion?: string;
  value?: string;
}

export interface ImportBatch {
  id: string;
  fileName: string;
  rows: number;
  valid: number;
  issues: ImportIssue[];
  /** Guardians that would be created / linked if every row imports. */
  guardiansNew: number;
  guardiansLinked: number;
  target: string;
}

export interface ImportCommitPayload {
  /** row → chosen fix: "JSS 1C", a corrected date, "new" | "skip" | "accept" | "link". */
  resolutions: Record<string, string>;
  excludeErrors: boolean;
}

export interface ImportResult {
  batchId: string;
  imported: number;
  guardiansNew: number;
  guardiansLinked: number;
}

/* ---------------- Enrollment ---------------- */

export interface EnrollmentOptions {
  session: string;
  sections: {
    name: string;
    levels: { level: string; arms: { arm: string; used: number; capacity: number }[] }[];
  }[];
  /** Admitted students not yet placed in an arm this session. */
  awaiting: { id: string; name: string; admissionNo: string; level: string }[];
}

export interface EnrollPayload {
  level: string;
  arm: string;
  studentIds: string[];
}

/* ---------------- Guardians ---------------- */

export interface GuardianRow {
  id: string;
  name: string;
  phone: string;
  email: string;
  children: { id: string; name: string; className: string }[];
  relationship: string;
  paysFees: boolean;
  /** Parent Portal account. Closed: ended (children left more than two years ago, or merged). */
  portal: 'Active' | 'Invited' | 'No account' | 'Closed';
  balance: number;
}

export interface GuardianDetail extends GuardianRow {
  address: string;
  occupation: string;
  portalSince: string;
  childrenDetail: {
    id: string;
    name: string;
    className: string;
    branch: string;
    balance: number;
    status: string;
    relationship: string;
    note: string;
  }[];
  paymentPlan: string;
  preferredMethod: string;
  notifications: [string, string][];
  /** The pending Parent Portal invitation, if any. */
  invitation?: { sentBy: string; sentOn: string; expiresOn: string; expired: boolean } | null;
}

/** `POST /v1/guardians/invite`: everyone chosen, or everyone without an account. */
export interface InviteGuardiansPayload {
  ids?: string[];
  /** Only guardians with a child in this class ("JSS 2B") or level ("JSS 2"). */
  className?: string;
  branchId?: string;
}

export interface GuardianInviteResult {
  invited: number;
  skipped: { id: string; name: string; reason: string }[];
}

/* ---------------- Student Portal logins ---------------- */

export type StudentLoginState = 'No login' | 'Not signed in yet' | 'Active' | 'Closed';

export interface StudentLoginsView {
  sections: { id: string; name: string; code: string; studentLogins: boolean }[];
  students: {
    id: string;
    name: string;
    admissionNo: string;
    className: string;
    section: string;
    /** The section has Student Portal logins on. */
    enabled: boolean;
    login: StudentLoginState;
  }[];
  counts: { eligible: number; withLogin: number; withoutLogin: number };
}

export interface StudentLoginsPayload {
  className?: string;
  studentIds?: string[];
  /** Give students who already have a login a new one-time password. */
  reissue?: boolean;
}

export interface LoginSlip {
  studentId: string;
  name: string;
  className: string;
  admissionNo: string;
  schoolName: string;
  signInAddress: string;
  /** Shown once; changed at the first sign-in. */
  oneTimePassword: string;
}

export interface StudentLoginsResult {
  created: number;
  reissued: number;
  skipped: { id: string; name: string; reason: string }[];
  issuedOn: string;
  slips: LoginSlip[];
}

export interface GuardianDuplicate {
  keepId: string;
  keepLabel: string;
  mergeId: string;
  mergeLabel: string;
  reason: string;
  children: string;
}

export interface GuardianPayload {
  name: string;
  phone: string;
  email: string;
  relationship: string;
  studentIds: string[];
  paysFees: boolean;
  invite: boolean;
}
