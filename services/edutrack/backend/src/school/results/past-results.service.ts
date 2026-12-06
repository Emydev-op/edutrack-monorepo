import { HttpStatus, Injectable } from '@nestjs/common';
import { RequestContext } from '../../common/context/request-context.js';
import { AppException } from '../../common/errors/app.exception.js';
import { fmtDate, plural } from '../academics/academic-format.js';
import { offeredInArm, type ArmInfo } from '../academics/academic-catalog.service.js';
import { BranchAccessService } from '../shared/branch-access.service.js';
import { buildTemplate, importText } from '../shared/excel-template.js';
import { SchoolAuditService } from '../shared/school-audit.service.js';
import { asTx } from '../shared/tenant-tx.js';
import { parseCsv } from '../staff/staff-view.js';
import { TeacherScopeService } from '../teacher/teacher-scope.service.js';
import { ResultsCoreService, type SheetCtx, type TermInfo } from './results-core.service.js';
import { gradeOf } from './scoring.js';

const fail = (message: string, code: string, status = HttpStatus.UNPROCESSABLE_ENTITY) =>
  new AppException(status, message, code);

const iso = (d: Date) => d.toISOString().slice(0, 10);
const ADMISSION = 'admission no*';

export interface PastUploadRow {
  line: number;
  admissionNo: string;
  name: string;
  /** Subject code → term total (out of 100); blank cells are left out. */
  totals: Record<string, number>;
  issues: string[];
}

/**
 * Past results: a school that starts on EduTrack partway through a session (most join in
 * January, after First Term) uploads the terms it kept on paper — each subject's term total out
 * of 100, one class at a time — so report-card cumulatives and promotion use them. Only terms
 * that ended before the school's EduTrack start date take an upload; later terms are entered by
 * teachers and go through review as usual. Uploaded subjects count as published (they were
 * issued on paper); the upload can be repeated to fix a mistake.
 */
@Injectable()
export class PastResultsService {
  constructor(
    private readonly core: ResultsCoreService,
    private readonly branches: BranchAccessService,
    private readonly audit: SchoolAuditService,
  ) {}

  private get db() {
    return this.core.db;
  }

  /** The day the school started on EduTrack (its subscription's start), or null if unknown. */
  async startedOn(): Promise<string | null> {
    const sub = await this.db.subscription.findFirst({ select: { startedOn: true } });
    return sub ? iso(sub.startedOn) : null;
  }

  /** Whether a term is from before the school used EduTrack (it ended before the start date). */
  static beforeEduTrack(term: { endsOn: Date }, startedOn: string | null) {
    return !!startedOn && iso(term.endsOn) < startedOn;
  }

  /**
   * The terms that take an upload (ended before the school started on EduTrack, in the current
   * or an earlier session) and, for each graded class, how many of its subjects are in.
   */
  async overview() {
    const startedOn = await this.startedOn();
    const today = TeacherScopeService.local(this.core.now()).slice(0, 10);
    const terms = (
      await this.db.term.findMany({
        include: { session: { select: { name: true, status: true } } },
        orderBy: [{ startsOn: 'asc' }],
      })
    ).filter(
      (t) =>
        ['ACTIVE', 'CLOSING'].includes(t.session.status) &&
        iso(t.startsOn) <= today &&
        PastResultsService.beforeEduTrack(t, startedOn),
    );
    const scope = this.branches.scope();
    const arms = (await this.core.catalog.arms()).filter(
      (a) => !scope || scope.ids.includes(a.branchId),
    );
    const out = [];
    for (const t of terms) {
      const [schemes, offered, sheets] = await Promise.all([
        this.core.schemes(t.sessionId),
        this.core.catalog.offeredByLevel(t.sessionId),
        this.db.resultSheet.findMany({
          where: { termId: t.id, status: 'PUBLISHED' },
          select: { armId: true },
        }),
      ]);
      out.push({
        id: t.id,
        name: t.name,
        session: t.session.name,
        status: t.status === 'CLOSED' ? 'Closed' : t.status === 'ACTIVE' ? 'Active' : 'Upcoming',
        classes: arms
          .filter((a) => schemes.get(a.sectionId)?.mode === 'SCORES')
          .map((a) => ({
            armId: a.id,
            className: a.label,
            branch: a.branch,
            subjects: offeredInArm(offered.get(a.levelId), a.id).length,
            uploaded: sheets.filter((s) => s.armId === a.id).length,
          }))
          .filter((c) => c.subjects > 0),
      });
    }
    return { startedOn, terms: out };
  }

