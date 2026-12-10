<script setup lang="ts">
import { Button } from '@edutrack/ui/components/button';
import { Checkbox } from '@edutrack/ui/components/checkbox';
import { Input } from '@edutrack/ui/components/input';
import { Skeleton } from '@edutrack/ui/components/skeleton';
import { Spinner } from '@edutrack/ui/components/spinner';
import { StatusBadge } from '@edutrack/ui/components/status-badge';
import { Switch } from '@edutrack/ui/components/switch';
import { getApiErrorFields, getApiErrorMessage, messageOf } from '@edutrack/web-core/http';
import { ArrowDownIcon, ArrowUpIcon, PlusIcon, Trash2Icon } from '@lucide/vue';
import { computed, ref, watch } from 'vue';
import { toast } from 'vue-sonner';

import InlineNotice from '@edutrack/app-kit/components/common/InlineNotice.vue';
import SectionCard from '@edutrack/app-kit/components/common/SectionCard.vue';
import FieldShell from '@edutrack/app-kit/components/form/FieldShell.vue';

import { useSaveStudentFieldsMutation, useStudentFieldsQuery } from '@/api/services/settings';
import { useCan } from '@/composables/useCan';
import type {
  StudentField,
  StudentFieldCatalogEntry,
  StudentFieldInput,
  StudentFieldKind,
} from '@/types';

import { useSettingsDirtyGuard } from '../settings-shared';

const { data, isPending, isError, refetch } = useStudentFieldsQuery();
const save = useSaveStudentFieldsMutation();
const can = useCan();
const canEdit = computed(() => can('settings.profile'));

const MAX_FIELDS = 20;
const KINDS: { value: StudentFieldKind; label: string }[] = [
  { value: 'TEXT', label: 'Text' },
  { value: 'NUMBER', label: 'Number' },
  { value: 'DATE', label: 'Date' },
  { value: 'CHOICE', label: 'List of choices' },
];
const kindLabel = (k: StudentFieldKind) => KINDS.find((x) => x.value === k)?.label ?? k;

/** A field in the list being edited. `uid` keeps rows stable while they move. */
interface Row {
  uid: number;
  /** Ready-made: the catalog key. Own field: its key once saved, empty for a new one. */
  key: string;
  label: string;
  kind: StudentFieldKind;
  /** Choices as typed: separated by commas or new lines. */
  choices: string;
  required: boolean;
  builtIn: boolean;
}

let nextUid = 1;
const rows = ref<Row[]>([]);
const toRow = (f: StudentField): Row => ({
  uid: nextUid++,
  key: f.key,
  label: f.label,
  kind: f.kind,
  choices: f.builtIn ? '' : f.options.join(', '),
  required: f.required,
  builtIn: f.builtIn,
});
const choicesOf = (text: string) => [
  ...new Set(
    text
      .split(/[,\n]/)
      .map((o) => o.trim().replace(/\s+/g, ' '))
      .filter(Boolean),
  ),
];

/** What the API is sent: the whole list, in order. */
const toInput = (r: Row): StudentFieldInput =>
  r.builtIn
    ? { key: r.key, label: r.label, kind: r.kind, required: r.required, builtIn: true }
    : {
        ...(r.key && { key: r.key }),
        label: r.label.trim().replace(/\s+/g, ' '),
        kind: r.kind,
        options: r.kind === 'CHOICE' ? choicesOf(r.choices) : [],
        required: r.required,
        builtIn: false,
      };
const payload = computed(() => rows.value.map(toInput));

const saved = ref('');
watch(
  () => data.value?.fields,
  (fields) => {
    if (!fields) return;
    const next = JSON.stringify(fields.map(toRow).map(toInput));
    // Keep the user's edits when a refresh arrives mid-edit.
    if (saved.value && JSON.stringify(payload.value) !== saved.value) {
      saved.value = next;
      return;
    }
    rows.value = fields.map(toRow);
    saved.value = next;
  },
  { immediate: true },
);
const dirty = computed(() => !!saved.value && JSON.stringify(payload.value) !== saved.value);
useSettingsDirtyGuard(dirty);

const catalogOf = (key: string) => data.value?.catalog.find((c) => c.key === key);
const isChosen = (key: string) => rows.value.some((r) => r.builtIn && r.key === key);

function toggleReadyMade(c: StudentFieldCatalogEntry, on: boolean) {
  clearServerErrors();
  if (!on) rows.value = rows.value.filter((r) => !(r.builtIn && r.key === c.key));
  else if (!isChosen(c.key))
    rows.value.push({
      uid: nextUid++,
      key: c.key,
      label: c.label,
      kind: c.kind,
      choices: '',
      required: false,
      builtIn: true,
    });
}

function addOwn() {
  clearServerErrors();
  rows.value.push({
    uid: nextUid++,
    key: '',
    label: '',
    kind: 'TEXT',
    choices: '',
    required: false,
    builtIn: false,
  });
}

function move(i: number, by: -1 | 1) {
  const list = rows.value;
  const [row] = list.splice(i, 1);
  list.splice(i + by, 0, row!);
  clearServerErrors();
}

