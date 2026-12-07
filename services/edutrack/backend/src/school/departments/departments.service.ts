import { HttpStatus, Injectable } from '@nestjs/common';
import { RequestContext } from '../../common/context/request-context.js';
import { AppException } from '../../common/errors/app.exception.js';
import type { Prisma } from '../../generated/prisma/client.js';
import { isUuid } from '../../platform/shared/params.js';
import { TenantPrismaService } from '../../tenancy/tenant-prisma.service.js';
import { fail } from '../academics/academic-format.js';
import { AcademicStructureService } from '../academics/academic-structure.service.js';
import { SchoolAuditService } from '../shared/school-audit.service.js';
import { asTx } from '../shared/tenant-tx.js';
import { isAcademicDepartment } from '../staff/staff-view.js';
import { fullName } from '../users/access.js';
import type { DepartmentInputDto, DepartmentUpdateDto } from './dto/departments.dto.js';

export const DEPARTMENT_NOT_FOUND = 'This department doesn’t exist.';

const departmentInclude = {
  subjects: { include: { section: true }, orderBy: { name: 'asc' } },
  hod: true,
  members: { where: { status: 'ACTIVE' } },
} satisfies Prisma.DepartmentInclude;

type DepartmentRow = Prisma.DepartmentGetPayload<{ include: typeof departmentInclude }>;
type Person = { id: string; title: string | null; firstName: string; lastName: string };
type SubjectRow = {
  id: string;
  code: string;
  name: string;
  section: { name: string } | null;
};

const subjectView = (s: SubjectRow) => ({
  id: s.id,
  code: s.code,
  name: s.name,
  /** Null for a subject shared across sections. */
  section: s.section?.name ?? null,
});

const person = (p: Person) => ({ staffId: p.id, name: fullName(p) });

/**
 * School Admin › Subjects › Departments: departments, the subjects in each and their head of
 * department. Result sheets and lesson notes for a department's subjects go to its HOD before the
 * academic office. Departments are optional (primary schools usually have none).
 */
@Injectable()
export class DepartmentsService {
  constructor(
    private readonly tenant: TenantPrismaService,
    private readonly structure: AcademicStructureService,
    private readonly audit: SchoolAuditService,
  ) {}

  private get db() {
    return this.tenant.db;
  }

  /**
   * Who can be HOD, per department: active staff teaching one of its subjects in the active
   * session, plus active staff whose department it is.
   */
  private async candidatesBy(departments: DepartmentRow[]) {
    const session = await this.structure.activeSession();
    const ids = departments.map((d) => d.id);
    const taught = session
      ? await this.db.teachingAssignment.findMany({
          where: {
            sessionId: session.id,
            subject: { departmentId: { in: ids } },
            staff: { status: 'ACTIVE' },
          },
          select: { subject: { select: { departmentId: true } }, staff: true },
        })
      : [];
    const out = new Map<string, Map<string, Person>>();
    for (const d of departments) {
      const people = new Map<string, Person>();
      for (const m of d.members) people.set(m.id, m);
      for (const a of taught) if (a.subject.departmentId === d.id) people.set(a.staff.id, a.staff);
      out.set(d.id, people);
    }
    return out;
  }

  /**
   * Who teaches each subject this session (active staff), so an HOD can be picked from the teachers
   * of the subjects chosen while a department is still being made.
   */
  private async subjectTeachers() {
    const session = await this.structure.activeSession();
    if (!session) return {};
    const rows = await this.db.teachingAssignment.findMany({
      where: { sessionId: session.id, staff: { status: 'ACTIVE' } },
      select: { subjectId: true, staff: true },
    });
    const out: Record<string, ReturnType<typeof person>[]> = {};
    for (const r of rows) {
      const list = (out[r.subjectId] ??= []);
      if (!list.some((p) => p.staffId === r.staff.id)) list.push(person(r.staff));
    }
    for (const list of Object.values(out)) list.sort((x, y) => x.name.localeCompare(y.name));
    return out;
  }