  /** The term and class for an upload, with the reasons one can't be taken. */
  private async target(termId: string, armId: string) {
    const term = await this.core.term(termId);
    const today = TeacherScopeService.local(this.core.now()).slice(0, 10);
    const label = `${term.session.name} ${term.name}`;
    if (today < iso(term.startsOn))
      throw fail(
        `${label} starts on ${fmtDate(iso(term.startsOn))}. Results can’t be uploaded for a term that hasn’t started.`,
        'TERM_NOT_STARTED',
        HttpStatus.CONFLICT,
      );
    const startedOn = await this.startedOn();
    if (!PastResultsService.beforeEduTrack(term, startedOn))
      throw fail(
        `${label} isn’t from before your school started on EduTrack${startedOn ? ` (${fmtDate(startedOn)})` : ''}. Its results are entered by teachers and approved in Results.`,
        'NOT_A_PAST_TERM',
        HttpStatus.CONFLICT,
      );
    await this.branches.requireArm(armId);
    const arm = (await this.core.catalog.arms()).find((a) => a.id === armId);
    if (!arm) throw AppException.notFound('Class not found', 'NOT_FOUND');
    const scheme = (await this.core.schemes(term.sessionId)).get(arm.sectionId);
    if (!scheme)
      throw fail(
        `${arm.section} has no assessment scheme for ${term.session.name}. Set one in Assessment & Grading first.`,
        'NO_SCHEME',
        HttpStatus.CONFLICT,
      );
    if (scheme.mode === 'DESCRIPTIVE')
      throw fail(
        `${arm.section} uses descriptive ratings, which don’t count towards averages, so there’s nothing to upload.`,
        'DESCRIPTIVE_SECTION',
      );
    const offered = offeredInArm(
      (await this.core.catalog.offeredByLevel(term.sessionId)).get(arm.levelId),
      arm.id,
    );
    if (!offered.length)
      throw fail(
        `${arm.label} has no subjects in its curriculum for ${term.session.name}.`,
        'NO_SUBJECTS',
        HttpStatus.CONFLICT,
      );
    const contexts = await this.core.contexts(
      await this.core.ensureSheets(
        term,
        offered.map((s) => ({ armId, subjectId: s.subjectId })),
      ),
      term,
    );
    return { term, arm, scheme, contexts };
  }

  private static header(ctx: SheetCtx) {
    return `${ctx.sheet.subject.name} (${ctx.sheet.subject.code})`;
  }

  /** The class's template: one row per student, one column per subject (term totals). */
  async template(termId: string, armId: string) {
    const { term, arm, contexts } = await this.target(termId, armId);
    const students = new Map<string, { admissionNo: string; name: string }>();
    for (const c of contexts)
      for (const s of c.students) students.set(s.id, { admissionNo: s.admissionNo, name: s.name });
    const rows = [...students.values()].sort((a, b) => a.name.localeCompare(b.name));
    const file = await buildTemplate(
      'Results',
      [
        { header: 'Admission No*', width: 18 },
        { header: 'Student name', width: 28 },
        ...contexts.map((c) => ({
          header: PastResultsService.header(c),
          hint: 'Term total out of 100. Leave blank if the student doesn’t take it.',
        })),
      ],
      rows.map((r) => [r.admissionNo, r.name]),
    );
    const name = `${arm.label} ${term.name} results`.replace(/[^\w ]+/g, '').replace(/\s+/g, '-');
    return { file, fileName: `${name.toLowerCase()}.xlsx` };
  }

  /** Reads and checks an upload; nothing is saved. */
  async preview(termId: string, armId: string, fileName: string, text: string) {
    const t = await this.target(termId, armId);
    const rows = await this.read(t, fileName, text);
    return this.summary(t, rows);
  }

  private summary(t: Awaited<ReturnType<PastResultsService['target']>>, rows: PastUploadRow[]) {
    const ok = rows.filter((r) => !r.issues.length);
    return {
      term: `${t.term.session.name} ${t.term.name}`,
      className: t.arm.label,
      subjects: t.contexts.map((c) => ({ code: c.sheet.subject.code, name: c.sheet.subject.name })),
      rows,
      valid: ok.length,
      withIssues: rows.length - ok.length,
      scores: ok.reduce((n, r) => n + Object.keys(r.totals).length, 0),
    };
  }