function remove(i: number) {
  rows.value.splice(i, 1);
  clearServerErrors();
}

/* ---------- Checks: the server repeats them; these catch the obvious ones before saving ---------- */

const showErrors = ref(false);
const serverErrors = ref<Record<string, string>>({});
const serverError = ref('');
function clearServerErrors() {
  serverErrors.value = {};
  serverError.value = '';
}

/** Problems keyed like the API's: `fields.<i>.label`, `fields.<i>.options` or `fields`. */
const problems = computed(() => {
  const e: Record<string, string> = {};
  rows.value.forEach((r, i) => {
    if (r.builtIn) return;
    const label = r.label.trim();
    if (!label) e[`fields.${i}.label`] = 'Give the field a name.';
    if (r.kind === 'CHOICE' && choicesOf(r.choices).length < 2)
      e[`fields.${i}.options`] = `Give “${label || 'this field'}” at least two choices.`;
  });
  const labels = rows.value.map((r) => r.label.trim().toLowerCase()).filter(Boolean);
  if (labels.some((l, i) => labels.indexOf(l) !== i)) e.fields = 'Two fields have the same name.';
  if (rows.value.length > MAX_FIELDS)
    e.fields = `A school can capture up to ${MAX_FIELDS} extra fields.`;
  return e;
});
const errors = computed(() => ({
  ...(showErrors.value ? problems.value : {}),
  ...serverErrors.value,
}));
const rowError = (i: number, part: 'label' | 'options' | 'key') =>
  errors.value[`fields.${i}.${part}`];

async function submit() {
  showErrors.value = true;
  clearServerErrors();
  if (Object.keys(problems.value).length) return;
  try {
    const res = await save.mutateAsync(payload.value);
    rows.value = res.fields.map(toRow);
    saved.value = JSON.stringify(payload.value);
    showErrors.value = false;
    toast.success(
      messageOf(
        res,
        res.fields.length
          ? `${res.fields.length} student field${res.fields.length === 1 ? '' : 's'} saved.`
          : 'Saved. No extra student fields are captured.',
      ),
    );
  } catch (e) {
    const fields = getApiErrorFields(e);
    serverErrors.value = fields;
    serverError.value = getApiErrorMessage(e, 'The student fields weren’t saved. Try again.');
  }
}

function discard() {
  if (data.value) rows.value = data.value.fields.map(toRow);
  showErrors.value = false;
  clearServerErrors();
}

const ownCount = computed(() => rows.value.filter((r) => !r.builtIn).length);
</script>

