import { describe, expect, it } from 'vitest';
import type { TenantTx } from '../shared/tenant-tx.js';
import { copySessionSetup } from './session-copy.js';
import type { CopyArea } from './academic-format.js';

type Row = Record<string, unknown>;

/**
 * A stand-in for the transaction: rows by model, `findMany` filtered by session or term only (the
 * staff, arm and subject filters run in the database and aren't checked here), and every create
 * recorded.
 */
function fakeTx(seed: Record<string, Row[]>) {
  const created: Record<string, Row[]> = {};
  const record = (model: string) => (args: { data: Row | Row[] }) => {
    const rows = Array.isArray(args.data) ? args.data : [args.data];
    (created[model] ??= []).push(...rows);
    (seed[model] ??= []).push(...rows);
    return Promise.resolve({ count: rows.length });
  };
  const model = (name: string) => ({
    findMany: ({ where = {} }: { where?: Row } = {}) =>
      Promise.resolve(
        (seed[name] ?? []).filter(
          (r) =>
            (where.sessionId === undefined || r.sessionId === where.sessionId) &&
            (where.termId === undefined || r.termId === where.termId),
        ),
      ),
    create: record(name),
    createMany: record(name),
  });
  const tx = {
    curriculumEntry: model('curriculumEntry'),
    electiveGroup: model('electiveGroup'),
    assessmentScheme: model('assessmentScheme'),
    teachingAssignment: model('teachingAssignment'),
    classTeacherAssignment: model('classTeacherAssignment'),
    timetable: model('timetable'),
    // Terms of the old session that have rows of the kind asked for, latest first.
    term: {
      findMany: ({ where }: { where: Row }) => {
        const kind = 'teachingAssignments' in where ? 'teachingAssignment' : 'timetable';
        const ids = ['t3', 't2', 't1'].filter((id) =>
          (seed[kind] ?? []).some((r) => r.termId === id),
        );
        return Promise.resolve(ids.slice(0, 1).map((id) => ({ id })));
      },
    },
  };
  return { tx: tx as unknown as TenantTx, created };
}

const base = {
  schoolId: 'sch',
  fromSessionId: 'old',
  toSessionId: 'new',
  firstTermId: 'n1',
  startsOn: new Date('2027-09-13'),
};

const seed = (): Record<string, Row[]> => ({
  curriculumEntry: [
    {
      sessionId: 'old',
      levelId: 'jss1',
      subjectId: 'mth',
      offering: 'COMPULSORY',
      periodsPerWeek: 5,
      arms: [{ armId: 'a1', periodsPerWeek: 6 }],
    },
  ],
  electiveGroup: [
    {
      sessionId: 'old',
      sectionId: 'sss',
      name: 'Science track',
      minPicks: 0,
      maxPicks: 4,
      note: '',
      subjects: [{ subjectId: 'bio' }],
    },
  ],
  assessmentScheme: [
    {
      sessionId: 'old',
      sectionId: 'jss',
      mode: 'SCORES',
      scaleName: 'WAEC',
      passMark: 40,
      rounding: 'WHOLE_NUMBER',
      showPosition: true,
      promotionMinAverage: 45,
      promotionSubjectIds: ['mth'],
      components: [
        { key: 'CA1', name: 'CA 1', maxScore: 20, weight: 20, typicalWhen: '', sortOrder: 1 },
      ],
      gradeBands: [
        {
          grade: 'A',
          minScore: 70,
          maxScore: 100,
          remark: 'Excellent',
          points: 5,
          isPass: true,
          sortOrder: 1,
        },
      ],
      ratings: [],
    },
  ],
  teachingAssignment: [
    // Second Term's teachers are older than Third Term's: only the latest carry over.
    {
      termId: 't2',
      levelId: 'jss1',
      armId: 'a1',
      subjectId: 'mth',
      staffId: 'old-teacher',
      type: 'SUBJECT_TEACHER',
      lead: true,
      periodsPerWeek: 5,
    },
    {
      termId: 't3',
      levelId: 'jss1',
      armId: 'a1',
      subjectId: 'mth',
      staffId: 'ada',
      type: 'SUBJECT_TEACHER',
      lead: true,
      periodsPerWeek: 5,
    },
    {
      termId: 't3',
      levelId: 'jss1',
      armId: 'a1',
      subjectId: 'mth',
      staffId: 'bayo',
      type: 'SUBJECT_TEACHER',
      lead: false,
      periodsPerWeek: 5,
    },
    // Not offered next year, so it can't carry over.
    {
      termId: 't3',
      levelId: 'jss1',
      armId: 'a1',
      subjectId: 'fre',
      staffId: 'ada',
      type: 'SUBJECT_TEACHER',
      lead: true,
      periodsPerWeek: 2,
    },
  ],
  classTeacherAssignment: [{ sessionId: 'old', armId: 'a1', staffId: 'ada', endsOn: null }],
  timetable: [
    {
      termId: 't3',
      armId: 'a1',
      maxConsecutive: 2,
      slots: [
        {
          layer: 'LESSON',
          day: 'MON',
          periodId: 'p1',
          subjectId: 'mth',
          staffId: 'ada',
          staff: { status: 'ACTIVE' },
        },
        {
          layer: 'LESSON',
          day: 'TUE',
          periodId: 'p1',
          subjectId: 'mth',
          staffId: 'gone',
          staff: { status: 'EXITED' },
        },
      ],
    },
  ],
});

