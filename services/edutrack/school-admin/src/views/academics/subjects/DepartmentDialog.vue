<script setup lang="ts">
import { Button } from '@edutrack/ui/components/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@edutrack/ui/components/dialog';
import { Input } from '@edutrack/ui/components/input';
import { Spinner } from '@edutrack/ui/components/spinner';
import { getApiErrorFields, getApiErrorMessage, messageOf } from '@edutrack/web-core/http';
import { computed, reactive, ref, watch } from 'vue';
import { toast } from 'vue-sonner';

import InlineNotice from '@edutrack/app-kit/components/common/InlineNotice.vue';
import FieldShell from '@edutrack/app-kit/components/form/FieldShell.vue';

import { useSaveDepartmentMutation } from '@/api/services/academics';
import type { Department, DepartmentSubject, DepartmentsView } from '@/types';

/**
 * Add a department, or edit one: its name, the subjects in it (a subject in another department
 * moves here) and the HOD, chosen from the department's teachers. Departments are optional.
 */
const props = defineProps<{
  view: DepartmentsView;
  /** The department being edited; add mode without it. */
  department?: Department | null;
}>();
const open = defineModel<boolean>('open', { required: true });
const emit = defineEmits<{ saved: [department: Department, added: boolean] }>();

const save = useSaveDepartmentMutation();

const initial = () => ({
  name: props.department?.name ?? '',
  subjectCodes: props.department?.subjects.map((s) => s.code) ?? [],
  hodStaffId: props.department?.hod?.staffId ?? '',
});
const form = reactive(initial());
const fields = ref<Record<string, string>>({});
const serverError = ref('');
const showErrors = ref(false);

watch(
  open,
  (o) => {
    if (!o) return;
    Object.assign(form, initial());
    fields.value = {};
    serverError.value = '';
    showErrors.value = false;
  },
  { immediate: true },
);

/** Every subject, with the department it's in now (other than this one). */
const subjects = computed(() => {
  const rows: (DepartmentSubject & { in: string | null })[] = [];
  for (const d of props.view.departments)
    for (const s of d.subjects)
      rows.push({ ...s, in: d.id === props.department?.id ? null : d.name });
  for (const s of props.view.unassignedSubjects) rows.push({ ...s, in: null });
  return rows.sort((a, b) => a.name.localeCompare(b.name));
});
const movingIn = computed(() =>
  subjects.value.filter((s) => s.in && form.subjectCodes.includes(s.code)),
);
/**
 * Who can head it: the saved department's candidates (its staff and teachers), plus teachers of
 * the subjects picked in this dialog, so a new department gets its HOD in one step.
 */
const candidates = computed(() => {
  const byId = new Map<string, { staffId: string; name: string }>();
  for (const c of props.department?.candidates ?? []) byId.set(c.staffId, c);
  for (const s of subjects.value)
    if (form.subjectCodes.includes(s.code))
      for (const t of props.view.subjectTeachers?.[s.id] ?? []) byId.set(t.staffId, t);
  return [...byId.values()].sort((a, b) => a.name.localeCompare(b.name));
});
// An HOD who no longer teaches any picked subject (nor belongs to it) is cleared.
watch(candidates, (list) => {
  if (form.hodStaffId && !list.some((c) => c.staffId === form.hodStaffId)) form.hodStaffId = '';
});

const clearField = (k: string) => {
  if (fields.value[k])
    fields.value = Object.fromEntries(Object.entries(fields.value).filter(([f]) => f !== k));
};
function toggle(code: string) {
  form.subjectCodes = form.subjectCodes.includes(code)
    ? form.subjectCodes.filter((c) => c !== code)
    : [...form.subjectCodes, code];
  clearField('subjectCodes');
}

const errors = computed(() => {
  const e: Record<string, string> = { ...fields.value };
  if (!form.name.trim()) e.name ??= 'Name the department, e.g. Science.';
  return e;
});
const err = (k: string) => (showErrors.value || fields.value[k] ? errors.value[k] : undefined);