  private view(d: DepartmentRow, candidates: Map<string, Person>) {
    return {
      id: d.id,
      name: d.name,
      isAcademic: d.isAcademic,
      subjects: d.subjects.map(subjectView),
      hod: d.hod && d.hod.status === 'ACTIVE' ? person(d.hod) : null,
      members: d.members.length,
      candidates: [...candidates.values()].map(person).sort((a, b) => a.name.localeCompare(b.name)),
    };
  }

  async list() {
    const [departments, unassigned] = await Promise.all([
      this.db.department.findMany({ include: departmentInclude, orderBy: { name: 'asc' } }),
      this.db.subject.findMany({
        where: { departmentId: null, status: 'ACTIVE' },
        include: { section: true },
        orderBy: { name: 'asc' },
      }),
    ]);
    const [candidates, subjectTeachers] = await Promise.all([
      this.candidatesBy(departments),
      this.subjectTeachers(),
    ]);
    return {
      departments: departments.map((d) => this.view(d, candidates.get(d.id)!)),
      unassignedSubjects: unassigned.map(subjectView),
      subjectTeachers,
    };
  }

  private async one(id: string) {
    const d = isUuid(id)
      ? await this.db.department.findFirst({ where: { id }, include: departmentInclude })
      : null;
    if (!d) throw AppException.notFound(DEPARTMENT_NOT_FOUND, 'DEPARTMENT_NOT_FOUND');
    return d;
  }

  private async viewOf(id: string) {
    const d = await this.one(id);
    const candidates = await this.candidatesBy([d]);
    return this.view(d, candidates.get(d.id)!);
  }

  private async checkName(name: string, exceptId?: string) {
    const taken = await this.db.department.findFirst({
      where: {
        name: { equals: name, mode: 'insensitive' },
        ...(exceptId ? { NOT: { id: exceptId } } : {}),
      },
    });
    if (taken)
      throw fail(
        `There’s already a department called ${taken.name}.`,
        'DEPARTMENT_EXISTS',
        HttpStatus.CONFLICT,
      );
  }

  /** The subjects by code (every code must exist), with the department each is in now. */
  private async subjectsOf(codes: string[]) {
    const unique = [...new Set(codes)];
    const rows = await this.db.subject.findMany({
      where: { code: { in: unique } },
      include: { department: { select: { id: true, name: true } } },
    });
    const missing = unique.filter((c) => !rows.some((r) => r.code === c));
    if (missing.length)
      throw AppException.validation(
        { subjectCodes: `No subject with the code ${missing.join(', ')}.` },
        `No subject with the code ${missing.join(', ')}.`,
      );
    return rows;
  }

  /** The HOD must be active and teach one of the subjects (this session) or belong to it. */
  private async checkHod(
    staffId: string,
    departmentId: string | null,
    subjectIds: string[],
    departmentName: string,
  ) {
    const staff = isUuid(staffId)
      ? await this.db.staff.findFirst({ where: { id: staffId, status: 'ACTIVE' } })
      : null;
    if (!staff)
      throw fail('Choose the HOD from the school’s current staff.', 'HOD_NOT_IN_DEPARTMENT');
    if (departmentId && staff.departmentId === departmentId) return;
    const session = await this.structure.activeSession();
    const teaches =
      session && subjectIds.length
        ? await this.db.teachingAssignment.findFirst({
            where: { sessionId: session.id, staffId, subjectId: { in: subjectIds } },
            select: { id: true },
          })
        : null;
    if (!teaches)
      throw fail(
        `${fullName(staff)} doesn’t teach any of ${departmentName}’s subjects this session and ` +
          `isn’t a member of the department. Choose the HOD from its teachers.`,
        'HOD_NOT_IN_DEPARTMENT',
      );
  }

  private static moved(
    rows: { code: string; name: string; department: { id: string; name: string } | null }[],
    departmentId: string | null,
  ) {
    return rows
      .filter((r) => r.department && r.department.id !== departmentId)
      .map((r) => ({ code: r.code, name: r.name, from: r.department!.name }));
  }

