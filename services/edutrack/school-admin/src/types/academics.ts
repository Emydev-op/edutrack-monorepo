import type { RouteLocationRaw } from 'vue-router';

import type { TimelineEntry } from './common';
import type { SessionStatus } from './shell';

/* ---------------- Sections ---------------- */

/** A section the school runs, e.g. Junior Secondary (JSS). Order is the promotion path. */
export interface AcademicSection {
  id: string;
  name: string;
  /** 2–5 capitals, shown on class codes and reports. */
  code: string;
  description: string;
  /** Class levels across branches; a section with classes can't be removed. */
  levels: number;
  /** Active branches that run it. */
  branches: string[];
  /** Its students can sign in to the Student Portal (admission number + password). */
  studentLogins: boolean;
}

export interface SectionsView {
  sections: AcademicSection[];
  confirmed: boolean;
}

export interface SectionInput {
  id?: string;
  name: string;
  code: string;
  description: string;
  /** Omitted: kept as is (new sections: on for JSS and SSS). */
  studentLogins?: boolean;
}

/* ---------------- Sessions, terms and calendar ---------------- */

export type TermStatus = 'Upcoming' | 'Active' | 'Ended' | 'Closed';
export type TermEventType =
  'resumption' | 'midterm' | 'ca' | 'exams' | 'pta' | 'results' | 'custom';
export type SessionStructure = '3 terms' | '2 semesters' | 'Custom';

export interface TermEvent {
  id: string;
  type: TermEventType;
  name: string;
  start: string;
  end: string;
}

export interface Term {
  id: string;
  name: string;
  start: string;
  end: string;
  status: TermStatus;
  events: TermEvent[];
}

export interface AcademicSession {
  id: string;
  name: string;
  start: string;
  end: string;
  status: SessionStatus;
  structure: SessionStructure;
  terms: Term[];
  students: number;
  /** Where the configuration came from, e.g. "Copied from 2026/2027". */
  note: string;
  closedOn: string | null;
}

export type ChecklistStatus =
  'Complete' | 'Blocking' | 'Pending' | 'In progress' | 'Review needed' | 'Optional';

export interface ChecklistItem {
  label: string;
  detail: string;
  status: ChecklistStatus;
  to: RouteLocationRaw | null;
}

export interface Checklist {
  title: string;
  items: ChecklistItem[];
  canClose: boolean;
  /** Why closing is blocked, or empty. */
  reason: string;
}

export const COPY_AREAS = [
  'sections',
  'classes',
  'arms',
  'subjects',
  'curriculum',
  'grading',
  'assessment',
  'assignments',
  'timetable',
  'calendar',
] as const;
export type CopyArea = (typeof COPY_AREAS)[number];

export interface SessionsView {
  sessions: AcademicSession[];
  /** The Active session, or the newest Upcoming one for a new school. */
  currentId: string | null;
  /** Closing checklist for the active term of the current session. */
  termChecklist: (Checklist & { termId: string }) | null;
  /** What a new session can copy, with a count for each area ("17 levels"). */
  copyAreas: { id: CopyArea; label: string; detail: string }[];
  confirmed: { session: boolean; terms: boolean };
}

export interface NewSessionPayload {
  name: string;
  start: string;
  end: string;
  structure: SessionStructure;
  termNames: string[];
  copy: CopyArea[];
}

export interface TermInput {
  id?: string;
  name: string;
  start: string;
  end: string;
  events: TermEvent[];
}

export interface PublicHoliday {
  date: string;
  name: string;
}

export type AcadEventType = 'Term' | 'Break' | 'Exam' | 'Holiday' | 'Meeting' | 'Event';

export interface CalendarEvent {
  id: string;
  title: string;
  type: AcadEventType;
  start: string;
  end: string;
  /** Who it is for: "Everyone", "Staff", "Parents", or a section. */
  audience: string;
  /** Term events and holidays are edited from Sessions & Terms; custom events here. */
  source: 'term' | 'holiday' | 'custom';
  notes: string;
  /** One campus's event; null: the whole school. */
  branch?: string | null;
}

