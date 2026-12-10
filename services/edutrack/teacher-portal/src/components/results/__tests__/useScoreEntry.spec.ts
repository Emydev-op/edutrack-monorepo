import { describe, expect, it, vi } from 'vitest';
import { effectScope, nextTick, ref } from 'vue';

import type { ResultSheet } from '@/types';

import { useScoreEntry } from '../useScoreEntry';

const row = (studentId: string, name: string, scores: (number | null)[]) => ({
  studentId,
  name,
  admissionNo: `ADM-${studentId}`,
  scores,
  total: null,
  grade: null,
  remark: '',
  flag: '',
  teacherRemark: '',
});

const sheet = (over: Partial<ResultSheet> = {}): ResultSheet =>
  ({
    id: 'sheet-1',
    editable: true,
    status: 'Draft',
    savedAt: null,
    components: [
      { key: 'CA1', name: 'CA 1', max: 20, weight: 20 },
      { key: 'EXAM', name: 'Examination', max: 100, weight: 80 },
    ],
    scale: [{ grade: 'A', min: 0, max: 100, remark: 'Pass', pass: true }],
    passMark: 40,
    rows: [row('a', 'Ada', [null, null]), row('b', 'Bola', [null, null])],
    revision: 1,
    ...over,
  }) as unknown as ResultSheet;

function setup(initial: ResultSheet) {
  const current = ref<ResultSheet | undefined>(initial);
  const scope = effectScope();
  const entry = scope.run(() =>
    useScoreEntry(
      current,
      vi.fn(async () => current.value!),
    ),
  )!;
  return { current, entry, stop: () => scope.stop() };
}

describe('useScoreEntry', () => {
  it('keeps what was typed when the same sheet comes back refreshed after an autosave', async () => {
    const { current, entry, stop } = setup(sheet());
    entry.setCell(0, 0, '18');
    entry.setCell(1, 0, '12'); // typed after the save below went out

    // The save's response replaces the cached sheet: same id and editable, new object.
    current.value = sheet({
      savedAt: '2026-12-10T15:00',
      revision: 2,
      rows: [row('a', 'Ada', [18, null]), row('b', 'Bola', [null, null])],
    });
    await nextTick();

    expect(entry.rows.value.map((r) => r.raw[0])).toEqual(['18', '12']);
    stop();
  });

  it('starts again when another sheet opens or the sheet stops being editable', async () => {
    const { current, entry, stop } = setup(sheet());
    entry.setCell(0, 0, '18');

    current.value = sheet({ id: 'sheet-2', rows: [row('c', 'Chika', [5, 50])] });
    await nextTick();
    expect(entry.rows.value.map((r) => [r.name, ...r.raw])).toEqual([['Chika', '5', '50']]);

    entry.setCell(0, 0, '7');
    current.value = sheet({ id: 'sheet-2', editable: false, rows: [row('c', 'Chika', [5, 50])] });
    await nextTick();
    expect(entry.rows.value[0]!.raw).toEqual(['5', '50']);
    stop();
  });
});
