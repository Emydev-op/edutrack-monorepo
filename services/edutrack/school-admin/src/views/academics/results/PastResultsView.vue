<script setup lang="ts">
import { Button } from '@edutrack/ui/components/button';
import { Skeleton } from '@edutrack/ui/components/skeleton';
import { StatusBadge } from '@edutrack/ui/components/status-badge';
import { getApiErrorMessage, messageOf } from '@edutrack/web-core/http';
import { FileSpreadsheetIcon, UploadIcon } from '@lucide/vue';
import { computed, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { toast } from 'vue-sonner';

import DataTable, { type Column } from '@edutrack/app-kit/components/common/DataTable.vue';
import EmptyState from '@edutrack/app-kit/components/common/EmptyState.vue';
import InlineNotice from '@edutrack/app-kit/components/common/InlineNotice.vue';
import KeyValueCard from '@edutrack/app-kit/components/common/KeyValueCard.vue';
import PageHeader from '@edutrack/app-kit/components/common/PageHeader.vue';
import { useConfirm } from '@edutrack/app-kit/composables/useConfirm';
import { pluralize } from '@edutrack/app-kit/lib/format';

import {
  downloadPastResultsTemplate,
  previewPastResults,
  usePastResultsQuery,
  useSavePastResultsMutation,
} from '@/api/services/academics';
import { useCan } from '@/composables/useCan';
import { readImportFile } from '@/lib/import-file';
import { routesPath } from '@/router/routes-path';
import type { PastResultsClass, PastResultsPreview, PastResultsTerm } from '@/types';

/**
 * Past results (Academics › Results › Upload past results): a school that joined EduTrack partway
 * through a session uploads the terms it kept on paper, one class at a time: download the class
 * template, fill each subject's term total, upload it, check the preview, save. Saving is all or
 * nothing, so it waits until no row has an issue.
 */
const MAX_BYTES = 4 * 1048576;

const confirm = useConfirm();
const can = useCan();
const { data: overview, isPending, isError, refetch } = usePastResultsQuery();
const save = useSavePastResultsMutation();

const startedOn = computed(() =>
  overview.value?.startedOn
    ? new Date(`${overview.value.startedOn.slice(0, 10)}T00:00:00`).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : null,
);

const progressOf = (c: PastResultsClass) =>
  c.uploaded >= c.subjects
    ? { label: 'Uploaded', tone: 'success' as const }
    : c.uploaded
      ? { label: 'Part uploaded', tone: 'warning' as const }
      : { label: 'Not uploaded', tone: 'neutral' as const };
const termDone = (t: PastResultsTerm) => t.classes.filter((c) => c.uploaded >= c.subjects).length;

/* ---------------- The class being uploaded ---------------- */

const active = ref<{ term: PastResultsTerm; cls: PastResultsClass } | null>(null);
const file = ref<{ fileName: string; text: string } | null>(null);
const preview = ref<PastResultsPreview | null>(null);
const reading = ref(false);
const uploadError = ref('');
const fileInput = ref<HTMLInputElement | null>(null);

const isActive = (t: PastResultsTerm, c: PastResultsClass) =>
  active.value?.term.id === t.id && active.value.cls.armId === c.armId;

function open(term: PastResultsTerm, cls: PastResultsClass) {
  if (isActive(term, cls)) return close();
  active.value = { term, cls };
  close(false);
}
function close(all = true) {
  if (all) active.value = null;
  file.value = null;
  preview.value = null;
  uploadError.value = '';
}

async function downloadTemplate(term: PastResultsTerm, cls: PastResultsClass) {
  try {
    await downloadPastResultsTemplate(
      term.id,
      cls.armId,
      `${cls.className} ${term.name} results.xlsx`.toLowerCase().replace(/\s+/g, '-'),
    );
    toast.success('Template downloaded. Fill in each subject’s term total out of 100.');
  } catch (e) {
    toast.error(getApiErrorMessage(e, 'The template couldn’t be downloaded. Try again.'));
  }
}

async function onFile(event: Event) {
  const input = event.target as HTMLInputElement;
  const picked = input.files?.[0];
  input.value = '';
  if (!picked || !active.value) return;
  uploadError.value = '';
  if (!/\.(xlsx|csv)$/i.test(picked.name))
    return void (uploadError.value = `“${picked.name}” isn’t an .xlsx or .csv file.`);
  if (picked.size > MAX_BYTES)
    return void (uploadError.value = `“${picked.name}” is larger than 4 MB.`);
  reading.value = true;
  try {
    const f = { fileName: picked.name, text: await readImportFile(picked) };
    preview.value = await previewPastResults({
      termId: active.value.term.id,
      armId: active.value.cls.armId,
      ...f,
    });
    file.value = f;
  } catch (e) {
    preview.value = null;
    uploadError.value = getApiErrorMessage(
      e,
      'We couldn’t read that file. Check it uses the class template’s columns and try again.',
    );
  } finally {
    reading.value = false;
  }
}

const columns = computed<Column[]>(() => [
  { key: 'line', label: 'Line', width: '56px' },
  { key: 'admissionNo', label: 'Admission No', width: 'minmax(120px,1fr)' },
  { key: 'name', label: 'Student', width: 'minmax(160px,1.4fr)' },
  ...(preview.value?.subjects ?? []).map((s) => ({
    key: `s-${s.code}`,
    label: s.code,
    align: 'right' as const,
    width: '72px',
  })),
  { key: 'issues', label: 'Issues', width: 'minmax(220px,2fr)' },
]);

function saveUpload() {
  const a = active.value;
  const p = preview.value;
  const f = file.value;
  if (!a || !p || !f || p.withIssues) return;
  void confirm({
    title: `Save ${p.term} results for ${p.className}?`,
    details: [
      ['File', f.fileName],
      ['Students', String(p.rows.length)],
      ['Scores', `${p.scores} across ${pluralize(p.subjects.length, 'subject')}`],
      [
        'Then',
        'Each subject’s totals are published for the term, so cumulative averages and promotion include them. Uploading again replaces them.',
      ],
    ],
    confirmLabel: 'Save results',
    action: async () => {
      try {
        const r = await save.mutateAsync({ termId: a.term.id, armId: a.cls.armId, ...f });
        toast.success(
          messageOf(
            r,
            `${pluralize(r.saved, 'score')} saved across ${pluralize(r.subjectsSaved, 'subject')}.`,
          ),
        );
        close();
      } catch (e) {
        toast.error(getApiErrorMessage(e, 'The results didn’t save. Try again.'));
      }
    },
  });
}
</script>

<template>
  <PageHeader
    title="Upload past results"
    description="Joined EduTrack mid-session? Upload the terms you kept on paper — each subject’s term total out of 100 — so cumulative averages and promotion include them."
  >
    <template #actions>
      <Button as-child variant="outline"
        ><RouterLink :to="{ name: routesPath.academics.results.name }"
          >Back to Results</RouterLink
        ></Button
      >
    </template>
  </PageHeader>

  <Skeleton v-if="isPending" class="h-80" />
  <InlineNotice
    v-else-if="isError"
    tone="error"
    title="Past terms couldn’t load"
    description="Check your connection and try again."
  >
    <template #action>
      <Button size="sm" variant="outline" @click="refetch()">Try again</Button>
    </template>
  </InlineNotice>
  <EmptyState
    v-else-if="!overview?.terms.length"
    title="No past terms to upload"
    :description="`Uploads are only for terms that ended before your school started on EduTrack${startedOn ? ` (${startedOn})` : ''}. Results for later terms are entered by teachers and approved in Results.`"
  />
  <template v-else>
    <p v-if="startedOn" class="text-[13px] text-muted-foreground">
      Your school started on EduTrack on {{ startedOn }}. Terms before then are listed here.
    </p>

    <section
      v-for="t in overview.terms"
      :key="t.id"
      class="flex flex-col rounded-lg border bg-card"
      :aria-label="`${t.session} ${t.name}`"
    >
      <header
        class="flex flex-wrap items-center justify-between gap-2 border-b border-divider px-4.5 py-3.5"
      >
        <span class="flex flex-col">
          <h2 class="text-[15px] font-semibold">{{ t.name }} · {{ t.session }}</h2>
          <span class="text-xs text-muted-foreground"
            >{{ termDone(t) }} of
            {{ pluralize(t.classes.length, 'class', 'classes') }} uploaded</span
          >
        </span>
        <StatusBadge :label="t.status" :tone="t.status === 'Closed' ? 'neutral' : 'info'" />
      </header>

      <p v-if="!t.classes.length" class="px-4.5 py-4 text-[13px] text-muted-foreground">
        No classes with score-based results this term.
      </p>
      <div
        v-for="c in t.classes"
        :key="c.armId"
        class="flex flex-col gap-3 border-b border-divider px-4.5 py-3 last:border-b-0"
      >
        <div class="flex flex-wrap items-center gap-3">
          <span class="flex min-w-[160px] flex-1 flex-col">
            <span class="text-[13px] font-medium">{{ c.className }}</span>
            <span class="text-xs text-muted-foreground">{{ c.branch }}</span>
          </span>
          <span class="flex min-w-[150px] flex-col gap-1">
            <span class="text-xs text-muted-foreground tabular-nums"
              >{{ c.uploaded }}/{{ pluralize(c.subjects, 'subject') }}</span
            >
            <span class="h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <span
                class="block h-full rounded-full bg-primary"
                :style="{
                  width: `${c.subjects ? Math.min(100, (c.uploaded / c.subjects) * 100) : 0}%`,
                }"
              />
            </span>
          </span>
          <StatusBadge :label="progressOf(c).label" :tone="progressOf(c).tone" />
          <span v-if="can('results.publish')" class="flex gap-2">
            <Button variant="outline" size="sm" @click="downloadTemplate(t, c)"
              ><FileSpreadsheetIcon />Template</Button
            >
            <Button
              size="sm"
              :variant="isActive(t, c) ? 'secondary' : 'default'"
              :aria-expanded="isActive(t, c)"
              @click="open(t, c)"
              >{{ isActive(t, c) ? 'Close' : c.uploaded ? 'Upload again' : 'Upload' }}</Button
            >
          </span>
        </div>

        <div v-if="isActive(t, c)" class="flex flex-col gap-4 rounded-md border bg-muted/40 p-4">
          <template v-if="!preview">
            <button
              type="button"
              class="flex flex-col items-center gap-2 rounded-lg border-2 border-dashed bg-card px-6 py-8 text-center transition-colors hover:border-primary disabled:opacity-60"
              :disabled="reading"
              @click="fileInput?.click()"
            >
              <UploadIcon class="size-6 text-primary" aria-hidden="true" />
              <span class="font-semibold">{{
                reading ? 'Checking your file…' : `Choose the filled ${c.className} template`
              }}</span>
              <span class="text-xs text-muted-foreground"
                >.xlsx or .csv · up to 4 MB · Admission No, then one column per subject (term total
                out of 100; blank if the student doesn’t take it)</span
              >
            </button>
            <input
              :ref="(el) => (fileInput = el as HTMLInputElement | null)"
              type="file"
              accept=".xlsx,.csv"
              class="sr-only"
              :aria-label="`${c.className} ${t.name} results file`"
              @change="onFile"
            />
            <p v-if="uploadError" role="alert" class="text-xs text-destructive">
              {{ uploadError }}
            </p>
          </template>

          <template v-else>
            <KeyValueCard
              title="Check before saving"
              :rows="[
                { label: 'File', value: file?.fileName ?? '' },
                { label: 'Class', value: `${preview.className} · ${preview.term}` },
                { label: 'Students', value: String(preview.rows.length) },
                { label: 'Ready', value: String(preview.valid) },
                {
                  label: 'With issues',
                  value: String(preview.withIssues),
                  emphasis: preview.withIssues ? 'error' : undefined,
                },
                { label: 'Scores', value: String(preview.scores) },
              ]"
            />
            <InlineNotice
              v-if="preview.withIssues"
              tone="error"
              :title="`${pluralize(preview.withIssues, 'row has', 'rows have')} issues`"
              description="Nothing is saved until every row is right. Fix them in your file and upload it again."
            />
            <DataTable
              :columns="columns"
              :rows="preview.rows"
              :row-key="(r) => String(r.line)"
              empty-text="The file has no student rows."
            >
              <template #cell-name="{ row }">{{ row.name || '—' }}</template>
              <template v-for="s in preview.subjects" :key="s.code" #[`cell-s-${s.code}`]="{ row }">
                <span class="tabular-nums" :title="s.name">{{ row.totals[s.code] ?? '—' }}</span>
              </template>
              <template #cell-issues="{ row }">
                <span v-if="row.issues.length" class="flex flex-col gap-0.5">
                  <StatusBadge label="Fix" tone="error" />
                  <span class="text-xs text-error-strong">{{ row.issues.join('; ') }}</span>
                </span>
                <StatusBadge v-else label="Ready" tone="success" />
              </template>
            </DataTable>
            <div class="flex flex-wrap justify-between gap-2 border-t border-divider pt-4">
              <Button variant="ghost" @click="close(false)">Upload a different file</Button>
              <Button
                :disabled="!!preview.withIssues || !preview.scores || save.isPending.value"
                :title="preview.withIssues ? 'Fix the rows with issues first' : ''"
                @click="saveUpload"
                >Save {{ pluralize(preview.scores, 'score') }}</Button
              >
            </div>
          </template>
        </div>
      </div>
    </section>
  </template>
</template>