export interface CalendarView {
  session: string;
  /** The campus shown (the header's branch), or null for all branches. */
  branch?: string | null;
  /** The session's terms with their dates at that campus (`own`: shifted for it). */
  terms?: { id: string; name: string; start: string; end: string; own: boolean }[];
  events: CalendarEvent[];
  holidays: PublicHoliday[];
  /** Date range the calendar can show (the session's dates). */
  start: string;
  end: string;
}

export interface CalendarEventInput {
  title: string;
  type: AcadEventType;
  start: string;
  end: string;
  audience: string;
  notes: string;
  /** One campus (by name); empty: the whole school. */
  branch?: string | null;
}

/* ---------------- Classes & arms ---------------- */

export interface ClassArm {
  id: string;
  levelId: string;
  branchId: string;
  branch: string;
  section: string;
  level: string;
  arm: string;
  /** "JSS 2B" */
  name: string;
  capacity: number;
  students: number;
  classTeacherId: string | null;
  classTeacher: string | null;
  room: string;
}

export interface ClassLevel {
  id: string;
  branchId: string;
  section: string;
  name: string;
  /** Promotes to; null for the final class (students graduate). */
  next: string | null;
  arms: ClassArm[];
}

export interface ClassesView {
  branches: { id: string; name: string; sections: string[] }[];
  sections: AcademicSection[];
  levels: ClassLevel[];
  confirmed: boolean;
  /** Standard levels per section code, offered as defaults. */
  defaults: Record<string, string[]>;
}

export interface LevelInput {
  branchId: string;
  section: string;
  name: string;
  arms: string[];
  capacity: number;
  /** Insert after this level in the section; null = at the start. */
  after?: string | null;
}

export interface ArmInput {
  arm?: string;
  capacity: number;
  classTeacherId: string | null;
  room: string;
}

export interface ClassDetail {
  arm: ClassArm;
  students: {
    id: string;
    name: string;
    admissionNo: string;
    gender: string;
    guardian: string;
    balance: number;
  }[];
  subjects: {
    code: string;
    name: string;
    type: 'Compulsory' | 'Elective';
    teacherId: string | null;
    teacher: string | null;
    periods: number;
  }[];
  timetable: TimetableView | null;
  results: {
    code: string;
    subject: string;
    teacher: string | null;
    average: number | null;
    status: SheetStatus;
  }[];
}

/* ---------------- Subjects & curriculum ---------------- */

export type SubjectCategory =
  | 'Core'
  | 'Science'
  | 'Arts'
  | 'Commercial'
  | 'Technical'
  | 'Language'
  | 'Religious'
  | 'Early years';

export interface Subject {
  code: string;
  name: string;
  category: SubjectCategory;
  status: 'Active' | 'Inactive';
  /** Default lessons per week; timetables place this many. */
  periods: number;
  /** Class levels that offer it. */
  levels: string[];
  teachers: string[];
  /** Scored this session; can't be deleted. */
  hasScores: boolean;
  /** The section that owns it; null = shared by every section. */
  section: string | null;
  /** False when it belongs to a section this admin doesn't manage (or is shared, for section admins). */
  canEdit: boolean;
}

export type Offering = 'C' | 'E';

export interface ElectiveGroup {
  id: string;
  name: string;
  section: string;
  subjects: string[];
  min: number;
  max: number;
  /** e.g. "Requires Academic Head approval". */
  note: string;
}

/** section → level → subject code → lessons per week, where a level differs from the default. */
export type CurriculumPeriods = Record<string, Record<string, Record<string, number>>>;
/**
 * section → level → subject code → arm id → lessons per week (null: the level's), for subjects
 * only some arms take. A subject/level not listed is taken by every arm.
 */
