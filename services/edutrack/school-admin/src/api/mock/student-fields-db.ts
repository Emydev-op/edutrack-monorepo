/**
 * Settings › Students: the extra things each school records about its students, and the values on
 * each student. Mirrors the backend's `school/shared/student-fields.ts` (catalog, keys, value
 * rules) so mock mode behaves like the real API.
 */
import type {
  StudentField,
  StudentFieldCatalogEntry,
  StudentFieldKind,
  StudentFieldSubjectChoice,
  StudentFieldValue,
} from '@/types';

interface CatalogField {
  key: string;
  label: string;
  kind: StudentFieldKind;
  options: string[];
  hint: string;
  subjectChoice?: StudentFieldSubjectChoice;
  sensitive?: boolean;
}

const HEALTH = 'Only staff who can edit student records see it.';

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
    hint: HEALTH,
    sensitive: true,
  },
  {
    key: 'genotype',
    label: 'Genotype',
    kind: 'CHOICE',
    options: ['AA', 'AS', 'AC', 'SS', 'SC'],
    hint: HEALTH,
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

/** Import columns a school's own field can't take as its key. */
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

export const MAX_STUDENT_FIELDS = 20;

/** What's stored per field; the view adds subjectChoice and sensitive from the catalog. */
export type StoredStudentField = Pick<
  StudentField,
  'key' | 'label' | 'kind' | 'options' | 'required' | 'builtIn'
>;

interface SchoolStudentFields {
  fields: StoredStudentField[];
  /** studentId → key → value (dates as YYYY-MM-DD). */
  values: Record<string, Record<string, string>>;
  /** The Setup Center step was completed (saving the list completes it). */
  confirmed: boolean;
}

export const studentFieldsData: Record<string, SchoolStudentFields> = {
  greenfield: {
    fields: [
      {
        key: 'religious_studies',
        label: 'Religious studies',
        kind: 'CHOICE',
        options: [],
        required: true,
        builtIn: true,
      },
      {
        key: 'blood_group',
        label: 'Blood group',
        kind: 'CHOICE',
        options: [],
        required: false,
        builtIn: true,
      },
      {
        key: 'house_colour',
        label: 'House colour',
        kind: 'CHOICE',
        options: ['Red', 'Blue', 'Green', 'Yellow'],
        required: false,
        builtIn: false,
      },
    ],
    values: { emmanuel: { blood_group: 'O+', house_colour: 'Blue' } },
    confirmed: true,
  },
  crestview: { fields: [], values: {}, confirmed: false },
};

export const studentFieldsOf = (schoolId: string) =>
  (studentFieldsData[schoolId] ??= { fields: [], values: {}, confirmed: false });

/** The school's fields, in order, as the screens read them. */
export function studentFields(schoolId: string): StudentField[] {
  return studentFieldsOf(schoolId).fields.map((f) => {
    const c = f.builtIn ? STUDENT_FIELD_CATALOG.find((x) => x.key === f.key) : undefined;
    return {
      ...f,
      options: c && !c.subjectChoice ? c.options : f.options,
      subjectChoice: c?.subjectChoice ?? null,
      sensitive: !!c?.sensitive,
    };
  });
}

export function studentFieldCatalog(schoolId: string): StudentFieldCatalogEntry[] {
  const chosen = new Set(
    studentFieldsOf(schoolId)
      .fields.filter((f) => f.builtIn)
      .map((f) => f.key),
  );
  return STUDENT_FIELD_CATALOG.map((c) => ({
    key: c.key,
    label: c.label,
    kind: c.kind,
    options: c.options,
    hint: c.hint,
    subjectChoice: c.subjectChoice ?? null,
    sensitive: !!c.sensitive,
    chosen: chosen.has(c.key),
    note: '',
  }));
}

/** "House colour" → "house_colour". */
export const fieldKey = (label: string) =>
  label
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 40);

const DMY = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/;

/** One typed value checked against its field: a value to keep, or an error. */
export function readFieldValue(
  field: Pick<StudentField, 'label' | 'kind' | 'options'>,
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
    const dmy = DMY.exec(text);
    const iso = dmy
      ? `${dmy[3]}-${dmy[2]!.padStart(2, '0')}-${dmy[1]!.padStart(2, '0')}`
      : /^\d{4}-\d{2}-\d{2}$/.test(text)
        ? text
        : '';
    const d = iso ? new Date(`${iso}T00:00:00Z`) : null;
    return d && !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === iso
      ? { value: iso }
      : { error: `${field.label} must be a date, like 12/05/2014` };
  }
  return text.length > 200
    ? { error: `${field.label} must be 200 characters or fewer` }
    : { value: text };
}

/**
 * Checks values for the school's fields (subject-choice fields are left to the subject checks).
 * `partial`: only the keys given (the profile); otherwise a required field left empty is an error.
 */
export function readFieldValues(
  fields: StudentField[],
  input: Record<string, unknown> | null | undefined,
  { partial = false } = {},
) {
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

/** Keeps a student's values (empty ones removed). */
export function saveFieldValues(
  schoolId: string,
  studentId: string,
  changes: Record<string, string>,
) {
  const store = studentFieldsOf(schoolId);
  const out = { ...store.values[studentId] };
  for (const [k, v] of Object.entries(changes)) {
    if (v) out[k] = v;
    else delete out[k];
  }
  store.values[studentId] = out;
}

/** A student's values for the profile (health fields only for staff who can edit students). */
export function fieldValuesOf(
  schoolId: string,
  studentId: string,
  canEdit = true,
): StudentFieldValue[] {
  const values = studentFieldsOf(schoolId).values[studentId] ?? {};
  return studentFields(schoolId)
    .filter((f) => !f.subjectChoice && (!f.sensitive || canEdit))
    .map((f) => ({
      key: f.key,
      label: f.label,
      kind: f.kind,
      options: f.options,
      required: f.required,
      value: values[f.key] ?? '',
    }));
}