  async create(dto: DepartmentInputDto) {
    const name = dto.name.trim();
    await this.checkName(name);
    const subjects = dto.subjectCodes ? await this.subjectsOf(dto.subjectCodes) : [];
    if (dto.hodStaffId)
      await this.checkHod(
        dto.hodStaffId,
        null,
        subjects.map((s) => s.id),
        name,
      );
    const moved = DepartmentsService.moved(subjects, null);
    const id = await this.db.$transaction(async (tx) => {
      const row = await tx.department.create({
        data: {
          schoolId: RequestContext.schoolId()!,
          name,
          isAcademic: isAcademicDepartment(name),
          hodStaffId: dto.hodStaffId ?? null,
        },
      });
      if (subjects.length)
        await tx.subject.updateMany({
          where: { id: { in: subjects.map((s) => s.id) } },
          data: { departmentId: row.id },
        });
      await this.audit.record(
        {
          action: 'department.create',
          area: 'Academic',
          entity: 'Department',
          entityId: row.id,
          summary: `Department added: ${name}`,
          detail: subjects.length ? subjects.map((s) => s.code).join(', ') : null,
          after: { name, subjects: subjects.map((s) => s.code), hodStaffId: row.hodStaffId },
        },
        asTx(tx),
      );
      return row.id;
    });
    return { ...(await this.viewOf(id)), moved };
  }

  async update(id: string, dto: DepartmentUpdateDto) {
    const d = await this.one(id);
    const name = dto.name?.trim() || d.name;
    if (name !== d.name) await this.checkName(name, d.id);
    const subjects = dto.subjectCodes ? await this.subjectsOf(dto.subjectCodes) : null;
    const subjectIds = subjects ? subjects.map((s) => s.id) : d.subjects.map((s) => s.id);
    const hodStaffId = dto.hodStaffId === undefined ? d.hodStaffId : dto.hodStaffId;
    // Re-check when the HOD or the subjects change (the HOD may only have taught one that left).
    if (hodStaffId && (hodStaffId !== d.hodStaffId || subjects))
      await this.checkHod(hodStaffId, d.id, subjectIds, name);
    const moved = subjects ? DepartmentsService.moved(subjects, d.id) : [];
    await this.db.$transaction(async (tx) => {
      await tx.department.update({
        where: { id: d.id },
        data: { name, hodStaffId: hodStaffId ?? null },
      });
      if (subjects) {
        await tx.subject.updateMany({
          where: { departmentId: d.id, id: { notIn: subjectIds } },
          data: { departmentId: null },
        });
        if (subjectIds.length)
          await tx.subject.updateMany({
            where: { id: { in: subjectIds } },
            data: { departmentId: d.id },
          });
      }
      await this.audit.record(
        {
          action: 'department.update',
          area: 'Academic',
          entity: 'Department',
          entityId: d.id,
          summary: `Department saved: ${name}`,
          detail: hodStaffId !== d.hodStaffId ? 'Head of department changed' : null,
          before: {
            name: d.name,
            subjects: d.subjects.map((s) => s.code),
            hodStaffId: d.hodStaffId,
          },
          after: {
            name,
            subjects: subjects ? subjects.map((s) => s.code) : d.subjects.map((s) => s.code),
            hodStaffId: hodStaffId ?? null,
          },
        },
        asTx(tx),
      );
    });
    return { ...(await this.viewOf(d.id)), moved };
  }

  async remove(id: string) {
    const d = await this.one(id);
    const staff = await this.db.staff.count({ where: { departmentId: d.id } });
    if (staff)
      throw fail(
        `${staff === 1 ? '1 staff member still belongs' : `${staff} staff members still belong`} ` +
          `to ${d.name}. Move them to another department in Staff first.`,
        'DEPARTMENT_HAS_STAFF',
        HttpStatus.CONFLICT,
      );
    await this.db.$transaction(async (tx) => {
      await tx.subject.updateMany({ where: { departmentId: d.id }, data: { departmentId: null } });
      await tx.department.delete({ where: { id: d.id } });
      await this.audit.record(
        {
          action: 'department.delete',
          area: 'Academic',
          entity: 'Department',
          entityId: d.id,
          summary: `Department removed: ${d.name}`,
          detail: d.subjects.length
            ? `${d.subjects.map((s) => s.code).join(', ')} now have no department`
            : null,
        },
        asTx(tx),
      );
    });
    return { ok: true as const, subjectsDetached: d.subjects.length };
  }
}
