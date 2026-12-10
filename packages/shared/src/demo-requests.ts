/**
 * The marketing website's "Book a demo" form: `POST /api/public/demo-requests` (no sign-in).
 * The choices below are the exact strings the form sends; the API rejects anything else.
 * Ranges use an en dash with spaces (`200 – 500`).
 */
export const DEMO_REQUEST_ROLES = [
  'Proprietor / owner',
  'Principal / head teacher',
  'School administrator',
  'Bursar / accountant',
  'Teacher / HOD',
  'Other',
] as const;
export type DemoRequestRole = (typeof DEMO_REQUEST_ROLES)[number];

export const DEMO_REQUEST_STUDENTS = [
  'Under 200',
  '200 – 500',
  '500 – 1,000',
  '1,000 – 1,500',
  'Over 1,500',
] as const;
export type DemoRequestStudents = (typeof DEMO_REQUEST_STUDENTS)[number];

export const DEMO_REQUEST_CAMPUSES = [
  '1',
  '2',
  '3 – 5',
  'More than 5',
  'A group of schools',
] as const;
export type DemoRequestCampuses = (typeof DEMO_REQUEST_CAMPUSES)[number];

export const DEMO_REQUEST_SECTIONS = [
  'Nursery & primary',
  'Secondary only',
  'Nursery, primary & secondary',
  'Primary & secondary',
] as const;
export type DemoRequestSections = (typeof DEMO_REQUEST_SECTIONS)[number];

/** The form's body. `website` is a honeypot: people leave it empty. */
export interface DemoRequestInput {
  name: string;
  role: DemoRequestRole;
  schoolName: string;
  /** A Nigerian number: `0803 412 7781`, `+234 803 412 7781`. Stored as `+2348034127781`. */
  phone: string;
  email?: string;
  students?: DemoRequestStudents;
  campuses?: DemoRequestCampuses;
  state?: string;
  sections?: DemoRequestSections;
  message?: string;
  /** Interested in the founding-school offer. */
  foundingSchool?: boolean;
  website?: string;
}

/** `data` of the 201 answer. */
export interface DemoRequestCreated {
  id: string;
}