export type CurriculumArms = Record<
  string,
  Record<string, Record<string, Record<string, number | null>>>
>;

export interface CurriculumLevels {
  section: string;
  /** In promotion order. */
  levels: string[];
  /** The arms of each level, across every branch. */
  arms: Record<string, { id: string; name: string; branch: string }[]>;
  /** False for sections this admin doesn't manage. */
  canEdit: boolean;
}

export interface CurriculumView {
  subjects: Subject[];
  /** section → level → subject code → Compulsory/Elective. */
  curriculum: Record<string, Record<string, Record<string, Offering>>>;
  periods: CurriculumPeriods;
  arms: CurriculumArms;
  groups: ElectiveGroup[];
  /** Levels per section, in promotion order. */
  levels: CurriculumLevels[];
  /** The sections this admin manages; null = whole-school admin. */
  mySections: string[] | null;
  confirmed: boolean;
}

export interface CurriculumInput {
  curriculum: CurriculumView['curriculum'];
  groups: ElectiveGroup[];
  periods?: CurriculumPeriods;
  arms?: CurriculumArms;
}

export interface SubjectInput {
  code: string;
  name: string;
  category: SubjectCategory;
  status: 'Active' | 'Inactive';
  periods: number;
  /** Section name; null = shared by every section. */
  section: string | null;
}

/* ---------------- Departments (Subjects › Departments) ---------------- */

export interface DepartmentSubject {
  id: string;
  code: string;
  name: string;
  /** Section name; null = shared by every section. */
  section: string | null;
}

export interface DepartmentPerson {
  staffId: string;
  name: string;
}

/**
 * A department: its subjects and head of department. Result sheets and lesson notes for its
 * subjects go to the HOD before the academic office. Optional: primary schools usually have none.
 */
export interface Department {
  id: string;
  name: string;
  /** False for Administration, Finance, ICT and Operations (staff-only departments). */
  isAcademic: boolean;
  subjects: DepartmentSubject[];
  hod: DepartmentPerson | null;
  /** Active staff who belong to it. */
  members: number;
  /** Who can be HOD: teachers of its subjects this session, plus its staff members. */
  candidates: DepartmentPerson[];
}

export interface DepartmentsView {
  departments: Department[];
  /** Active subjects in no department (their sheets go straight to the academic office). */
  unassignedSubjects: DepartmentSubject[];
  /** Each subject's teachers this session (by subject id), to pick an HOD before saving. */
  subjectTeachers: Record<string, { staffId: string; name: string }[]>;
}

export interface DepartmentInput {
  name: string;
  /** The full list of subject codes; one in another department moves here. */
  subjectCodes: string[];
  hodStaffId: string | null;
}

/** A saved department, with the subjects that moved from other departments. */
export interface DepartmentSaved extends Department {
  moved: { code: string; name: string; from: string }[];
}

/** One subject row of a bulk upload, as the school edits it in the preview. */
export interface SubjectImportRow {
  /** The row in the file, for messages. */
  row: number;
  name: string;
  /** Blank in the file: the API suggests one. */
  code: string;
  /** A section name; '' = shared by every section. */
  section: string;
  category: string;
  periods: number | string;
  status: string;
}

export type SubjectImportField =
  'name' | 'code' | 'section' | 'category' | 'periods' | 'status' | 'row';

export interface SubjectImportIssue {
  field: SubjectImportField;
  message: string;
}

/** The checked file. Nothing is saved until the rows are committed. */
export interface SubjectImportPreview {
  rows: (SubjectImportRow & { issues: SubjectImportIssue[] })[];
  total: number;
  ready: number;
  withIssues: number;
}

/* ---------------- Teachers & assignments ---------------- */

export interface Teacher {
  id: string;
  name: string;
  branches: string[];
  /** Subject codes on their staff record. */
  qualified: string[];
  employment: 'Full-time' | 'Part-time';
  maxPeriods: number;
  periods: number;
  classTeacherOf: string[];
}

