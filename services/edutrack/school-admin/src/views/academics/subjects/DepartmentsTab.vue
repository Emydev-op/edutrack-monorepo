<script setup lang="ts">
import { Button } from '@edutrack/ui/components/button';
import { Skeleton } from '@edutrack/ui/components/skeleton';
import { getApiErrorMessage } from '@edutrack/web-core/http';
import { PencilIcon, PlusIcon, Trash2Icon } from '@lucide/vue';
import { computed, nextTick, ref } from 'vue';
import { toast } from 'vue-sonner';

import InlineNotice from '@edutrack/app-kit/components/common/InlineNotice.vue';
import SectionCard from '@edutrack/app-kit/components/common/SectionCard.vue';
import { useConfirm } from '@edutrack/app-kit/composables/useConfirm';
import { pluralize } from '@edutrack/app-kit/lib/format';

import { useDeleteDepartmentMutation, useDepartmentsQuery } from '@/api/services/academics';
import { useCan } from '@/composables/useCan';
import type { CurriculumView, Department } from '@/types';

import DepartmentDialog from './DepartmentDialog.vue';

/**
 * Subjects › Departments: departments, their subjects and HOD. A department's result sheets and
 * lesson notes go to its HOD before the academic office. Optional (mostly secondary schools).
 */
defineProps<{ view: CurriculumView }>();
defineEmits<{ add: [] }>();
const { data, isPending } = useDepartmentsQuery();
const remove = useDeleteDepartmentMutation();
const confirm = useConfirm();
const can = useCan();
const open = ref(false);
const editing = ref<Department | null>(null);

/** Academic departments first (they own subjects), then staff-only ones. */
const departments = computed(() =>
  [...(data.value?.departments ?? [])].sort(
    (a, b) => Number(b.isAcademic) - Number(a.isAcademic) || a.name.localeCompare(b.name),
  ),
);
const unassigned = computed(() => data.value?.unassignedSubjects ?? []);

function edit(d: Department | null) {
  editing.value = d;
  open.value = true;
}
/** A new department has no teachers to choose from until it's saved: reopen it for the HOD. */
async function saved(d: Department, added: boolean) {
  if (!added || !d.subjects.length || !d.candidates.length) return;
  await nextTick();
  edit(d);
}

function ask(d: Department) {
  void confirm({
    title: `Remove ${d.name}?`,
    description: d.members
      ? `${pluralize(d.members, 'staff member')} still belong to ${d.name}. Move them to another department in Staff first.`
      : 'Sheets already with its HOD stay with them.',
    details: d.subjects.length
      ? [['Subjects left with no department', d.subjects.map((s) => s.name).join(', ')]]
      : [],
    confirmLabel: 'Remove department',
    tone: 'destructive',
    action: async () => {
      try {
        await remove.mutateAsync(d.id);
        toast.success(`${d.name} removed.`);
      } catch (e) {
        throw new Error(getApiErrorMessage(e, 'That didn’t work. Try again.'));
      }
    },
  });
}
</script>

<template>
  <Skeleton v-if="isPending" class="h-60" />
  <template v-else-if="data">
    <InlineNotice
      v-if="unassigned.length && departments.some((d) => d.isAcademic)"
      tone="neutral"
      title="Subjects in no department"
      :description="`${unassigned.map((s) => s.name).join(', ')}. Their result sheets go straight to the academic office.`"
    />
    <SectionCard
      title="Departments"
      description="Group subjects under a head of department (HOD): result sheets and lesson notes for those subjects go to the HOD before the academic office. Mostly for secondary schools; primary schools can skip this."
    >
      <p v-if="!departments.length" class="py-4 text-center text-sm text-muted-foreground">
        No departments. Every result sheet goes straight to the academic office, which suits most
        primary schools.
      </p>
      <div class="flex flex-col gap-3">
        <div
          v-for="d in departments"
          :key="d.id"
          class="flex flex-col gap-2.5 rounded-md border bg-card p-3.5"
        >
          <div class="flex items-start justify-between gap-2">
            <span class="flex flex-col">
              <span class="font-semibold"
                >{{ d.name
                }}<span v-if="!d.isAcademic" class="font-normal text-muted-foreground">
                  · staff only</span
                ></span
              >
              <span class="text-xs text-muted-foreground">
                HOD:
                <span :class="d.hod ? 'font-medium text-foreground' : ''">{{
                  d.hod?.name ??
                  (d.subjects.length ? 'Vacant (sheets go to the academic office)' : 'None')
                }}</span>
                · {{ pluralize(d.subjects.length, 'subject') }} ·
                {{ pluralize(d.members, 'staff member') }}
              </span>
            </span>
            <span v-if="can('academics.configure')" class="flex gap-1">
              <Button variant="ghost" size="sm" @click="edit(d)"><PencilIcon />Edit</Button>
              <Button variant="ghost" size="sm" class="text-destructive" @click="ask(d)"
                ><Trash2Icon />Remove</Button
              >
            </span>
          </div>
          <div v-if="d.subjects.length" class="flex flex-wrap gap-1.5">
            <span
              v-for="s in d.subjects"
              :key="s.code"
              class="h-6 rounded-sm border bg-muted px-2 text-xs leading-6"
              >{{ s.name }}<span v-if="s.section" class="text-faint"> · {{ s.section }}</span></span
            >
          </div>
        </div>
      </div>
      <div v-if="can('academics.configure')" class="mt-3 flex items-center gap-2">
        <Button variant="outline" size="sm" @click="edit(null)"><PlusIcon />Add department</Button>
      </div>
    </SectionCard>

    <DepartmentDialog v-model:open="open" :view="data" :department="editing" @saved="saved" />
  </template>
</template>