<template>
  <div v-if="isPending" class="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
    <Skeleton class="h-72 w-full" /><Skeleton class="h-72 w-full" />
  </div>
  <InlineNotice
    v-else-if="isError || !data"
    tone="error"
    title="Student fields couldn’t load"
    description="Check your connection and try again."
  >
    <template #action
      ><Button variant="outline" size="sm" @click="refetch()">Retry</Button></template
    >
  </InlineNotice>
  <form v-else class="flex flex-col gap-4" novalidate @submit.prevent="submit">
    <InlineNotice
      v-if="!canEdit"
      tone="neutral"
      title="View only"
      description="Ask someone who can edit the school profile to change the student fields."
    />
    <fieldset
      :disabled="!canEdit"
      class="grid items-start gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] [&>*]:min-w-0"
    >
      <SectionCard
        flush
        title="Ready-made fields"
        description="Tick the ones your school records. They’re added to the end of your list."
      >
        <ul>
          <li
            v-for="c in data.catalog"
            :key="c.key"
            class="border-b border-divider px-4 py-3 last:border-b-0"
          >
            <label class="flex items-start gap-3 text-[13px]">
              <Checkbox
                class="mt-0.5"
                :model-value="isChosen(c.key)"
                :aria-label="`Record ${c.label}`"
                @update:model-value="toggleReadyMade(c, $event === true)"
              />
              <span class="flex min-w-0 flex-1 flex-col gap-0.5">
                <span class="flex flex-wrap items-center gap-2 font-medium">
                  {{ c.label }}
                  <StatusBadge
                    v-if="c.subjectChoice"
                    label="Sets subjects"
                    tone="brand"
                    :dot="false"
                  />
                  <StatusBadge v-if="c.sensitive" label="Health" tone="warning" :dot="false" />
                </span>
                <span class="text-xs text-muted-foreground">{{ c.hint }}</span>
                <span v-if="c.subjectChoice" class="text-xs text-muted-foreground">
                  Asked in the admission form’s Subjects step and set as the student’s subjects, not
                  stored as a separate detail.
                </span>
                <span v-if="c.note" class="text-xs text-warning-strong">{{ c.note }}</span>
              </span>
            </label>
          </li>
        </ul>
      </SectionCard>

      <SectionCard
        flush
        title="Your student fields"
        :description="`${rows.length} of ${MAX_FIELDS} · in this order in the admission form, the profile and the import template.`"
      >
        <p v-if="!rows.length" class="px-4 py-6 text-center text-[13px] text-muted-foreground">
          No extra fields yet. Tick a ready-made field or add your own.
        </p>
        <ol v-else>
          <li
            v-for="(r, i) in rows"
            :key="r.uid"
            class="flex flex-col gap-3 border-b border-divider px-4 py-3 last:border-b-0"
          >
            <div class="flex items-start gap-2">
              <span class="mt-2 w-5 shrink-0 text-xs text-muted-foreground">{{ i + 1 }}</span>
              <div class="flex min-w-0 flex-1 flex-col gap-3">
                <div v-if="r.builtIn" class="flex flex-col gap-0.5 pt-1.5 text-[13px]">
                  <span class="flex flex-wrap items-center gap-2 font-medium">
                    {{ r.label }}
                    <StatusBadge label="Ready-made" tone="neutral" :dot="false" />
                  </span>
                  <span class="text-xs text-muted-foreground">
                    {{
                      catalogOf(r.key)?.subjectChoice
                        ? 'Sets the student’s subjects'
                        : kindLabel(r.kind)
                    }}{{
                      catalogOf(r.key)?.options.length
                        ? ` · ${catalogOf(r.key)!.options.join(', ')}`
                        : ''
                    }}
                  </span>
                </div>
                <div v-else class="grid gap-3 sm:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
                  <FieldShell
                    :id="`sf-label-${r.uid}`"
                    label="Name"
                    required
                    :error="rowError(i, 'label') ?? rowError(i, 'key')"
                  >
                    <Input
                      :id="`sf-label-${r.uid}`"
                      v-model="r.label"
                      maxlength="60"
                      placeholder="e.g. House colour"
                      :aria-invalid="!!rowError(i, 'label')"
                    />
                  </FieldShell>
                  <FieldShell :id="`sf-kind-${r.uid}`" label="Kind">
                    <select
                      :id="`sf-kind-${r.uid}`"
                      v-model="r.kind"
                      class="h-9 rounded-md border bg-card px-2.5 text-sm"
                    >
                      <option v-for="k in KINDS" :key="k.value" :value="k.value">
                        {{ k.label }}
                      </option>
                    </select>
                  </FieldShell>
                  <FieldShell
                    v-if="r.kind === 'CHOICE'"
                    :id="`sf-choices-${r.uid}`"
                    label="Choices"
                    required
                    hint="Separate them with commas."
                    :error="rowError(i, 'options')"
                    class="sm:col-span-2"
                  >
                    <Input
                      :id="`sf-choices-${r.uid}`"
                      v-model="r.choices"
                      placeholder="e.g. Red, Blue, Green, Yellow"
                      :aria-invalid="!!rowError(i, 'options')"
                    />
                    <ul v-if="choicesOf(r.choices).length" class="flex flex-wrap gap-1.5">
                      <li
                        v-for="o in choicesOf(r.choices)"
                        :key="o"
                        class="rounded-md border bg-muted px-2 py-0.5 text-xs font-normal"
                      >
                        {{ o }}
                      </li>
                    </ul>
                  </FieldShell>
                </div>
                <label class="flex items-center gap-2 text-[13px]">
                  <Switch
                    v-model="r.required"
                    :aria-label="`${r.label || 'This field'} is required`"
                  />
                  Required at admission and in every import row
                </label>
              </div>
              <div class="flex shrink-0 gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  :aria-label="`Move ${r.label || 'field'} up`"
                  :disabled="i === 0"
                  @click="move(i, -1)"
                  ><ArrowUpIcon class="size-4"
                /></Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  :aria-label="`Move ${r.label || 'field'} down`"
                  :disabled="i === rows.length - 1"
                  @click="move(i, 1)"
                  ><ArrowDownIcon class="size-4"
                /></Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  :aria-label="`Remove ${r.label || 'field'}`"
                  @click="remove(i)"
                  ><Trash2Icon class="size-4"
                /></Button>
              </div>
            </div>
          </li>
        </ol>
        <div v-if="canEdit" class="border-t border-divider px-4 py-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            :disabled="rows.length >= MAX_FIELDS"
            @click="addOwn"
            ><PlusIcon class="size-4" /> Add your own field</Button
          >
          <span v-if="ownCount" class="ml-2 text-xs text-muted-foreground"
            >{{ ownCount }} of your own</span
          >
        </div>
      </SectionCard>
    </fieldset>

    <InlineNotice
      v-if="errors.fields || serverError"
      tone="error"
      title="Not saved"
      :description="errors.fields ?? serverError"
      role="alert"
    />
    <InlineNotice
      v-else-if="showErrors && Object.keys(problems).length"
      tone="error"
      title="Not saved"
      description="Check the highlighted fields."
      role="alert"
    />
    <p class="text-xs text-muted-foreground">
      Removing a field takes it off the forms and profiles. Values already recorded are kept: add
      the field back with the same name and they show again.
    </p>
    <div v-if="canEdit" class="flex flex-wrap gap-2">
      <Button type="submit" :disabled="!dirty || save.isPending.value">
        <Spinner v-if="save.isPending.value" /> Save student fields
      </Button>
      <Button v-if="dirty" type="button" variant="outline" @click="discard">Discard changes</Button>
    </div>
  </form>
</template>
