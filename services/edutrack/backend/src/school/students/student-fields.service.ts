import { Injectable } from '@nestjs/common';
import { RequestContext } from '../../common/context/request-context.js';
import { AppException } from '../../common/errors/app.exception.js';
import type { Prisma } from '../../generated/prisma/client.js';
import { TenantPrismaService } from '../../tenancy/tenant-prisma.service.js';
import { SchoolAuditService } from '../shared/school-audit.service.js';
import { SetupStateService } from '../shared/setup-state.service.js';
import {
  fieldKey,
  MAX_FIELDS,
  mergeFieldValues,
  readFieldValues,
  RESERVED_KEYS,
  STUDENT_FIELD_CATALOG,
  studentFields,
  type StudentFieldView,
} from '../shared/student-fields.js';
import { SETTINGS_ACTION } from '../settings/settings-view.js';
import { asAuditDb, plural, withNotice } from '../staff/staff-audit.js';
import type { SaveStudentFieldsDto } from './dto/student-fields.dto.js';
import { MemberPermissions } from './member-permissions.js';
import { STUDENT_NOT_FOUND } from './students.service.js';

const unprocessable = (field: string, message: string) =>
  AppException.validation({ [field]: message }, message);

/**
 * Setup › Student fields: the extra things a school records about each student, picked from
 * EduTrack's ready-made fields or created by the school, and their values on each student.
 */
@Injectable()
export class StudentFieldsService {
  constructor(
    private readonly tenant: TenantPrismaService,
    private readonly audit: SchoolAuditService,
    private readonly setupState: SetupStateService,
    private readonly permissions: MemberPermissions,
  ) {}

  private get db() {
    return this.tenant.db;
  }

  /** The school's fields and the ready-made ones it can add. */
  async view() {
    const [fields, religious, electives] = await Promise.all([
      studentFields(this.db),
      this.db.curriculumEntry.count({ where: { subject: { category: 'RELIGIOUS' } } }),
      this.db.curriculumEntry.count({
        where: { offering: { not: 'COMPULSORY' }, subject: { category: { not: 'RELIGIOUS' } } },
      }),
    ]);
    const chosen = new Set(fields.filter((f) => f.builtIn).map((f) => f.key));
    return {
      fields,
      catalog: STUDENT_FIELD_CATALOG.map((c) => ({
        key: c.key,
        label: c.label,
        kind: c.kind,
        options: c.options,
        hint: c.hint,
        subjectChoice: c.subjectChoice ?? null,
        sensitive: !!c.sensitive,
        chosen: chosen.has(c.key),
        // Subject choices need the curriculum to offer some: they're still allowed, for later.
        note:
          c.subjectChoice === 'religious' && !religious
            ? 'No class offers a religious studies subject yet (Academics › Curriculum).'
            : c.subjectChoice === 'electives' && !electives
              ? 'No class offers electives yet (Academics › Curriculum).'
              : '',
      })),
    };
  }

  /** Replaces the list (in order). Values already recorded stay with their key. */
  async save(dto: SaveStudentFieldsDto) {
    if (dto.fields.length > MAX_FIELDS)
      throw unprocessable('fields', 'A school can capture up to 20 extra fields.');
    const rows: Prisma.StudentFieldCreateManyInput[] = [];
    const existing = await this.db.studentField.findMany({
      orderBy: [{ position: 'asc' }, { createdAt: 'asc' }],
      select: { key: true, builtIn: true, label: true },
    });
    const schoolId = RequestContext.schoolId()!;
    dto.fields.forEach((f, i) => {
      const at = `fields.${i}`;
      if (f.builtIn) {
        const c = STUDENT_FIELD_CATALOG.find((x) => x.key === f.key);
        if (!c) throw unprocessable(`${at}.key`, 'That ready-made field doesn’t exist.');
        rows.push({
          schoolId,
          key: c.key,
          label: c.label,
          kind: c.kind,
          options: [],
          required: f.required,
          builtIn: true,
          position: i,
        });
        return;
      }
      const label = f.label.trim().replace(/\s+/g, ' ');
      if (!label) throw unprocessable(`${at}.label`, 'Give the field a name.');
      const kept = f.key && existing.some((e) => !e.builtIn && e.key === f.key);
      const key = kept ? f.key! : fieldKey(label);
      if (!key) throw unprocessable(`${at}.label`, 'Use letters or numbers in the field’s name.');
      if (!kept && RESERVED_KEYS.has(key))
        throw unprocessable(
          `${at}.label`,
          `“${label}” is already in the admission form or the ready-made fields.`,
        );
      const options = [
        ...new Set((f.options ?? []).map((o) => o.trim().replace(/\s+/g, ' ')).filter(Boolean)),
      ];
      if (f.kind === 'CHOICE' && options.length < 2)
        throw unprocessable(`${at}.options`, `Give “${label}” at least two choices.`);
      if (options.some((o) => o.length > 60))
        throw unprocessable(`${at}.options`, 'Keep each choice to 60 characters.');
      rows.push({
        schoolId,
        key,
        label,
        kind: f.kind,
        options: f.kind === 'CHOICE' ? options : [],
        required: f.required,
        builtIn: false,
        position: i,
      });
    });
    const keys = rows.map((r) => r.key);
    const twin = keys.find((k, i) => keys.indexOf(k) !== i);
    if (twin) {
      const r = rows.find((x) => x.key === twin)!;
      throw unprocessable('fields', `“${r.label}” is in the list twice.`);
    }
    const labels = rows.map((r) => r.label.toLowerCase());
    const sameLabel = labels.find((l, i) => labels.indexOf(l) !== i);
    if (sameLabel) throw unprocessable('fields', 'Two fields have the same name.');

    await this.db.$transaction(async (tx) => {
      await tx.studentField.deleteMany({ where: { key: { notIn: keys } } });
      for (const r of rows)
        await tx.studentField.upsert({
          where: { schoolId_key: { schoolId, key: r.key } },
          create: r,
          update: {
            label: r.label,
            kind: r.kind,
            options: r.options,
            required: r.required,
            builtIn: r.builtIn,
            position: r.position,
          },
        });
      await this.setupState.confirm('student-fields', tx);
      // One Settings › Change history entry, like the other settings.
      const listOf = (labels: string[]) => labels.join(', ') || 'None';
      const before = listOf(existing.map((e) => e.label));
      const after = listOf(rows.map((r) => r.label));
      if (before !== after || existing.length !== rows.length)
        await this.audit.record(
          {
            action: SETTINGS_ACTION,
            area: 'School',
            entity: 'StudentField',
            entityId: null,
            summary: 'Student fields changed',
            detail: `${plural(rows.length, 'field')} captured at admission and in the import`,
            before: { setting: 'Student fields', value: before },
            after: { setting: 'Student fields', value: after },
          },
          asAuditDb(tx),
        );
    });
    return withNotice(
      await this.view(),
      rows.length
        ? `${plural(rows.length, 'student field')} saved.`
        : 'Saved. No extra student fields are captured.',
    );
  }