export type AssignmentType = 'Subject teacher' | 'Temporary' | 'Part-time';
/** A lead teaches the class; co-teachers join them. */
export type AssignmentRole = 'Lead' | 'Co-teacher';

export interface Assignment {
  id: string;
  teacherId: string;
  teacher: string;
  subject: string;
  subjectName: string;
  armId: string;
  arm: string;
  branch: string;
  type: AssignmentType;
  role: AssignmentRole;
  periods: number;
}

export interface AssignmentGap {
  subject: string;
  subjectName: string;
  arms: { id: string; name: string }[];
}

export interface AssignmentsView {
  term: string;
  assignments: Assignment[];
  teachers: Teacher[];
  gaps: AssignmentGap[];
  armsWithoutClassTeacher: { id: string; name: string }[];
  /** Arm options with the subjects each offers. */
  arms: { id: string; name: string; branch: string; branchId: string; subjects: string[] }[];
  subjects: { code: string; name: string }[];
  confirmed: boolean;
  canCopyPrevious: boolean;
}

export interface AssignmentInput {
  teacherId: string;
  subject: string;
  armId: string;
  type: AssignmentType;
  /** Defaults to Lead. */
  role?: AssignmentRole;
}

export interface AssignmentWarning {
  tone: 'warning' | 'error';
  kind: 'workload' | 'qualification' | 'conflict' | 'branch' | 'duplicate';
  text: string;
}

/* ---------------- Timetable ---------------- */

export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] as const;
export type Day = (typeof DAYS)[number];

export interface Period {
  id: string;
  label: string;
  start: string;
  end: string;
  /** Break and lunch can't hold lessons. */
  isBreak: boolean;
}

export type TimetableStatus = 'Draft' | 'Reviewed' | 'Published';

export interface TimetableView {
  armId: string;
  arm: string;
  term: string;
  termId: string;
  status: TimetableStatus;
  version: number;
  periods: Period[];
  /** "Monday-3" → subject code. */
  grid: Record<string, string>;
  /** Lessons each subject needs per week, and who teaches it. */
  palette: {
    code: string;
    name: string;
    teacherId: string | null;
    teacher: string | null;
    need: number;
  }[];
  /** teacherId → slot → what keeps them busy ("JSS 1A · Mathematics"). */
  busy: Record<string, Record<string, string>>;
  maxConsecutive: number;
  history: TimelineEntry[];
  publishedVersion: number | null;
}

export interface TimetableArmOption {
  id: string;
  name: string;
  branch: string;
  status: TimetableStatus | 'Not started';
}

/* ---------------- Assessment & grading ---------------- */

export interface AssessmentComponent {
  name: string;
  max: number;
  weight: number;
  /** When it usually happens, e.g. "Week 5". */
  when: string;
}

export interface GradeBand {
  grade: string;
  min: number;
  max: number;
  remark: string;
  points: number;
  pass: boolean;
}

export interface AssessmentScheme {
  mode: 'scores' | 'descriptive';
  components: AssessmentComponent[];
  scale: GradeBand[];
  /** Highest first, for descriptive (e.g. Nursery) reports. */
  ratings: { name: string; description: string }[];
  /** This section's report cards show class and subject position (e.g. 3rd of 32). */
  showPosition: boolean;
}

/** A section's promotion rule: a minimum annual average and subjects to pass. */
export interface PromotionRule {
  /** Null: no minimum. */
  minAverage: number | null;
  /** Subject ids; passing is a cumulative average at or above the pass mark. */
  mustPass: string[];
}

export interface AssessmentConfig {
  /** One scheme for every section, under the key "*". */
  same: boolean;
  schemes: Record<string, AssessmentScheme | null>;
  rounding: 'Whole number' | '1 decimal place';
  passMark: number;
  /** Section name → promotion rule (always per section). */
  promotion: Record<string, PromotionRule>;
}

