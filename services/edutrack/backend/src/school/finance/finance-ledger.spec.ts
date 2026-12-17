import type { PlanRec } from './finance-data.js';
import { installmentsFor } from './finance-ledger.js';

const twoParts: PlanRec = {
  id: 'plan',
  name: 'Two installments',
  split: [60, 40],
  offsets: [0, 42],
  isDefault: true,
  status: 'Active',
};
const TERM_START = '2026-09-14';

describe('installmentsFor', () => {
  it('splits from the term start for an invoice issued before the term', () => {
    const rows = installmentsFor(
      { issuedOn: '2026-09-01', dueOn: '2026-09-14' },
      twoParts,
      TERM_START,
      200_000,
      0,
      '2026-09-20',
    );
    expect(rows.map((r) => [r.amount, r.due, r.status])).toEqual([
      [120_000, '2026-09-14', 'Overdue'],
      [80_000, '2026-10-26', 'Upcoming'],
    ]);
  });

  it('moves parts already past when the invoice is issued mid-term to the invoice’s due date', () => {
    // Issued 10 Dec: the issue gives the family until 24 Dec, the plan's dates have gone by.
    const rows = installmentsFor(
      { issuedOn: '2026-12-10', dueOn: '2026-12-24' },
      twoParts,
      TERM_START,
      200_000,
      0,
      '2026-12-10',
    );
    expect(rows.map((r) => [r.due, r.status])).toEqual([
      ['2026-12-24', 'Due soon'],
      ['2026-12-24', 'Due soon'],
    ]);
  });

  it('keeps the parts still ahead of a mid-term issue where the plan put them', () => {
    const rows = installmentsFor(
      { issuedOn: '2026-10-01', dueOn: '2026-10-15' },
      twoParts,
      TERM_START,
      200_000,
      0,
      '2026-10-01',
    );
    expect(rows.map((r) => r.due)).toEqual(['2026-10-15', '2026-10-26']);
  });

  it('leaves a draft (not issued yet) on the plan’s dates', () => {
    const rows = installmentsFor(
      { issuedOn: null, dueOn: '2026-12-24' },
      twoParts,
      TERM_START,
      200_000,
      0,
      '2026-12-10',
    );
    expect(rows.map((r) => r.due)).toEqual(['2026-09-14', '2026-10-26']);
  });
});
