<script setup lang="ts">
import AddMenu from '@/components/common/AddMenu.vue';
import ImportStudentsView from './ImportStudentsView.vue';
import { Button } from '@edutrack/ui/components/button';
import { StatusBadge } from '@edutrack/ui/components/status-badge';
import { ArrowRightLeftIcon, BedDoubleIcon, EyeIcon, MessageSquareIcon } from '@lucide/vue';
import SetupStepBar from '@/components/academics/SetupStepBar.vue';
import { useCan } from '@/composables/useCan';
import { refDebounced } from '@vueuse/core';
import { computed, ref, watch } from 'vue';
import { getApiErrorMessage, messageOf } from '@edutrack/web-core/http';
import { useRouter } from 'vue-router';
import { toast } from 'vue-sonner';

import CellLink from '@edutrack/app-kit/components/common/CellLink.vue';
import DataTable, { type Column } from '@edutrack/app-kit/components/common/DataTable.vue';
import FilterMenu from '@edutrack/app-kit/components/common/FilterMenu.vue';
import PageHeader from '@edutrack/app-kit/components/common/PageHeader.vue';
import type { RowAction } from '@edutrack/app-kit/components/common/RowActions.vue';
import SearchInput from '@edutrack/app-kit/components/common/SearchInput.vue';
import { useConfirm } from '@edutrack/app-kit/composables/useConfirm';
import { useRouteQuery } from '@edutrack/app-kit/composables/useRouteQuery';
import { useSelection } from '@edutrack/app-kit/composables/useSelection';
import { downloadCsv } from '@edutrack/app-kit/lib/csv';
import { formatNaira } from '@edutrack/app-kit/lib/format';

import { useBoardingSettingsQuery, useMarkBoardingMutation } from '@/api/services/boarding';
import {
  useAdmissionOptionsQuery,
  useAssignArmMutation,
  useStudentsQuery,
} from '@/api/services/students';
import { useCreateStudentLoginsMutation } from '@/api/services/portal-accounts';
import { routesPath } from '@/router/routes-path';
import { useAuthStore } from '@/stores/auth';
import { useLoginSlipsStore } from '@/stores/login-slips';
import { useContextStore } from '@/stores/context';
import type { StudentRow } from '@/types';

import { tone } from './student-tones';

const router = useRouter();
const confirm = useConfirm();
const auth = useAuthStore();
const context = useContextStore();
const assignArm = useAssignArmMutation();
const createLogins = useCreateStudentLoginsMutation();
const slips = useLoginSlipsStore();
const { data: options } = useAdmissionOptionsQuery();
const { data: boardingSettings } = useBoardingSettingsQuery();
const boardingOn = computed(() => !!boardingSettings.value?.enabled);
const markBoarding = useMarkBoardingMutation();

const page = useRouteQuery<string>('page', '1');
const pageSize = useRouteQuery<string>('pageSize', '10');
const search = ref('');
const debounced = refDebounced(search, 300);
const status = ref('');
const className = ref('');
const gender = ref('');
const boarding = ref('');
watch([debounced, status, className, gender, boarding], () => (page.value = '1'));

const { data, isPending } = useStudentsQuery(() => ({
  search: debounced.value,
  status: status.value || undefined,
  className: className.value || undefined,
  gender: gender.value || undefined,
  boarding: (boardingOn.value && boarding.value) || undefined,
  branch: context.current.branch || undefined,
  page: Number(page.value),
  pageSize: Number(pageSize.value),
}));
const rows = computed(() => data.value?.data ?? []);
const selection = useSelection(rows, (s) => s.id);
const filtered = computed(() =>
  [debounced, status, className, gender, boarding].some((f) => !!f.value),
);
const classOptions = computed(() => Object.keys(options.value?.arms ?? {}));

const can = useCan();
const studentLink = (s: StudentRow) => ({
  name: routesPath.students.detail.name,
  params: { id: s.id },
});
const actions = (s: StudentRow): RowAction[] => [
  { label: 'View student', icon: EyeIcon, to: studentLink(s) },
  ...(can('comms.class')
    ? [
        {
          label: 'Message guardian',
          icon: MessageSquareIcon,
          to: { name: routesPath.communication.announcements.name },
        },
      ]
    : []),
  ...(boardingOn.value &&
  can('boarding.manage') &&
  ['Active', 'Incomplete profile'].includes(s.status)
    ? [
        {
          label: s.boarder ? 'Make a day student' : 'Make a boarder',
          icon: BedDoubleIcon,
          onSelect: () => mark(!s.boarder, [s]),
        },
      ]
    : []),
  ...(can('students.edit') &&
  can('students.archive') &&
  ['Active', 'Incomplete profile'].includes(s.status)
    ? [
        {
          label: 'Transfer or withdraw',
          icon: ArrowRightLeftIcon,
          to: { name: routesPath.students.transfer.name, params: { id: s.id } },
        },
      ]
    : []),
];