  private async read(
    t: { term: TermInfo; arm: ArmInfo; contexts: SheetCtx[] },
    fileName: string,
    text: string,
  ): Promise<PastUploadRow[]> {
    const grid = parseCsv(await importText(fileName, text)).filter((r) => r.some((c) => c.trim()));
    const head = (grid[0] ?? []).map((h) => h.trim().toLowerCase());
    const at =
      head.indexOf(ADMISSION) >= 0 ? head.indexOf(ADMISSION) : head.indexOf('admission no');
    if (at < 0 || grid.length < 2)
      throw fail(
        'This file has no results rows. Download the class template, fill in the term totals and upload it.',
        'IMPORT_FORMAT',
      );
    // Columns are matched by the subject code in brackets, else by name or code.
    const columns = head.map((h) => {
      const code = /\(([^)]+)\)\s*$/.exec(h)?.[1]?.trim();
      return (
        t.contexts.find(
          (c) =>
            (code && c.sheet.subject.code.toLowerCase() === code) ||
            c.sheet.subject.name.toLowerCase() === h ||
            c.sheet.subject.code.toLowerCase() === h,
        ) ?? null
      );
    });
    const unknown = head.filter((h, i) => i !== at && h && h !== 'student name' && !columns[i]);
    if (unknown.length)
      throw fail(
        `${plural(unknown.length, 'column')} don’t match ${t.arm.label}’s subjects: ${unknown.join(', ')}. Use the class template.`,
        'IMPORT_FORMAT',
      );
    const onRoll = new Map<string, { id: string; name: string }>();
    for (const c of t.contexts)
      for (const s of c.students)
        onRoll.set(s.admissionNo.toLowerCase(), { id: s.id, name: s.name });
    const seen = new Set<string>();
    return grid.slice(1).map((cells, i) => {
      const admissionNo = (cells[at] ?? '').trim();
      const student = onRoll.get(admissionNo.toLowerCase());
      const issues: string[] = [];
      if (!admissionNo) issues.push('No admission number.');
      else if (!student) issues.push(`${admissionNo} isn’t in ${t.arm.label} this session.`);
      else if (seen.has(student.id)) issues.push(`${admissionNo} is listed twice.`);
      if (student) seen.add(student.id);
      const totals: Record<string, number> = {};
      columns.forEach((ctx, col) => {
        const raw = (cells[col] ?? '').trim();
        if (!ctx || !raw) return;
        const n = Number(raw);
        const subject = ctx.sheet.subject.name;
        if (!Number.isFinite(n) || n < 0 || n > 100)
          issues.push(`${subject}: “${raw}” isn’t a total between 0 and 100.`);
        else if (student && !ctx.students.some((s) => s.id === student.id))
          issues.push(`${subject}: ${student.name} doesn’t take it.`);
        else totals[ctx.sheet.subject.code] = Math.round(n * 100) / 100;
      });
      return { line: i + 2, admissionNo, name: student?.name ?? '', totals, issues };
    });
  }

  /**
   * Saves an upload (all rows or none: any row with an issue stops it). Each subject with totals
   * becomes published for the term, so cumulatives and promotion include it.
   */
  async commit(termId: string, armId: string, fileName: string, text: string) {
    const t = await this.target(termId, armId);
    const rows = await this.read(t, fileName, text);
    const bad = rows.filter((r) => r.issues.length);
    if (bad.length)
      throw new AppException(
        HttpStatus.UNPROCESSABLE_ENTITY,
        `Fix ${plural(bad.length, 'row')} first: line ${bad.map((r) => r.line).join(', ')}.`,
        'IMPORT_INVALID',
      );
    const ids = new Map(
      t.contexts.flatMap((c) => c.students.map((s) => [s.admissionNo.toLowerCase(), s.id])),
    );
    const ctx = RequestContext.get();
    const now = this.core.now();
    let scores = 0;
    let subjects = 0;
    await this.db.$transaction(async (tx) => {
      for (const c of t.contexts) {
        const code = c.sheet.subject.code;
        const values = rows.filter((r) => code in r.totals);
        if (!values.length) continue;
        // A sheet teachers already worked on in EduTrack isn't overwritten by an upload.
        const worked = await tx.resultSheetEvent.count({
          where: { sheetId: c.sheet.id, action: { notIn: ['UPLOADED'] } },
        });
        if (worked)
          throw fail(
            `${c.sheet.subject.name} for ${t.arm.label} was entered in EduTrack. Correct it there instead.`,
            'SHEET_ENTERED',
            HttpStatus.CONFLICT,
          );
        for (const r of values) {
          const total = r.totals[code]!;
          const grade = gradeOf(c.scheme.scale, total)?.grade ?? null;
          const studentId = ids.get(r.admissionNo.toLowerCase())!;
          await tx.resultEntry.upsert({
            where: { sheetId_studentId: { sheetId: c.sheet.id, studentId } },
            create: {
              schoolId: ResultsCoreService.schoolId(),
              sheetId: c.sheet.id,
              studentId,
              total,
              grade,
            },
            update: { total, grade },
          });
          scores++;
        }
        await tx.resultSheet.update({
          where: { id: c.sheet.id },
          data: { status: 'PUBLISHED', publishedAt: now, revision: { increment: 1 } },
        });
        await this.core.event(
          tx,
          c.sheet,
          'UPLOADED',
          'PUBLISHED',
          { userId: ctx!.userId!, staffId: null },
          `Past results uploaded from ${fileName}`,
        );
        subjects++;
      }
      await this.audit.record(
        {
          action: 'results.past_upload',
          area: 'Academic',
          entity: 'ResultSheet',
          entityId: null,
          summary: `Past results uploaded for ${t.arm.label}, ${t.term.session.name} ${t.term.name}`,
          detail: `${plural(subjects, 'subject')} · ${plural(scores, 'score')}`,
        },
        asTx(tx),
      );
    });
    return { ...this.summary(t, rows), saved: scores, subjectsSaved: subjects };
  }
}
