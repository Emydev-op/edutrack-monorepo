import { routesPath as r } from '@/router/routes-path';

export interface NavItem {
  label: string;
  route: string;
}
export interface NavGroup {
  /** Groups without a label always show their items. */
  label: string;
  items: NavItem[];
}

const item = (label: string, route: { name: string }): NavItem => ({ label, route: route.name });

/** The School Admin sidebar, in the design's order. */
export const navigation: NavGroup[] = [
  { label: '', items: [item('Dashboard', r.dashboard), item('Setup Center', r.setup)] },
  {
    label: 'School',
    items: [
      item('School Profile', r.school.profile),
      item('Branches', r.school.branches),
      item('Organogram', r.school.organogram),
      item('Users & Roles', r.school.users),
    ],
  },
  {
    label: 'Academics',
    items: [
      item('Sessions & Terms', r.academics.sessions),
      item('Academic Calendar', r.academics.calendar),
      item('Classes & Arms', r.academics.classes),
      item('Attendance', r.academics.attendance),
      item('Subjects & Curriculum', r.academics.subjects),
      item('Teacher Assignments', r.academics.assignments),
      item('Timetable', r.academics.timetable),
      item('Assessments & Grading', r.academics.assessments),
      item('Results', r.academics.results),
      item('Promotion', r.academics.promotion),
    ],
  },
  {
    label: 'Students',
    items: [
      item('Students', r.students.list),
      item('Admissions', r.students.admissions),
      item('Enrollment', r.students.enrollment),
      item('Subject choices', r.students.subjectChoices),
      item('Parents / Guardians', r.students.parents),
    ],
  },
  {
    label: 'Boarding',
    items: [
      item('Overview', r.boarding.home),
      item('Boarders', r.boarding.boarders),
      item('Hostels', r.boarding.hostels),
      item('Exeats', r.boarding.exeats),
      item('Gate', r.boarding.gate),
      item('Roll calls', r.boarding.rollCalls),
      item('Sick bay', r.boarding.sickBay),
      item('House', r.boarding.house),
      item('Boarding set-up', r.boarding.setup),
    ],
  },
  {
    label: 'Staff',
    items: [item('Staff Directory', r.staff.directory), item('Teachers', r.staff.teachers)],
  },
  {
    label: 'Finance',
    items: [
      item('Overview', r.finance.overview),
      item('Bank & Cash Accounts', r.finance.accounts),
      item('Fees', r.finance.fees),
      item('Invoices', r.finance.invoices),
      item('Payments', r.finance.payments),
      item('Expenses', r.finance.expenses),
      item('Vendors', r.finance.vendors),
    ],
  },
  // Payroll, Inventory and Learning Materials aren't built yet, so they stay out of the menu
  // (`unbuiltNavigation` below keeps their addresses on the "planned" screen).
  {
    label: 'Communication',
    items: [
      item('Messages', r.communication.messages),
      item('Announcements', r.communication.announcements),
      item('Notifications', r.communication.notifications),
      item('Delivery Logs', r.communication.delivery),
    ],
  },
  {
    label: '',
    items: [item('Reports', r.reports), item('Settings', r.settings), item('Support', r.support)],
  },
];

/** Pages that highlight another sidebar item (e.g. Import students → Students). */
export const navKeyAliases: Record<string, string> = {
  [r.students.import.name]: r.students.list.name,
  [r.students.admit.name]: r.students.admissions.name,
};

/** The sidebar group shown only once a school has switched boarding on (Boarding set-up). */
export const BOARDING_NAV_GROUP = 'Boarding';

/** Screens not built yet: out of the menu, but their addresses (and old links) still open. */
export const unbuiltNavigation: NavGroup[] = [
  { label: 'Finance', items: [item('Payroll', r.finance.payroll)] },
  {
    label: 'Inventory',
    items: [
      item('Items & Stock', r.inventory.items),
      item('Requests & Transfers', r.inventory.requests),
      item('Stock Count', r.inventory.count),
    ],
  },
  { label: 'Resources', items: [item('Learning Materials', r.materials)] },
];
