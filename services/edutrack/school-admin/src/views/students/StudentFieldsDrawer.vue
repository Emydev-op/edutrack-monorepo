<script setup lang="ts">
import { Button } from '@edutrack/ui/components/button';
import { Spinner } from '@edutrack/ui/components/spinner';
import { getApiErrorFields, getApiErrorMessage, messageOf } from '@edutrack/web-core/http';
import { computed, reactive, ref, watch } from 'vue';
import { toast } from 'vue-sonner';

import InlineNotice from '@edutrack/app-kit/components/common/InlineNotice.vue';
import SideDrawer from '@edutrack/app-kit/components/overlays/SideDrawer.vue';

import { useStudentFieldValuesMutation } from '@/api/services/students';
import StudentFieldInput from '@/components/students/StudentFieldInput.vue';
import { fieldErrorsFrom, fieldProblems } from '@/lib/student-fields';
import type { StudentFieldValue } from '@/types';

/** Edits a student's values for the school's student fields (Settings › Students). */
const props = defineProps<{ studentId: string; name: string; fields: StudentFieldValue[] }>();
const open = defineModel<boolean>('open', { required: true });
const save = useStudentFieldValuesMutation(() => props.studentId);

const form = reactive<Record<string, string>>({});
const initial = ref('');
const showErrors = ref(false);
const serverErrors = ref<Record<string, string>>({});
const serverError = ref('');
watch(open, (o) => {
  if (!o) return;
  for (const k of Object.keys(form)) delete form[k];
  for (const f of props.fields) form[f.key] = f.value;
  initial.value = JSON.stringify(form);
  showErrors.value = false;
  serverErrors.value = {};
  serverError.value = '';
});
const dirty = computed(() => JSON.stringify(form) !== initial.value);

const problems = computed(() => fieldProblems(props.fields, form));
const errors = computed(() => ({
  ...(showErrors.value ? problems.value : {}),
  ...serverErrors.value,
}));

async function submit() {
  showErrors.value = true;
  serverErrors.value = {};
  serverError.value = '';
  if (Object.keys(problems.value).length) return;
  // Only what changed is sent; an empty value clears the field.
  const before = JSON.parse(initial.value) as Record<string, string>;
  const values = Object.fromEntries(
    props.fields
      .filter((f) => (form[f.key] ?? '').trim() !== (before[f.key] ?? '').trim())
      .map((f) => [f.key, (form[f.key] ?? '').trim()]),
  );
  if (!Object.keys(values).length) return void (open.value = false);
  try {
    const res = await save.mutateAsync(values);
    open.value = false;
    toast.success(messageOf(res, `Details saved for ${props.name}.`));
  } catch (e) {
    const fields = fieldErrorsFrom(getApiErrorFields(e), 'values');
    serverErrors.value = fields;
    serverError.value = Object.keys(fields).length
      ? 'Check the highlighted details.'
      : getApiErrorMessage(e, 'The details couldn’t be saved. Try again.');
  }
}
</script>

<template>
  <SideDrawer
    v-model:open="open"
    title="Edit more details"
    :description="`${name} · the extra things your school records about each student`"
    :dirty="dirty"
  >
    <form id="student-fields-form" class="flex flex-col gap-4" novalidate @submit.prevent="submit">
      <InlineNotice
        v-if="serverError"
        tone="error"
        title="Couldn’t save the details"
        :description="serverError"
        role="alert"
      />
      <StudentFieldInput
        v-for="f in fields"
        :id="`sf-${f.key}`"
        :key="f.key"
        v-model="form[f.key]"
        :field="f"
        :error="errors[f.key]"
      />
    </form>
    <template #footer>
      <Button variant="outline" @click="open = false">Cancel</Button>
      <Button type="submit" form="student-fields-form" :disabled="save.isPending.value"
        ><Spinner v-if="save.isPending.value" /> Save details</Button
      >
    </template>
  </SideDrawer>
</template>