  /** The values on one student, for the profile (health fields only for `students.edit`). */
  async valuesOf(stored: unknown): Promise<
    {
      key: string;
      label: string;
      kind: string;
      options: string[];
      required: boolean;
      value: string;
    }[]
  > {
    const [fields, granted] = await Promise.all([
      studentFields(this.db),
      this.permissions.granted(),
    ]);
    const values = (stored && typeof stored === 'object' ? stored : {}) as Record<string, string>;
    return fields
      .filter((f) => !f.subjectChoice && (!f.sensitive || granted.has('students.edit')))
      .map((f) => ({
        key: f.key,
        label: f.label,
        kind: f.kind,
        options: f.options,
        required: f.required,
        value: values[f.key] ?? '',
      }));
  }

  /** The values on a student, by id. */
  async valuesFor(studentId: string) {
    const s = await this.db.student.findFirst({
      where: { id: studentId },
      select: { extraFields: true },
    });
    return this.valuesOf(s?.extraFields);
  }

  /** `PUT /v1/students/:id/fields`: changes the values given. */
  async saveValues(studentId: string, input: Record<string, unknown>) {
    const student = await this.db.student.findFirst({
      where: { id: studentId, deletedAt: null },
      select: { id: true, firstName: true, surname: true, extraFields: true },
    });
    if (!student) throw AppException.notFound(STUDENT_NOT_FOUND, 'STUDENT_NOT_FOUND');
    const fields = await studentFields(this.db);
    const unknown = Object.keys(input).filter(
      (k) => !fields.some((f) => f.key === k && !f.subjectChoice),
    );
    if (unknown.length)
      throw unprocessable(`values.${unknown[0]}`, 'That field isn’t captured for students.');
    const { values, errors } = readFieldValues(fields, input, { partial: true });
    if (Object.keys(errors).length)
      throw AppException.validation(
        Object.fromEntries(Object.entries(errors).map(([k, v]) => [`values.${k}`, v])),
        Object.values(errors)[0],
      );
    const extraFields = mergeFieldValues(student.extraFields, values);
    const name = `${student.firstName} ${student.surname}`;
    await this.db.$transaction(async (tx) => {
      await tx.student.update({ where: { id: student.id }, data: { extraFields } });
      await this.audit.record(
        {
          action: 'student.update',
          area: 'Students',
          entity: 'Student',
          entityId: student.id,
          summary: 'Student details updated',
          detail: fields
            .filter((f) => f.key in values)
            .map((f) => f.label)
            .join(', '),
        },
        asAuditDb(tx),
      );
    });
    return withNotice(
      { fields: await this.valuesOf(extraFields), name },
      `Details saved for ${name}.`,
    );
  }

  /** The Setup Center step. */
  async stepState(): Promise<{ count: number; labels: string[] }> {
    const fields: StudentFieldView[] = await studentFields(this.db);
    return { count: fields.length, labels: fields.map((f) => f.label) };
  }
}