const ALL: CopyArea[] = ['curriculum', 'grading', 'assessment', 'assignments', 'timetable'];

describe('copySessionSetup', () => {
  it('carries the curriculum, grading, teachers and timetables into the new session', async () => {
    const { tx, created } = fakeTx(seed());
    const out = await copySessionSetup(tx, { ...base, areas: ALL });
    expect(out).toEqual({
      curriculum: 1,
      electiveGroups: 1,
      schemes: 1,
      assignments: 2,
      classTeachers: 1,
      timetables: 1,
    });
    expect(created.curriculumEntry![0]).toMatchObject({
      sessionId: 'new',
      levelId: 'jss1',
      subjectId: 'mth',
      periodsPerWeek: 5,
      arms: { create: [{ armId: 'a1', periodsPerWeek: 6 }] },
    });
    expect(created.electiveGroup![0]).toMatchObject({
      sessionId: 'new',
      name: 'Science track',
      minPicks: 0,
      subjects: { create: [{ subjectId: 'bio' }] },
    });
    // The promotion rule comes with the scheme.
    expect(created.assessmentScheme![0]).toMatchObject({
      sessionId: 'new',
      promotionMinAverage: 45,
      promotionSubjectIds: ['mth'],
      components: { create: [{ key: 'CA1', weight: 20 }] },
      gradeBands: { create: [{ grade: 'A' }] },
    });
  });

  it("copies the latest term's teachers into the first term, keeping the lead and co-teacher", async () => {
    const { tx, created } = fakeTx(seed());
    await copySessionSetup(tx, { ...base, areas: ALL });
    expect(
      created.teachingAssignment!.map((a) => [a.termId, a.sessionId, a.staffId, a.lead]),
    ).toEqual([
      ['n1', 'new', 'ada', true],
      ['n1', 'new', 'bayo', false],
    ]);
    expect(created.classTeacherAssignment).toEqual([
      { schoolId: 'sch', sessionId: 'new', armId: 'a1', staffId: 'ada', startsOn: base.startsOn },
    ]);
  });

  it('copies timetables as drafts, leaving periods of staff who left without a teacher', async () => {
    const { tx, created } = fakeTx(seed());
    await copySessionSetup(tx, { ...base, areas: ALL });
    const t = created.timetable![0]!;
    expect(t).toMatchObject({ termId: 'n1', armId: 'a1' });
    expect(t.status).toBeUndefined(); // the default, Draft
    expect((t.slots as { create: Row[] }).create.map((s) => s.staffId)).toEqual(['ada', null]);
  });

  it('copies only the areas chosen', async () => {
    const { tx, created } = fakeTx(seed());
    const out = await copySessionSetup(tx, { ...base, areas: ['assessment', 'assignments'] });
    // Without the curriculum there is nothing for subject teachers to teach; class teachers stay.
    expect(out).toMatchObject({
      curriculum: 0,
      schemes: 1,
      assignments: 0,
      classTeachers: 1,
      timetables: 0,
    });
    expect(created.curriculumEntry).toBeUndefined();
    const scheme = created.assessmentScheme![0]!;
    expect(scheme.components).toBeTruthy();
    expect(scheme.gradeBands).toBeUndefined();
    expect(created.timetable).toBeUndefined();
  });

  it('copies nothing when no area is chosen', async () => {
    const { tx, created } = fakeTx(seed());
    await copySessionSetup(tx, { ...base, areas: ['calendar'] });
    expect(created).toEqual({});
  });
});