export interface AssessmentView extends AssessmentConfig {
  sections: { name: string; code: string }[];
  confirmed: boolean;
  /** Sections that still need a scheme. */
  missing: string[];
  hasPublished: boolean;
  /** Section name → the subjects its levels offer (the must-pass choices). */
  promotionSubjects: Record<string, { id: string; name: string }[]>;
}

/* ---------------- Results ---------------- */

export type SheetStatus =
  'Not started' | 'Draft' | 'Submitted' | 'Under review' | 'Returned' | 'Approved' | 'Published';

export interface ResultsMatrix {
  term: string;
  section: string;
  sections: string[];
  subjects: { code: string; name: string }[];
  rows: {
    armId: string;
    arm: string;
    cells: Record<string, SheetStatus | null>;
    /** Every offered subject approved: the class can be published. */
    ready: boolean;
    published: boolean;
  }[];
  counts: Record<SheetStatus, number>;
  /** The section has no assessment scheme yet, so nothing can be scored. */
  schemeMissing: boolean;
  /** The section uses descriptive ratings (e.g. Nursery), reported separately. */
  descriptive: boolean;
}

export type ScoreValue = number | 'ABS' | 'EXM' | null;

export interface SheetRow {
  studentId: string;
  name: string;
  admissionNo: string;
  scores: ScoreValue[];
  total: number | null;
  grade: string | null;
  remark: string;
  flag: string;
}

export interface ResultSheet {
  /** Nursery sections are rated, not scored: rows carry a rating (`grade`) and no total. */
  mode?: 'scores' | 'descriptive';
  ratings?: { id: string; name: string; description: string }[];
  armId: string;
  arm: string;
  subject: string;
  subjectName: string;
  teacher: string | null;
  term: string;
  status: SheetStatus;
  submittedAt: string | null;
  components: AssessmentComponent[];
  rows: SheetRow[];
  stats: {
    average: number | null;
    highest: number | null;
    lowest: number | null;
    passed: number;
    count: number;
    absent: number;
    exempt: number;
    missing: number;
  };
  returnNote: string;
  /** Who returned it: "Mr. Ibrahim Bello (HOD Sciences)" or "the academic office". */
  returnedBy: string | null;
  /** The subject's department, if it belongs to one. */
  department: string | null;
  /** The HOD this sheet goes through before the office, e.g. "Mr. Ibrahim Bello (HOD Sciences)". */
  hod: string | null;
  /** Submitted and waiting on the HOD: the office can only view it. */
  withHod: boolean;
  /** The academic office can approve or return it now. */
  canDecide: boolean;
  history: TimelineEntry[];
  passMark: number;
}

export interface PublishCheck {
  armId: string;
  arm: string;
  students: number;
  subjects: number;
  notApproved: string[];
  flags: string[];
  /** Report cards in the arm with no class teacher's remark yet (a warning, not a blocker). */
  missingRemarks: number;
  /** Plain-language warnings that don't block publishing. */
  warnings: string[];
}

export const CONDUCT_TRAITS = [
  'Punctuality',
  'Neatness',
  'Attentiveness',
  'Relationship with others',
  'Leadership',
] as const;
export type ConductTrait = (typeof CONDUCT_TRAITS)[number];

/** 1–5, highest first. */
export const CONDUCT_SCALE: Record<number, string> = {
  5: 'Excellent',
  4: 'Very good',
  3: 'Good',
  2: 'Fair',
  1: 'Needs improvement',
};

