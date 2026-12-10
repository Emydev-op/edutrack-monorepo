# Final QA pass: a day school, end to end

**Date:** 10 Dec 2026 (the clock was moved forward to run a full school year, Sep 2026 – Oct 2027)
**Build:** `dev` at c0ff605 (#139), in a separate worktree
**Stack:** a local API on its own database (`edutrack_final`) and Redis DB, MinIO, and Mailpit for email. All six apps ran from Vite dev servers: Back Office, School Admin, Teacher Workspace, Parent Portal, Student Portal and the school home page.
**Method:** the onboarding screens were driven in the browser (Back Office provisioning, invitation, school profile wizard, Setup Center, admission wizard, score sheet, register). Everything repetitive went through the same REST API the apps call, as the real role for each step: admin, bursar, teacher, HOD, parent, student or back office. Nothing was written to the database directly.

**Schools used**

- **Brightway Academy:** a day school with Primary, JSS and SSS on one campus, run for a full year and then into the next session.
- **Harbor College:** a second school that went live mid-session on 15 Feb 2027, on a tiny custom plan, used to test plan limits, a lapsed subscription and past-results upload.
- **Greenfield (seed):** used for the parent who has children in two schools.

**Overall:** the full day-school year works end to end.

- Provisioning → setup → staff → admissions → attendance → homework → three terms of results through HOD and office review → fees and parent payments → promotion → graduation → closing the session and opening the next.
- **3 HIGH bugs** were found, plus 1 MEDIUM that is a clear bug. All four are fixed on `qa/final-day-school-pass` with tests.
- **3 MEDIUM issues** need a product decision (listed below; not changed).
- **8 LOW issues** and a few observations.

---

## Bugs, by severity

### HIGH 1: the score sheet wipes what the teacher typed while an autosave is in flight. **Fixed.**

- **Where:** `teacher-portal/src/components/results/useScoreEntry.ts`
- **Repro (before the fix):**
  1. Teacher Workspace › Results › JSS 1A English.
  2. Type `18` in CA 1 and `17` in CA 2, press Tab, and straight away type `81` in Examination. Tab again and type `12` in the next row.
- **Result:** after "Saved", `81` and `12` disappear and the cells are blank. Only the values that were part of the first save survive. A teacher who types steadily loses scores without any warning. A teacher who types slowly never sees the problem.
- **Cause:** `watch(() => [sheet.id, sheet.editable] as const, reset)` builds a new array on every run. So the callback fires whenever the cached sheet object is replaced, and every save puts a new one in the cache (`setQueryData`). `reset()` then rebuilds the rows from the server's copy.
- **Fix:** watch the two values as separate sources, so a reset only happens when another sheet opens or the sheet's editable state changes.
- **Same pattern elsewhere:**
  - `SubmissionView.vue` reset the grading score and feedback on every refetch of the same record (for example, on window focus). Fixed.
  - `ScoreCards.vue` (phone layout) jumped focus on every recomputed row list. Fixed.
  - The other similar watches (`useUnsavedWork`, `AssessmentScheduleView`, `CorrectionNewView`, parent `ThreadView`, admin `AdmitStudentView`) have callbacks that do the same thing however often they run, so they were left alone.
- **Tests:**
  - `useScoreEntry.spec.ts` fails on the old code and passes now.
  - Re-checked in the browser: typed `15`, `12`, `81` across an autosave, and the API returned `[15, 12, 81]`.

### HIGH 2: the "Discounts & payment plans" plan module was never enforced. **Fixed.**

- **Repro:** a school on Starter, whose Modules page shows Discounts as "Not on plan":
  - `POST /finance/discounts` → 201
  - `POST /finance/plans` → 201
  - applying a discount or plan to an invoice also worked.
- **Cause:** the controllers only carry `@RequiresModule('fees')`. Nothing anywhere checked `discounts`.
- **Fix:**
  - `@RequiresModule('discounts')` on the routes that create, edit, set the default for or deactivate a discount or plan.
  - The same on applying a discount to an invoice and changing an invoice's plan.
  - Reading lists and removing a discount stay open, so a school that downgrades can still see and clear what it has.
- **Test:** new case in `school-plan-limits.e2e-spec.ts`.

### HIGH 3: withdrawn or transferred students can still be billed. **Fixed.**

- **Repro:**
  1. Admit a student. Admission leaves a draft First Term invoice.
  2. Record a withdrawal.
  3. Finance › Invoices › Draft still lists the leaver's draft.
  4. `POST /finance/invoices/issue` with that draft → "1 invoice issued", and the guardian is notified. The child, who has left, is now on the debtors list with ₦225,000 overdue.
- **Why it matters:** "issue all drafts" is the bursar's normal step at the start of a term. It is also what the e2e school-year driver does.
- **Fix:**
  - Recording a transfer or withdrawal cancels the student's draft invoices, with the reason "Withdrawn on <date>, before it was issued". Invoices already issued are kept.
  - Issuing skips students who are no longer on the roll, and the response says how many were skipped. If only leavers were selected, it is refused with a message that tells the bursar to cancel them.
- **Test:** extended the withdrawal case in `school-students.e2e-spec.ts`.

### MEDIUM (clear bug): invoices issued mid-term on an installment plan are Overdue the day they are sent. **Fixed.**

- **Repro:**
  1. The default plan is "Two installments": 60% by the term start, 40% six weeks later.
  2. Issue First Term invoices on 10 Dec.
  3. The invoice's own due date moves to 24 Dec (the 14-day allowance for late issue), but the installments stay at 14 Sep and 26 Oct.
- **Result:** every invoice shows "Overdue" the moment it is issued. The overview shows the whole term overdue, reminders go out as "Overdue fees", and the parent portal shows the bill as overdue.
- **Who hits it:** every school that goes live mid-term, and any late billing run.
- **Fix:** an installment that would fall due before the invoice was issued is due on the invoice's due date instead (`installmentsFor` in `finance-ledger.ts`). Installments still ahead keep their plan dates, and drafts are unchanged.
- **Tests:** `finance-ledger.spec.ts` (4 cases).
- **Note:** the School Admin mock has its own copy of this ledger and was not changed.

### MEDIUM: decision needed, not changed

1. **The predefined School Admin role cannot apply result corrections.**
   - The role has results view, approve and publish, but not `correct`.
   - In a new school whose only office user is the provisioned admin, a teacher's correction request (`POST /corrections` → 201) waits forever: Approve → 403.
   - This is the same kind of gap as the 5 Dec decision that gave School Admin approve and fees rights.
   - Workaround seen in QA: the admin created a custom role with `results.correct` and assigned it to themself.
   - **Suggest:** add `correct` to School Admin, with an append-only migration like the 5 Dec one.
2. **Bulk student import cannot set religious or elective choices.**
   - The CSV/xlsx template has no columns for them, so every imported student in a class with choices is "undecided".
   - By design, undecided students sit on every option's score sheet. Example: JSS 1A with 3 students had 3 rows on CRS and 2 on IRS.
   - The admin has to fix each student one at a time (Student › Subjects).
   - **Suggest:** optional `religious` and `electives` columns in the template.
3. **The second-school invitation looks like "create an account".**
   - A parent, teacher or admin who already has an EduTrack password and is invited by another school sees "Create your password" with a strength meter and a confirm field.
   - Only after a failed submit does it say "You already have an EduTrack account. Enter its password."
   - `GET /auth/invitations/:token` doesn't say whether the person has an account.
   - **Suggest:** return `hasAccount`, and show "Enter your EduTrack password" on the three accept screens.

### LOW

| #   | Issue                                                                                                                                                                                                                                                                                       | Where                               |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| L1  | The accept-invite details step doesn't prefill the phone number entered at provisioning (the name is prefilled)                                                                                                                                                                             | School Admin accept-invitation      |
| L2  | Accept-invite copy says "Your school has created a School Admin account for you" when EduTrack staff did it                                                                                                                                                                                 | same                                |
| L3  | "Spread terms evenly" puts Second Term's start on 31 Dec                                                                                                                                                                                                                                    | Sessions & Terms                    |
| L4  | Settings › Numbering refuses `[BR]`, though the number allocator supports a per-branch scope                                                                                                                                                                                                | Settings                            |
| L5  | Student login slips can be printed on a plan without the Student Portal; the students then get 403 MODULE_NOT_IN_PLAN                                                                                                                                                                       | Students › Logins                   |
| L6  | Settings › Modules lists Attendance as "Coming soon", but the register is live                                                                                                                                                                                                              | Settings › Modules                  |
| L7  | Term closing checklist: "Results approved" shows _Blocking_ with the detail "All submitted sheets approved" when a sheet hasn't been entered. The close message then says "Blocked by 3 items" when one sheet is the only real blocker                                                      | `sessions.service.ts` termChecklist |
| L8  | A student promoted into a level with fewer arms (JSS 1B → JSS 2, which only has A) is left "awaiting an arm". The session-close checklist still says "Every student was placed in a class", because it only checks the closing session. The student has no class and no sheets until placed | promotion + session close           |
| L9  | The student import preview doesn't warn that the batch would go over the plan's student limit; the commit then fails with STUDENT_LIMIT                                                                                                                                                     | Students › Import                   |

### Observations (no change proposed without a decision)

- A School Admin with roles and users permissions can create a role with any non-Owner permission and assign it to themself. An Owner self-grant is refused correctly. This may be intended, but it means School Admin is effectively Owner minus the subscription.
- A user invited from Settings › Users with the "Teacher" role, but no staff profile, can't open the Teacher Workspace (403 NO_ACCESS). Teachers have to be added through Staff, so offering "Teacher" on the Users screen is a trap.
- The login pages' hero panels show sample figures, such as "3 of 4 sheets" and "JSS 2B · 13 present" (`brightway-academy` Teacher Workspace login).
- A session can be started seven weeks before its start date (24 Jul for a 13 Sep start). This is probably wanted, for holiday preparation.
- The graduation message for a graduated student's login is just "Graduated."

---

## Step-by-step results

### 1. Back office → first admin

| Step                                                                                              | Result |
| ------------------------------------------------------------------------------------------------- | ------ |
| Provisioning wizard (Starter plan, one campus with Primary/JSS/SSS, admin details)                | PASS   |
| Invitation email arrives in Mailpit (about 20 s) and the link opens the accept screen             | PASS   |
| Weak password blocked; a used invitation refused (409 INVITATION_USED)                            | PASS   |
| Plan change Starter → Growth from Back Office › Subscription; "Log in as school" shown greyed out | PASS   |

### 2. Setup Center (School Admin, mostly in the browser)

| Step                                                                                                                                                                                                              | Result    |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| School profile wizard with logo upload                                                                                                                                                                            | PASS      |
| Session 2026/2027 and term dates. Guards held: term overlap, term outside the session, end before start, session overlap, session length 5–15 months, duplicate name                                              | PASS (L3) |
| Sections; Nigerian default classes (12 levels); JSS 1 arm B added; duplicate arm refused                                                                                                                          | PASS      |
| Subjects and curriculum per section, with a religious option group (pick 1) and SSS electives (1–2)                                                                                                               | PASS      |
| Grading per section (Primary CA40/Exam60; JSS/SSS CA20/CA20/Exam60); promotion rule (average 45, must pass English and Maths)                                                                                     | PASS      |
| Fee structure by the bursar: tuition per section, optional bus, levy; publish and republish; Sibling 10% and Scholarship 50% discounts; a 60/40 plan (a split adding to 90% is refused); GTBank and cash accounts | PASS      |

### 3. Session start, staff, students

| Step                                                                                                                                                                                                      | Result          |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| Six staff invited and accepted (one in the browser); class teachers, teaching assignments, Science department with an HOD; a non-teaching bursar refused as a teacher; HOD outside the department refused | PASS            |
| Admission wizard (7 steps, document upload) → STU-2026-0001 with a draft invoice                                                                                                                          | PASS            |
| CSV import: 11 rows, 8 imported; the duplicate, bad date and unknown class were flagged; a sibling linked to the existing guardian                                                                        | PASS (MEDIUM 2) |
| 6 parallel admissions get unique numbers; a format change keeps the sequence                                                                                                                              | PASS            |
| Guardians invited and accepted; inviting a guardian with no current child refused                                                                                                                         | PASS            |
| Student logins for JSS/SSS (Primary skipped, with the reason given); first sign-in forces a new password                                                                                                  | PASS (L5)       |

### 4. Term activities

| Step                                                                                                                                                                                                                                   | Result                                |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| Register: mark all present plus one absence; the confirm dialog names the guardian who will be told; a date before admission shows no students                                                                                         | PASS                                  |
| Homework: due date after term end refused; a class/subject the teacher doesn't teach refused; student hands in a PNG; grading above the maximum refused; private grade, then returned; a parent can't open another child               | PASS                                  |
| Score entry for 18 sheets with ABS and EXM; the HOD returns a sheet (a reason of 10+ characters is required), the teacher fixes and resubmits, the HOD forwards                                                                        | PASS (HIGH 1 in the UI)               |
| Role checks: a teacher can't forward, approve or publish; the bursar can't approve; a non-HOD can't review; a teacher can't open a colleague's sheet or the class-teacher cards of a class that isn't theirs                           | PASS                                  |
| Office approves; class-teacher remarks (a short remark is refused) and conduct ratings                                                                                                                                                 | PASS                                  |
| Publish: blocked until ABS/EXM flags are acknowledged; a class with an unsubmitted subject can't publish; republishing refused                                                                                                         | PASS                                  |
| Parent and student result views and PDFs; positions; an absent subject excluded from the average                                                                                                                                       | PASS                                  |
| Correction after publish: direct edit refused (409); a colleague's request refused (403); the teacher's request goes to the office, which applies it; report card v2, re-totalled, and the parent is emailed "report card was updated" | PASS (MEDIUM 1 blocks a fresh school) |
| Invoices: generate per term; sibling discount applied automatically; scholarship; a duplicate discount refused; a three-part plan assigned; partial cash payment; future-dated and negative payments refused                           | PASS (HIGH 2, HIGH 3, MEDIUM fixed)   |
| Parent proof of payment: a future date refused → claim → bursar rejects with a reason → parent is emailed and resubmits → verified → receipts for parent and bursar → balance 0                                                        | PASS                                  |
| Debtors and overview figures; a teacher can't see finance; the admin can't record payments (no `finance.payment`)                                                                                                                      | PASS                                  |
| Announcements to one class (in-app and email) and to all parents (with SMS); a teacher can't announce school-wide                                                                                                                      | PASS                                  |
| Messages: parent → child's teacher and reply; parent → school inbox and office reply; a teacher can message the parents of students they teach and no others; a teacher not on the thread gets 404                                     | PASS                                  |

### 5. Terms 2 and 3, promotion

| Step                                                                                                                                                                                                                             | Result    |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| Closing term 1 before its end refused; closed after; teacher assignments copied to the next term                                                                                                                                 | PASS      |
| Term 2 fees copied and published; invoices only for students on the roll                                                                                                                                                         | PASS      |
| Closing a term with an unsubmitted sheet is blocked (TERM_NOT_READY); it closes once the sheet is done                                                                                                                           | PASS (L7) |
| Third term cumulative report: per-subject totals for all three terms and the annual average; the term-1 correction carries through                                                                                               | PASS      |
| Promotion: suggestions follow the rule (a failed Maths or English means Repeat); an exception without a reason is refused at Apply; applying before the next session exists is refused; a teacher can't promote; SSS 3 graduates | PASS      |

### 6. Close the session, start the next

| Step                                                                                                                        | Result    |
| --------------------------------------------------------------------------------------------------------------------------- | --------- |
| Session close checklist; "closes after the next one starts"                                                                 | PASS (L8) |
| Next session created with copy areas; overlap refused; started; old session closed and read-only                            | PASS      |
| Students moved (promoted to JSS 2A / Primary 2A, repeaters stay, graduates and leavers marked with dates)                   | PASS (L8) |
| Corrections to the closed session refused ("results are final"); last session's results still visible to parents            | PASS      |
| Graduate: student login refused; parent keeps read-only results and fees and can still message the school; balances carried | PASS      |
| New term score entry blocked before the term starts ("Scores can be entered from 13 Sept 2027"), open after                 | PASS      |

### Edge cases

| Case                                                                                                                                                                                                                                                                     | Result               |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------- |
| Mid-session go-live with past results (Harbor, 15 Feb 2027): upload preview flags an unknown admission number, a duplicate row and a total over 100; the upload is refused until fixed; the clean file saves; the pre-EduTrack term closes, with "Past results" optional | PASS                 |
| Plan limits: warning at 9/10 students, blocked at 10/10 (admission and import); staff logins blocked at 3/3                                                                                                                                                              | PASS (L9)            |
| Lapsed (restricted) subscription: teachers and parents 403 SUBSCRIPTION_LAPSED, including open sessions; School Admin read-only with renewal copy; the same parent still works at their other school; reactivating restores access                                       | PASS                 |
| Password expiry (90 days) triggers; the expired-password change refuses reusing the same password; the school can set "never"                                                                                                                                            | PASS                 |
| Duplicate admission numbers (parallel admissions and the import duplicate)                                                                                                                                                                                               | PASS                 |
| A parent with children in two schools: one login, the right children per school                                                                                                                                                                                          | PASS (MEDIUM 3)      |
| A teacher acting outside their role (approve, publish, finance, school-wide announcement, other sheets, promotion)                                                                                                                                                       | PASS                 |
| Payment proof rejected and resubmitted                                                                                                                                                                                                                                   | PASS                 |
| Term closed with unsubmitted score sheets                                                                                                                                                                                                                                | Blocked, as intended |
| Date guards on sessions, terms, homework and payments                                                                                                                                                                                                                    | PASS                 |

---

## Not tested, or only partly tested

- **SMS and push delivery:** sending was accepted ("Sent to 8 recipients"), but there is no SMS provider locally, so delivery and unit deduction were not checked. Email was checked in Mailpit.
- **Report card PDFs and receipts:** checked as HTTP 200 only; they were not opened and looked at.
- **Parent and Student Portal screens:** mostly tested through their APIs. Browser checks covered student sign-in, the forced password change and the homework hand-in. Fees, results and attendance screens were not clicked through for this pass.
- **Phone layouts:** the score-card (phone) layout fix is covered by code reading only.
- **Not exercised at all:** boarding, nursery cards, multiple campuses, timetable, lesson notes, refunds, expenses, payroll, inventory, groups, the school home page, the marketing website.
- **Expired versus restricted subscription:** "restricted" was tested through the Back Office action. The daily job that moves renewal → grace → expired runs on a schedule and was not triggered; its e2e tests cover it.
- **Absence notification:** the register's confirm dialog says the guardian will be told, but whether the absence email or SMS arrived was not checked.
- **School Admin mock:** the in-browser mock ledger used in mock mode was not updated for the installment change.

## How the fixes were checked

- Teacher portal: `vue-tsc` and all 178 unit tests (including the new `useScoreEntry.spec.ts`).
- Backend: `tsc`, and the new `finance-ledger.spec.ts` (4 tests).
- E2E: `school-plan-limits`, `school-students`, `school-finance`, `parent-portal`, `school-boarding-fees`, `school-year-january`, `school-year` (results in the PR).
- Lint and format: oxlint, eslint and prettier on the changed files.
- Browser: the score sheet fix was re-checked in the running Teacher Workspace.