/** Bulk "Assign arm" works within one class level. */
function moveArm() {
  const picked = selection.selectedRows();
  const levels = new Set(picked.map((s) => s.className.replace(/[A-Z]$/, '').trim()));
  if (levels.size !== 1 || picked.some((s) => !s.className))
    return void toast.error('Choose students from one class level to move them to another arm.');
  const level = [...levels][0]!;
  const arms = options.value?.arms[level] ?? [];
  void confirm({
    title: `Move ${picked.length} student${picked.length > 1 ? 's' : ''} to another ${level} arm?`,
    details: [
      [
        'Affects',
        `${picked.length} current enrollment${picked.length > 1 ? 's' : ''} · ${context.current.session}`,
      ],
      [
        'What happens',
        'Their arm changes from today. The previous arm stays in each student’s enrollment history.',
      ],
      ['Reversible', 'Yes, by moving them back. Each change is logged.'],
      ['Authorised by', `${auth.fullName} · students.edit · School scope`],
    ],
    options: arms.map((a) => ({
      value: a.arm,
      label: `${level}${a.arm}`,
      description: `${a.used} of ${a.capacity} places used${a.used >= a.capacity ? ' · full' : ''}`,
    })),
    confirmLabel: 'Move students',
    action: async ({ option }) => {
      const result = await assignArm.mutateAsync({
        studentIds: picked.map((s) => s.id),
        arm: option,
      });
      const { moved } = result;
      toast.success(
        messageOf(result, `${moved} student${moved === 1 ? '' : 's'} moved to ${level}${option}.`),
      );
      selection.clear();
    },
  });
}

/** Marks the selected students (or one row's) as boarders or day students for this session. */
function mark(toBoarding: boolean, rowsToMark?: StudentRow[]) {
  const picked = rowsToMark ?? selection.selectedRows();
  const one = picked.length === 1 ? picked[0]! : null;
  const what = toBoarding ? 'boarders' : 'day students';
  void confirm({
    title: one
      ? `Make ${one.name} a ${toBoarding ? 'boarder' : 'day student'}?`
      : `Mark ${picked.length} students as ${what}?`,
    description: toBoarding
      ? 'Only students whose campus and class take boarders are changed. This term’s boarding fees are added to their invoices. Place them in rooms from Boarding › Boarders.'
      : 'Boarders among them leave boarding, and their beds are freed. This term’s boarding fees come off the invoice only in the first two weeks of term.',
    details: [['Session', context.current.session]],
    confirmLabel: `Mark as ${what}`,
    tone: toBoarding ? 'primary' : 'destructive',
    action: async () => {
      const result = await markBoarding.mutateAsync({
        studentIds: picked.map((s) => s.id),
        boarding: toBoarding,
      });
      const missed = result.results.filter((r) => !r.done);
      const text = `${result.changed} student${result.changed === 1 ? '' : 's'} marked as ${what}.`;
      const description = missed.length
        ? `Not changed: ${missed.map((r) => `${r.name}${r.reason ? ` (${r.reason})` : ''}`).join('; ')}.`
        : undefined;
      if (missed.length) toast.warning(text, { description, duration: 12_000 });
      else toast.success(text);
      selection.clear();
    },
  });
}

/** Student Portal logins with one-time passwords, then the printable slips. */
function studentLogins() {
  const picked = selection.selectedRows();
  const scopes = [
    ...(picked.length
      ? [
          {
            value: 'selected',
            label: `${picked.length} selected student${picked.length === 1 ? '' : 's'}`,
          },
        ]
      : []),
    ...(className.value ? [{ value: 'class', label: `Students in ${className.value}` }] : []),
    { value: 'all', label: 'Every student without a login' },
  ];
  void confirm({
    title: 'Create Student Portal logins?',
    description:
      'Students sign in on your school’s address with their admission number. Only sections with Student Portal logins on (Academics › Sections) are included.',
    details: [
      ['Passwords', 'One-time, printed on a slip per student, and shown only once'],
      ['First sign-in', 'Each student must choose their own password'],
    ],
    options: scopes,
    confirmLabel: 'Create logins and print slips',
    action: async ({ option }) => {
      const result = await createLogins.mutateAsync(
        option === 'selected'
          ? { studentIds: picked.map((s) => s.id) }
          : option === 'class'
            ? { className: className.value }
            : {},
      );
      if (!result.slips.length) {
        toast.error(messageOf(result, 'No new logins to create.'), {
          description: result.skipped.length
            ? result.skipped.map((s) => `${s.name}: ${s.reason}`).join(' ')
            : undefined,
        });
        return;
      }
      slips.set(result);
      toast.success(messageOf(result, `${result.slips.length} login slips ready.`));
      selection.clear();
      await router.push({ name: routesPath.students.loginSlips.name });
    },
  }).catch((e: unknown) => toast.error(getApiErrorMessage(e)));
}

function exportRows(list: StudentRow[], name: string) {
  downloadCsv(
    name,
    ['Name', 'Admission no.', 'Class', 'Gender', 'Guardian', 'Balance', 'Status'],
    list.map((s) => [
      s.name,
      s.admissionNo,
      s.className,
      s.gender,
      s.guardianName ?? '',
      s.balance,
      s.status,
    ]),
  );
  toast.success(`Exported ${list.length} student${list.length === 1 ? '' : 's'}.`);
}

