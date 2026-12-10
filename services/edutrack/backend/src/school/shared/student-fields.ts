import type { StudentFieldKind } from '../../generated/prisma/enums.js';
import { parseDay, isoDay } from '../admissions/admissions-view.js';
import type { TenantTx } from './tenant-tx.js';

/** How a subject-choice field sets the student's subjects. */
export type SubjectChoice = 'religious' | 'electives';

/** One of EduTrack's ready-made student fields, offered in Setup › Student fields. */
export interface CatalogField {
  key: string;
  label: string;
  kind: StudentFieldKind;
  options: string[];
  /** What the school is told about it. */
  hint: string;
  /** Sets the student's subjects (from the curriculum) instead of storing a value. */
  subjectChoice?: SubjectChoice;
  /** Health data: shown only to members who can edit student records, like medical notes. */
  sensitive?: boolean;
}

export const STUDENT_FIELD_CATALOG: readonly CatalogField[] = [
  {
    key: 'religious_studies',
    label: 'Religious studies',
    kind: 'CHOICE',
    options: [],
    hint: 'CRS or IRS, from the class level’s curriculum. Sets the student’s subject.',
    subjectChoice: 'religious',
  },
  {
    key: 'electives',
    label: 'Electives',
    kind: 'CHOICE',
    options: [],
    hint: 'The elective subjects taken, separated by “;” in the import. Sets the student’s subjects.',
    subjectChoice: 'electives',
  },
  {
    key: 'religion',
    label: 'Religion',
    kind: 'CHOICE',
    options: ['Christianity', 'Islam', 'Traditional', 'Other'],
    hint: 'The family’s religion.',
  },
  {
    key: 'blood_group',
    label: 'Blood group',
    kind: 'CHOICE',
    options: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
    hint: 'Only staff who can edit student records see it.',
    sensitive: true,
  },
  {
    key: 'genotype',
    label: 'Genotype',
    kind: 'CHOICE',
    options: ['AA', 'AS', 'AC', 'SS', 'SC'],
    hint: 'Only staff who can edit student records see it.',
    sensitive: true,
  },
  {
    key: 'home_language',
    label: 'Home language',
    kind: 'TEXT',
    options: [],
    hint: 'The language spoken at home.',
  },
];

/**
 * Columns the student import already has: a school's own field can't take one of these keys (or
 * a ready-made field's).
 */
export const RESERVED_KEYS = new Set([
  'surname',
  'first_name',
  'other_names',
  'gender',
  'date_of_birth',
  'class_level',
  'arm',
  'guardian_name',
  'guardian_phone',
  'guardian_email',
  'relationship',
  'state_of_origin',
  'previous_school',
  'branch',
  ...STUDENT_FIELD_CATALOG.map((f) => f.key),
]);

export const MAX_FIELDS = 20;

/** A field the school captures, as the screens and the import read it. */
export interface StudentFieldView {
  key: string;
  label: string;
  kind: StudentFieldKind;
  options: string[];
  required: boolean;
  builtIn: boolean;
  subjectChoice: SubjectChoice | null;
  sensitive: boolean;
}

/** "House colour" → "house_colour". */
export const fieldKey = (label: string) =>
  label
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 40);

/** The school's fields, in order. */
export async function studentFields(db: TenantTx): Promise<StudentFieldView[]> {
  const rows = await db.studentField.findMany({
    orderBy: [{ position: 'asc' }, { createdAt: 'asc' }],
    select: { key: true, label: true, kind: true, options: true, required: true, builtIn: true },
  });
  return rows.map((r) => {
    const catalog = r.builtIn ? STUDENT_FIELD_CATALOG.find((c) => c.key === r.key) : undefined;
    return {
      ...r,
      options: catalog && !catalog.subjectChoice ? catalog.options : r.options,
      subjectChoice: catalog?.subjectChoice ?? null,
      sensitive: !!catalog?.sensitive,
    };
  });
}

/**
 * Reads one value typed for a field (admission form, profile or import cell): a choice matched
 * without regard to case, a number, or a date as DD/MM/YYYY or YYYY-MM-DD (kept as YYYY-MM-DD).
 * Returns the value to keep, or an error ("must be one of …").
 */
export function readFieldValue(
  field: Pick<StudentFieldView, 'label' | 'kind' | 'options'>,
  raw: string,
): { value: string } | { error: string } {
  const text = raw.trim().replace(/\s+/g, ' ');
  if (field.kind === 'CHOICE') {
    const option = field.options.find((o) => o.toLowerCase() === text.toLowerCase());
    return option
      ? { value: option }
      : { error: `${field.label} must be one of ${field.options.join(', ')}` };
  }
  if (field.kind === 'NUMBER') {
    const n = Number(text.replace(/,/g, ''));
    return Number.isFinite(n) && text !== ''
      ? { value: String(n) }
      : { error: `${field.label} must be a number` };
  }
  if (field.kind === 'DATE') {
    const day = /^\d{4}-\d{2}-\d{2}$/.test(text)
      ? (() => {
          const d = new Date(`${text}T00:00:00Z`);
          return Number.isNaN(d.getTime()) || isoDay(d) !== text ? null : d;
        })()
      : parseDay(text);
    return day
      ? { value: isoDay(day) }
      : { error: `${field.label} must be a date, like 12/05/2014` };
  }
  return text.length > 200
    ? { error: `${field.label} must be 200 characters or fewer` }
    : { value: text };
}

/**
 * Checks the values given for the school's fields (subject-choice fields are left to the subject
 * checks). `partial`: only the fields given are checked (the profile changes one at a time);
 * otherwise a required field left empty is an error. Returns the values to keep, by key, and the
 * errors, by key.
 */
export function readFieldValues(
  fields: StudentFieldView[],
  input: Record<string, unknown> | null | undefined,
  { partial = false } = {},
): { values: Record<string, string>; errors: Record<string, string> } {
  const values: Record<string, string> = {};
  const errors: Record<string, string> = {};
  const given = input ?? {};
  for (const f of fields) {
    if (f.subjectChoice) continue;
    if (partial && !(f.key in given)) continue;
    const raw = given[f.key];
    const text = raw === null || raw === undefined ? '' : String(raw).trim();
    if (!text) {
      if (f.required) errors[f.key] = `${f.label} is required`;
      else if (partial) values[f.key] = '';
      continue;
    }
    const read = readFieldValue(f, text);
    if ('error' in read) errors[f.key] = read.error;
    else values[f.key] = read.value;
  }
  return { values, errors };
}

/** Stored values with empty ones dropped. */
export function mergeFieldValues(stored: unknown, changes: Record<string, string>) {
  const out: Record<string, string> = {
    ...((stored && typeof stored === 'object' ? stored : {}) as Record<string, string>),
  };
  for (const [k, v] of Object.entries(changes)) {
    if (v) out[k] = v;
    else delete out[k];
  }
  return out;
}
