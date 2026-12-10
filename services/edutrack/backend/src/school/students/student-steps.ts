import { Injectable } from '@nestjs/common';
import { SetupStateService } from '../shared/setup-state.service.js';
import type { SetupStepSource } from '../setup/setup-step-source.js';
import { StudentFieldsService } from './student-fields.service.js';
import { StudentsService } from './students.service.js';

const COUNT = new Intl.NumberFormat('en-NG');

/**
 * The Setup Center's Students step, from the school's enrollments, in the mock's wording
 * ("1,248 enrolled for 2026/2027"; `school-admin/src/api/mock/db.ts`).
 */
@Injectable()
export class StudentSetupSteps {
  constructor(
    private readonly students: StudentsService,
    private readonly setupState: SetupStateService,
    private readonly fields: StudentFieldsService,
  ) {}

  readonly all: SetupStepSource[] = [
    {
      // Optional: saving the list (even an empty one) completes it.
      id: 'student-fields',
      state: async () => {
        const [{ count, labels }, done] = await Promise.all([
          this.fields.stepState(),
          this.setupState.isConfirmed('student-fields'),
        ]);
        return {
          done,
          description: count
            ? `${COUNT.format(count)} captured: ${labels.slice(0, 3).join(', ')}${count > 3 ? '…' : ''}`
            : 'Choose or create extra things to record about each student',
          to: { name: 'settings', query: { tab: 'students' } },
        };
      },
    },
    {
      id: 'students',
      state: async () => {
        const [{ session, enrolled, onRoll }, done] = await Promise.all([
          this.students.enrolledThisSession(),
          this.setupState.isConfirmed('students'),
        ]);
        return {
          done,
          description:
            session && enrolled
              ? `${COUNT.format(enrolled)} enrolled for ${session}`
              : onRoll
                ? `${COUNT.format(onRoll)} on the roll · none enrolled${session ? ` for ${session}` : ''} yet`
                : 'Admit students or import them from a spreadsheet',
          to: { name: 'students' },
          blockers: onRoll ? [] : ['Admit or import at least one student first.'],
        };
      },
    },
  ];
}