async function submit() {
  showErrors.value = true;
  serverError.value = '';
  if (Object.keys(errors.value).length) return;
  try {
    const result = await save.mutateAsync({
      id: props.department?.id,
      name: form.name.trim(),
      subjectCodes: form.subjectCodes,
      hodStaffId: form.hodStaffId || null,
    });
    toast.success(
      messageOf(result, props.department ? `${result.name} saved.` : `${result.name} added.`),
    );
    open.value = false;
    emit('saved', result, !props.department);
  } catch (e) {
    const fe = getApiErrorFields(e);
    if (Object.keys(fe).length) return void (fields.value = fe);
    serverError.value = getApiErrorMessage(e, 'The department didn’t save. Try again.');
  }
}
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent class="flex max-h-[90vh] flex-col gap-4 sm:max-w-[560px]">
      <div class="flex flex-col gap-1">
        <DialogTitle class="text-[17px] font-semibold">{{
          department ? `Edit ${department.name}` : 'Add a department'
        }}</DialogTitle>
        <DialogDescription class="text-xs text-muted-foreground">
          Result sheets and lesson notes for its subjects go to its HOD before the academic office.
          Primary schools usually don’t need departments: skip this if yours has none.
        </DialogDescription>
      </div>

      <form class="flex min-h-0 flex-col gap-4 overflow-y-auto" novalidate @submit.prevent="submit">
        <InlineNotice
          v-if="serverError"
          tone="error"
          title="Not saved"
          :description="serverError"
          role="alert"
        />

        <FieldShell id="dept-name" label="Name" required :error="err('name')">
          <Input
            id="dept-name"
            v-model="form.name"
            maxlength="80"
            placeholder="e.g. Science"
            :aria-invalid="!!err('name')"
            @update:model-value="clearField('name')"
          />
        </FieldShell>

        <FieldShell
          id="dept-subjects"
          label="Subjects"
          :error="err('subjectCodes')"
          :hint="
            movingIn.length
              ? `Moves here from another department: ${movingIn.map((s) => `${s.name} (${s.in})`).join(', ')}.`
              : 'A subject belongs to one department.'
          "
        >
          <div
            id="dept-subjects"
            class="flex flex-wrap gap-1.5"
            role="group"
            aria-label="Subjects in this department"
          >
            <button
              v-for="s in subjects"
              :key="s.code"
              type="button"
              :aria-pressed="form.subjectCodes.includes(s.code)"
              :title="s.in ? `In ${s.in}` : undefined"
              class="h-7 rounded-sm border px-2.5 text-xs transition-colors"
              :class="
                form.subjectCodes.includes(s.code)
                  ? 'border-primary bg-brand-subtle font-medium text-brand-strong'
                  : 'bg-card hover:bg-muted'
              "
              @click="toggle(s.code)"
            >
              {{ s.name }}<span v-if="s.section" class="text-faint"> · {{ s.section }}</span>
            </button>
            <span v-if="!subjects.length" class="text-xs text-faint">Add subjects first.</span>
          </div>
        </FieldShell>

        <FieldShell
          id="dept-hod"
          label="Head of department"
          :error="err('hodStaffId')"
          :hint="
            candidates.length
              ? 'Teachers of its subjects this session and its staff. A new HOD reviews sheets submitted from now on.'
              : 'Pick its subjects first: the HOD is chosen from their teachers.'
          "
        >
          <select
            id="dept-hod"
            v-model="form.hodStaffId"
            class="h-9 rounded-md border bg-card px-2.5 text-sm"
            :disabled="!candidates.length"
            :aria-invalid="!!err('hodStaffId')"
            @change="clearField('hodStaffId')"
          >
            <option value="">No HOD (sheets go to the academic office)</option>
            <option v-for="c in candidates" :key="c.staffId" :value="c.staffId">
              {{ c.name }}
            </option>
          </select>
        </FieldShell>

        <div class="flex justify-end gap-2">
          <Button type="button" variant="outline" @click="open = false">Cancel</Button>
          <Button type="submit" :disabled="save.isPending.value"
            ><Spinner v-if="save.isPending.value" />{{
              department ? 'Save department' : 'Add department'
            }}</Button
          >
        </div>
      </form>
    </DialogContent>
  </Dialog>
</template>