export interface ReportCard {
  school: {
    name: string;
    motto: string;
    address: string;
    logoUrl: string | null;
    brandColor?: string | null;
  };
  /** Nursery cards: a rating and comment per learning area, height, weight, head's comment. */
  mode?: 'scores' | 'descriptive';
  headTeacherRemark?: string | null;
  /** "Principal" (secondary sections) or "Head teacher". */
  headLabel?: string | null;
  height?: number | null;
  weight?: number | null;
  title: string;
  student: {
    id: string;
    name: string;
    admissionNo: string;
    gender: string;
    className: string;
    /** A signed link to the student's photo, when the school has one. */
    photoUrl?: string | null;
  };
  classTeacher: string | null;
  subjects: {
    name: string;
    scores: (string | number)[];
    total: string;
    grade: string;
    remark: string;
    /** Position in the class for the subject ("2nd of 32"), when the section shows positions. */
    position?: string | null;
  }[];
  components: string[];
  average: string;
  grade: string;
  position: string | null;
  published: boolean;
  version: number;
  nextTerm: string;
  classmates: { id: string; name: string }[];
  /** The class teacher's remark for the term; null until they write it. */
  classTeacherRemark: string | null;
  /** Conduct ratings 1–5 from the class teacher; null rating = not rated yet. */
  conduct: { trait: ConductTrait; rating: number | null }[];
  /** From the daily register. Present includes late arrivals. */
  attendance: {
    present: number;
    late: number;
    absent: number;
    excused: number;
    /** School days so far this term (all of them once the term ends). */
    schoolDays: number;
  } | null;
  /** Withheld by the school: guardians and the student don't see it until it's released. */
  held: { reason: string; at: string; by: string } | null;
  /**
   * The last term of a session: each subject's total for every term and the annual average
   * (mean of the available term totals); null on earlier terms.
   */
  cumulative: {
    terms: string[];
    subjects: { name: string; totals: (number | null)[]; average: number | null }[];
    average: number | null;
  } | null;
}

export type CorrectionStatus = 'Under review' | 'Applied' | 'Rejected';

export interface Correction {
  id: string;
  studentId: string;
  student: string;
  armId: string;
  arm: string;
  subject: string;
  subjectName: string;
  component: string;
  original: ScoreValue;
  proposed: ScoreValue;
  originalTotal: string;
  proposedTotal: string;
  reason: string;
  requestedBy: string;
  requestedAt: string;
  evidence: string | null;
  status: CorrectionStatus;
  decisionNote: string;
  history: TimelineEntry[];
}

/* ---------------- Attendance ---------------- */

export type AttendanceMark = 'Present' | 'Late' | 'Absent' | 'Excused';

export interface AttendanceCounts {
  present: number;
  late: number;
  absent: number;
  excused: number;
}

export interface AttendanceArmRow extends AttendanceCounts {
  armId: string;
  arm: string;
  branch: string;
  section: string;
  classTeacher: string | null;
  students: number;
  schoolDays: number;
  daysTaken: number;
  notTaken: number;
  /** Present or late ÷ marks on days taken; null when nothing has been marked. */
  rate: number | null;
  todayTaken: boolean | null;
}

export interface AttendanceOverview {
  term: string;
  termId: string;
  session: string;
  /** Today's date as the register sees it. */
  today: string;
  isSchoolDay: boolean;
  schoolDays: number;
  /** Weekdays in the term with no school, and why. */
  closures: { date: string; name: string }[];
  rows: AttendanceArmRow[];
  totals: (AttendanceCounts & { rate: number | null; daysTaken: number; possible: number }) | null;
  /** Why there is nothing to show: no session yet, or no classes. */
  empty: 'no-session' | 'no-classes' | null;
}

export interface AttendanceDay extends AttendanceCounts {
  date: string;
  /** School day, a closure (holiday, break), or a school day still ahead. */
  kind: 'school' | 'closed' | 'upcoming';
  note: string;
  taken: boolean;
  takenBy: string | null;
  takenAt: string | null;
  rate: number | null;
}

export interface AttendanceStudent extends AttendanceCounts {
  id: string;
  name: string;
  admissionNo: string;
  marked: number;
  rate: number | null;
  /** date → mark on days taken. */
  marks: Record<string, { status: AttendanceMark; reason: string } | undefined>;
}

