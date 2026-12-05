import type { CopyArea } from './academic-format.js';
import type { TenantTx } from '../shared/tenant-tx.js';

export interface SessionCopyResult {
  curriculum: number;
  electiveGroups: number;
  schemes: number;
  assignments: number;
  classTeachers: number;
  timetables: number;
}

/**
 * Carries the current session's set-up into a new one, so a school starts its next year with the
 * same curriculum, grading and teachers instead of setting them up again. Sections, classes, arms
 * and subjects belong to the school, not a session, so they need no copying.
 *
 * - curriculum: what each level offers (with per-arm periods) and the elective groups.
 * - grading / assessment: each section's scheme with its promotion rule; grading copies the grade
 *   bands and ratings, assessment the CA and exam components.
 * - assignments: the latest term's teachers, into the first term (needs the curriculum), and each
 *   arm's current class teacher from the new session's start. Staff who left or stopped teaching
 *   and archived arms are skipped.
 * - timetable: the latest term's timetables into the first term, as drafts.
 */
export async function copySessionSetup(
  tx: TenantTx,
  p: {
    schoolId: string;
    fromSessionId: string;
    toSessionId: string;
    firstTermId: string;
    startsOn: Date;
    areas: readonly CopyArea[];
  },
): Promise<SessionCopyResult> {
  const { schoolId, fromSessionId: from, toSessionId: to } = p;
  const wants = (a: CopyArea) => p.areas.includes(a);
  const out: SessionCopyResult = {
    curriculum: 0,
    electiveGroups: 0,
    schemes: 0,
    assignments: 0,
    classTeachers: 0,
    timetables: 0,
  };

  if (wants('curriculum')) {
    const entries = await tx.curriculumEntry.findMany({
      where: { sessionId: from, subject: { status: 'ACTIVE' } },
      include: { arms: { where: { arm: { archivedAt: null } } } },
    });
    for (const e of entries) {
      await tx.curriculumEntry.create({
        data: {
          schoolId,
          sessionId: to,
          levelId: e.levelId,
          subjectId: e.subjectId,
          offering: e.offering,
          periodsPerWeek: e.periodsPerWeek,
          arms: {
            create: e.arms.map((a) => ({ armId: a.armId, periodsPerWeek: a.periodsPerWeek })),
          },
        },
      });
    }
    out.curriculum = entries.length;

    const groups = await tx.electiveGroup.findMany({
      where: { sessionId: from },
      include: { subjects: { where: { subject: { status: 'ACTIVE' } } } },
    });
    for (const g of groups) {
      await tx.electiveGroup.create({
        data: {
          schoolId,
          sessionId: to,
          sectionId: g.sectionId,
          name: g.name,
          minPicks: g.minPicks,
          maxPicks: g.maxPicks,
          note: g.note,
          subjects: { create: g.subjects.map((s) => ({ subjectId: s.subjectId })) },
        },
      });
    }
    out.electiveGroups = groups.length;
  }

  if (wants('grading') || wants('assessment')) {
    const schemes = await tx.assessmentScheme.findMany({
      where: { sessionId: from },
      include: {
        components: { orderBy: { sortOrder: 'asc' } },
        gradeBands: { orderBy: { sortOrder: 'asc' } },
        ratings: { orderBy: { sortOrder: 'asc' } },
      },
    });
    for (const s of schemes) {
      await tx.assessmentScheme.create({
        data: {
          schoolId,
          sessionId: to,
          sectionId: s.sectionId,
          mode: s.mode,
          scaleName: s.scaleName,
          passMark: s.passMark,
          rounding: s.rounding,
          showPosition: s.showPosition,
          promotionMinAverage: s.promotionMinAverage,
          promotionSubjectIds: s.promotionSubjectIds,
          components: wants('assessment')
            ? {
                create: s.components.map((c) => ({
                  key: c.key,
                  name: c.name,
                  maxScore: c.maxScore,
                  weight: c.weight,
                  typicalWhen: c.typicalWhen,
                  sortOrder: c.sortOrder,
                })),
              }
            : undefined,
          gradeBands: wants('grading')
            ? {
                create: s.gradeBands.map((b) => ({
                  grade: b.grade,
                  minScore: b.minScore,
                  maxScore: b.maxScore,
                  remark: b.remark,
                  points: b.points,
                  isPass: b.isPass,
                  sortOrder: b.sortOrder,
                })),
              }
            : undefined,
          ratings: wants('grading')
            ? {
                create: s.ratings.map((r) => ({
                  name: r.name,
                  description: r.description,
                  sortOrder: r.sortOrder,
                })),
              }
            : undefined,
        },
      });
    }
    out.schemes = schemes.length;
  }

  // The latest term of the old session that has any, so a third-term change carries over.
  const latestTerm = async (has: 'teachingAssignments' | 'timetables') => {
    const terms = await tx.term.findMany({
      where: { sessionId: from, [has]: { some: {} } },
      orderBy: { sequence: 'desc' },
      take: 1,
      select: { id: true },
    });
    return terms[0]?.id ?? null;
  };

  if (wants('assignments')) {
    const source = await latestTerm('teachingAssignments');
    if (source && wants('curriculum')) {
      const offered = new Set(
        (
          await tx.curriculumEntry.findMany({
            where: { sessionId: to },
            select: { levelId: true, subjectId: true },
          })
        ).map((e) => `${e.levelId}|${e.subjectId}`),
      );
      const rows = (
        await tx.teachingAssignment.findMany({
          where: {
            termId: source,
            staff: { status: 'ACTIVE', kind: 'TEACHING' },
            arm: { archivedAt: null },
          },
        })
      ).filter((a) => offered.has(`${a.levelId}|${a.subjectId}`));
      await tx.teachingAssignment.createMany({
        data: rows.map((a) => ({
          schoolId,
          sessionId: to,
          termId: p.firstTermId,
          levelId: a.levelId,
          armId: a.armId,
          subjectId: a.subjectId,
          staffId: a.staffId,
          type: a.type,
          lead: a.lead,
          periodsPerWeek: a.periodsPerWeek,
        })),
      });
      out.assignments = rows.length;
    }

    const classTeachers = await tx.classTeacherAssignment.findMany({
      where: {
        sessionId: from,
        endsOn: null,
        staff: { status: 'ACTIVE' },
        arm: { archivedAt: null },
      },
    });
    await tx.classTeacherAssignment.createMany({
      data: classTeachers.map((c) => ({
        schoolId,
        sessionId: to,
        armId: c.armId,
        staffId: c.staffId,
        startsOn: p.startsOn,
      })),
    });
    out.classTeachers = classTeachers.length;
  }

  if (wants('timetable')) {
    const source = await latestTerm('timetables');
    if (source) {
      const timetables = await tx.timetable.findMany({
        where: { termId: source, arm: { archivedAt: null } },
        include: { slots: { include: { staff: { select: { status: true } } } } },
      });
      for (const t of timetables) {
        await tx.timetable.create({
          data: {
            schoolId,
            termId: p.firstTermId,
            armId: t.armId,
            maxConsecutive: t.maxConsecutive,
            slots: {
              create: t.slots.map((s) => ({
                termId: p.firstTermId,
                layer: s.layer,
                day: s.day,
                periodId: s.periodId,
                subjectId: s.subjectId,
                staffId: s.staff?.status === 'ACTIVE' ? s.staffId : null,
              })),
            },
          },
        });
      }
      out.timetables = timetables.length;
    }
  }

  return out;
}
