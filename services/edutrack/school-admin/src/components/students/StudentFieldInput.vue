<script setup lang="ts">
import { Input } from '@edutrack/ui/components/input';

import FieldShell from '@edutrack/app-kit/components/form/FieldShell.vue';

import type { StudentFieldKind } from '@/types';

/**
 * One of the school's student fields (Settings › Students), in the admission form and the
 * profile: text, a number, a date or a list of choices.
 */
const props = defineProps<{
  id: string;
  field: { label: string; kind: StudentFieldKind; options: string[]; required: boolean };
  error?: string;
}>();
const value = defineModel<string>({ default: '' });

const PLACEHOLDER: Record<StudentFieldKind, string> = {
  TEXT: 'Type here',
  NUMBER: 'e.g. 3',
  DATE: '',
  CHOICE: '',
};
</script>

<template>
  <FieldShell :id="id" :label="field.label" :required="field.required" :error="error">
    <select
      v-if="field.kind === 'CHOICE'"
      :id="id"
      v-model="value"
      class="h-9 rounded-md border bg-card px-2.5 text-sm"
      :aria-invalid="!!error"
    >
      <option value="">Choose…</option>
      <option v-for="o in field.options" :key="o" :value="o">{{ o }}</option>
    </select>
    <Input
      v-else
      :id="id"
      v-model="value"
      :type="field.kind === 'DATE' ? 'date' : 'text'"
      :inputmode="field.kind === 'NUMBER' ? 'decimal' : undefined"
      :placeholder="PLACEHOLDER[props.field.kind]"
      :aria-invalid="!!error"
    />
  </FieldShell>
</template>
