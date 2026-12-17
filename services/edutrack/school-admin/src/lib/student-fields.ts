import type { StudentFieldKind } from '@/types';

type FieldLike = { key: string; label: string; kind: StudentFieldKind; required: boolean };

/**
 * Problems with the values typed for the school's student fields, by key: a required one left
 * empty, or a number that isn't one. The API checks the rest (choices, dates).
 */
export function fieldProblems(
  fields: readonly FieldLike[],
  values: Record<string, string>,
): Record<string, string> {
  const e: Record<string, string> = {};
  for (const f of fields) {
    const v = (values[f.key] ?? '').trim();
    if (!v) {
      if (f.required) e[f.key] = `${f.label} is required`;
    } else if (f.kind === 'NUMBER' && !Number.isFinite(Number(v.replace(/,/g, ''))))
      e[f.key] = `${f.label} must be a number`;
  }
  return e;
}

/** A stored value as people read it: dates as "12 May 2014". */
export function fieldDisplay(kind: StudentFieldKind, value: string): string {
  if (kind !== 'DATE' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  return new Date(`${value}T00:00:00`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/** `extraFields.<key>` (admission) or `values.<key>` (profile) errors of a 422, by key. */
export function fieldErrorsFrom(
  fields: Record<string, string>,
  prefix: 'extraFields' | 'values',
): Record<string, string> {
  return Object.fromEntries(
    Object.entries(fields)
      .filter(([k]) => k.startsWith(`${prefix}.`))
      .map(([k, v]) => [k.slice(prefix.length + 1), v]),
  );
}