const columns = computed<Column[]>(() => [
  { key: 'name', label: 'Student', width: 'minmax(200px,1.6fr)' },
  {
    key: 'className',
    label: `Enrollment · ${context.current.session}`,
    width: 'minmax(150px,1fr)',
  },
  { key: 'gender', label: 'Gender', width: '80px' },
  { key: 'guardianName', label: 'Guardian', width: 'minmax(170px,1.4fr)' },
  { key: 'balance', label: 'Balance', align: 'right', width: '110px' },
  { key: 'status', label: 'Status', width: '150px' },
]);
</script>

<template>
  <PageHeader
    title="Students"
    :description="`${context.current.session} · ${context.current.term} · ${context.current.branch}${data ? ` · ${data.meta.total} students` : ''}`"
  >
    <template #actions>
      <Button v-if="can('settings.users')" variant="outline" @click="studentLogins"
        >Student logins</Button
      >
      <AddMenu
        v-if="can('students.create')"
        label="Add students"
        manual-label="Admit a student"
        :manual-to="{ name: routesPath.students.admit.name }"
        bulk-title="Bulk upload students"
        bulk-description="Download the Excel template (gender, class and arm are dropdowns of your own classes), fill one row per student, then upload it. Nothing is saved until you confirm."
      >
        <template #default="{ close }">
          <ImportStudentsView embedded @done="close" />
        </template>
      </AddMenu>
    </template>
  </PageHeader>

  <SetupStepBar
    step="students"
    :details="data ? [['Students', `${data.meta.total} in ${context.current.branch}`]] : undefined"
    :blocked="data && !data.meta.total ? 'Admit or import at least one student first.' : undefined"
  />

  <DataTable
    :columns="columns"
    :rows="rows"
    :row-key="(s) => s.id"
    :row-label="(s) => s.name"
    :actions="actions"
    :selection="selection"
    :loading="isPending"
    :meta="data?.meta"
    min-width="1000px"
    :empty-text="
      filtered
        ? 'No students match your filters. Try clearing a filter.'
        : 'No students yet. Admit a student or import a class list.'
    "
    @update:page="page = String($event)"
    @update:page-size="pageSize = String($event)"
  >
    <template #search
      ><SearchInput v-model="search" placeholder="Search name, admission number or guardian"
    /></template>
    <template #filters>
      <FilterMenu v-model="className" label="Class" :options="classOptions" />
      <FilterMenu v-model="gender" label="Gender" :options="['Female', 'Male']" />
      <FilterMenu
        v-if="boardingOn"
        v-model="boarding"
        label="Boarding"
        :options="['Boarder', 'Day']"
      />
      <FilterMenu
        v-model="status"
        label="Status"
        :options="['Active', 'Incomplete profile', 'Transferred', 'Withdrawn']"
      />
    </template>
    <template #toolbar>
      <Button
        variant="outline"
        class="h-9"
        :disabled="!rows.length"
        @click="exportRows(rows, `students-${context.current.session.replace('/', '-')}.csv`)"
        >Export</Button
      >
    </template>
    <template #bulk>
      <Button v-if="can('students.edit')" size="sm" variant="outline" @click="moveArm"
        >Assign arm</Button
      >
      <template v-if="boardingOn && can('boarding.manage')">
        <Button size="sm" variant="outline" @click="mark(true)">Mark as boarders</Button>
        <Button size="sm" variant="outline" @click="mark(false)">Mark as day students</Button>
      </template>
      <Button
        v-if="can('students.promote')"
        size="sm"
        variant="outline"
        @click="router.push({ name: routesPath.academics.promotion.name })"
        >Promote</Button
      >
      <Button
        v-if="can('comms.class')"
        size="sm"
        variant="outline"
        @click="router.push({ name: routesPath.communication.announcements.name })"
        >Message guardians</Button
      >
      <Button
        size="sm"
        variant="outline"
        @click="exportRows(selection.selectedRows(), 'selected-students.csv')"
        >Export</Button
      >
    </template>
    <template #cell-name="{ row }">
      <span class="flex min-w-0 items-center gap-1.5">
        <CellLink :to="studentLink(row)" :label="row.name" />
        <StatusBadge v-if="boardingOn && row.boarder" label="Boarder" tone="brand" />
      </span>
      <span class="text-xs text-faint"
        >{{ row.admissionNo }}{{ row.admittedToday ? ' · admitted today' : '' }}</span
      >
    </template>
    <template #cell-className="{ row }">
      <span v-if="row.awaitingEnrollment" class="text-warning-strong">Awaiting arm</span>
      <template v-else>{{ row.className }}</template>
    </template>
    <template #cell-guardianName="{ row }">
      <span :class="!row.guardianName && 'text-error-strong'">{{
        row.guardianName ?? 'No guardian linked'
      }}</span>
    </template>
    <template #cell-balance="{ row }">
      <span :class="!row.balance && 'text-faint'">{{ formatNaira(row.balance) }}</span>
    </template>
    <template #cell-status="{ row }"
      ><StatusBadge :label="row.status" :tone="tone(row.status)"
    /></template>
  </DataTable>
</template>