export interface AttendanceArmDetail {
  armId: string;
  arm: string;
  branch: string;
  classTeacher: string | null;
  term: string;
  today: string;
  summary: AttendanceArmRow;
  days: AttendanceDay[];
  students: AttendanceStudent[];
  /** Students counted in the arm without a record on EduTrack; included in the day totals. */
  others: number;
}

/* ---------------- Promotion ---------------- */

export type PromotionDecision = 'Promote' | 'Repeat' | 'Graduate' | 'Transfer' | 'Withdraw';

export interface PromotionStudent {
  id: string;
  name: string;
  /** Their arm letter this session ("B"); null while awaiting an arm. */
  arm: string | null;
  /** Annual average: the mean of the subjects' cumulative averages; null without published results. */
  average: number | null;
  /** Cumulative average in each of the view's must-pass subjects (null: no published result). */
  mustPass: (number | null)[];
  /** Null: not worked out (suggestions off, no rule, or no published results): staff decide. */
  eligible: boolean | null;
  note: string;
  /** Null when there is nothing to suggest from. */
  suggestion: PromotionDecision | null;
  decision: PromotionDecision | null;
  reason: string;
  balance: number;
  /** Where the decision puts them next session (ends " at <Campus>" when they move campus). */
  next: string;
}

export interface PromotionView {
  from: string;
  /** The session students move into; empty until it's created. */
  to: string;
  rule: string;
  /** The section's must-pass subjects (names), the columns of `PromotionStudent.mustPass`. */
  mustPass: string[];
  /** The section's pass mark (null without a rule). */
  passMark: number | null;
  classes: {
    id: string;
    name: string;
    pending: number;
    total: number;
    status: 'Pending' | 'Complete' | 'Graduated';
  }[];
  /** A class level at a branch. */
  classId: string;
  className: string;
  level: string;
  branch: string;
  /** Where promoted students go; null for a final class (they graduate). */
  nextLevel: string | null;
  /** The campus promoted students move to (id and name); null for a final class. */
  nextBranchId: string | null;
  nextBranch: string | null;
  /** The campuses that run the next class (the choices for `nextBranchId`). */
  nextBranches: { id: string; name: string }[];
  students: PromotionStudent[];
  applied: boolean;
  /** No session to promote from (a new school). */
  empty: boolean;
  /** Settings → Academic: eligibility is calculated and decisions are suggested. */
  suggestions: boolean;
  /** Settings → Academic: a student with fees outstanding can't be promoted. */
  feesBlock: boolean;
}

export interface PromotionDecisionInput {
  studentId: string;
  decision: PromotionDecision | null;
  reason: string;
}

/* ---------------- Past results (terms before EduTrack) ---------------- */

/** A class arm's upload progress for a past term. */
export interface PastResultsClass {
  armId: string;
  className: string;
  branch: string;
  /** Subjects the class takes. */
  subjects: number;
  /** Subjects with results saved for the term. */
  uploaded: number;
}

export interface PastResultsTerm {
  id: string;
  name: string;
  session: string;
  status: 'Closed' | 'Active' | 'Upcoming';
  classes: PastResultsClass[];
}

/** Terms that ended before the school started on EduTrack, which take a paper-results upload. */
export interface PastResultsOverview {
  /** When the school started on EduTrack (ISO date); null when not known. */
  startedOn: string | null;
  terms: PastResultsTerm[];
}

/** One student row of a past-results upload: each subject's term total out of 100. */
export interface PastResultsRow {
  line: number;
  admissionNo: string;
  name: string;
  /** Subject code → term total. */
  totals: Record<string, number>;
  issues: string[];
}

/** A checked past-results upload (nothing saved yet). */
export interface PastResultsPreview {
  term: string;
  className: string;
  subjects: { code: string; name: string }[];
  rows: PastResultsRow[];
  valid: number;
  withIssues: number;
  /** Scores in the rows without issues. */
  scores: number;
}

export interface PastResultsSaved extends PastResultsPreview {
  saved: number;
  subjectsSaved: number;
}
