// Questions and answers shown on the site. Keep every answer true to what EduTrack does today.

export interface Faq {
  q: string;
  a: string;
}

export interface CategorisedFaq extends Faq {
  cat: string;
}

/** [id, label] — 'all' first. */
export const FAQ_CATEGORIES: [string, string][] = [
  ['all', 'All questions'],
  ['start', 'Getting started'],
  ['results', 'Results & academics'],
  ['fees', 'Fees & payments'],
  ['parents', 'Parents & messages'],
  ['campus', 'Campuses & boarding'],
  ['data', 'Data & access'],
  ['plans', 'Plans & support'],
];

export const FAQS: CategorisedFaq[] = [
  {
    cat: 'start',
    q: 'Can we start EduTrack in the middle of a session?',
    a: 'Yes, and most schools do. Upload your earlier term results and current fee balances, then carry on with the term you are in. Third-term cumulative averages still add up, because the earlier terms are already in.',
  },
  {
    cat: 'start',
    q: 'Our records are in Excel, exercise books and old files. Who enters them?',
    a: 'We do. Send us your spreadsheets or clear photos of your registers. Our team imports your students, parents, staff, classes, subjects, past results for this session and outstanding balances. You check everything before you go live.',
  },
  {
    cat: 'start',
    q: 'How long does it take to get started?',
    a: 'It depends on how ready your records are. A typical school can be set up, trained and live within a few weeks. The setup wizard and Setup Center show exactly what is left.',
  },
  {
    cat: 'start',
    q: 'Our teachers are not computer people. Will they manage?',
    a: 'If a teacher can use WhatsApp, they can use EduTrack. Everything works on a phone. We train your staff for free, role by role, and your onboarding person stays with you through your first term.',
  },
  {
    cat: 'start',
    q: 'Do we need to buy computers or install anything?',
    a: 'No. EduTrack runs in the browser of any smartphone, tablet or computer. Nothing to install for staff, parents or students.',
  },
  {
    cat: 'start',
    q: 'Does EduTrack work without internet?',
    a: 'No. You need an internet connection to use EduTrack, but it is light on data and works on everyday Android phones and mobile data.',
  },
  {
    cat: 'results',
    q: 'Can we use our own grading and score weights?',
    a: 'Yes. Each section has its own scheme. For example, 2 CAs of 20 marks and an exam of 60 for secondary, WAEC-style A1 to F9 grades for seniors, and your own bands for juniors.',
  },
  {
    cat: 'results',
    q: "We don't like positions in primary. Can we switch them off?",
    a: 'Yes. Positions can be switched on or off for each section. Where they are on, students with the same score share the same position.',
  },
  {
    cat: 'results',
    q: 'Can a teacher change scores after results are published?',
    a: 'Not quietly. After publishing, a score can only change through a correction that an administrator approves. Every correction is logged with who made it, when, and why.',
  },
  {
    cat: 'results',
    q: 'A student missed a test. Will it count as zero?',
    a: "Not if you don't want it to. Mark the student ABS (absent) or EXM (exempted) for that assessment, and it is handled correctly in their total.",
  },
  {
    cat: 'results',
    q: 'How does third term work?',
    a: 'Third-term report cards show the cumulative annual average. EduTrack suggests promote or repeat based on your own rule, such as a minimum average plus subjects that must be passed, and you can override any decision with a reason.',
  },
  {
    cat: 'results',
    q: 'Do you support nursery report cards?',
    a: "Yes. Nursery report cards use a rating per learning area instead of scores, with the class teacher's comment, height and weight, and the head teacher's remark.",
  },
  {
    cat: 'results',
    q: 'Our SS classes have science and art streams. Can each offer different subjects?',
    a: 'Yes. Each class arm can have its own curriculum, so SS 2 Science and SS 2 Art see only their own subjects.',
  },
  {
    cat: 'results',
    q: "Can we see which teachers haven't submitted scores?",
    a: "Yes. You can see every score sheet's status: not started, draft, waiting for the HOD, or approved.",
  },
  {
    cat: 'fees',
    q: 'How do parents pay school fees?',
    a: "Parents pay into your school's bank account by transfer or at the bank, then upload proof in the Parent Portal. Your bursar can also record cash payments at the office.",
  },
  {
    cat: 'fees',
    q: 'How do we know a parent really paid?',
    a: 'A payment only counts after your bursar confirms it against your bank statement. If the proof is wrong, the bursar rejects it with a reason and the parent is told.',
  },
  {
    cat: 'fees',
    q: 'Our fees differ by class, and some children take the bus or lunch.',
    a: 'Set fee items per class, and mark items like bus or lunch as optional for the children who take them. Then generate every invoice for the term in one click.',
  },
  {
    cat: 'fees',
    q: 'Can parents pay in installments?',
    a: "Yes. Split the term's fees into installments with their own due dates. EduTrack reminds parents before each one and tracks the balance.",
  },
  {
    cat: 'fees',
    q: 'Do you handle sibling discounts and scholarships?',
    a: 'Yes, on Growth and Enterprise. Sibling, staff-child and scholarship discounts are applied to invoices and shown clearly to the parent.',
  },
  {
    cat: 'fees',
    q: 'Can we hold report cards until fees are paid?',
    a: 'Yes, if you choose to. Parents with a balance see "Results on hold, contact the school". Your admin can release any child\'s result at any time.',
  },
  {
    cat: 'fees',
    q: 'Do parents get receipts?',
    a: 'Yes. Every confirmed payment produces a numbered PDF receipt the parent can download at any time.',
  },
  {
    cat: 'fees',
    q: 'Can we record refunds and extra charges?',
    a: 'Yes. Raise one-off invoices for things like excursions or damages, and record refunds with a full trail.',
  },
  {
    cat: 'parents',
    q: 'Do parents need to download an app?',
    a: "No. Parents open your school's address in their phone browser and sign in with their phone number.",
  },
  {
    cat: 'parents',
    q: 'A parent has children in two different schools. Two logins?',
    a: 'No. If both schools use EduTrack, the parent uses one login and switches between their children.',
  },
  {
    cat: 'parents',
    q: "What about parents who don't have smartphones?",
    a: 'They can still get SMS messages from the school, and you can print report cards and receipts as PDFs for them.',
  },
  {
    cat: 'parents',
    q: 'Will teachers have to give parents their personal numbers?',
    a: "No. Parents chat with their child's own teachers inside EduTrack, or with the school office through a shared inbox. Nobody's personal number is exposed.",
  },
  {
    cat: 'parents',
    q: "Can we send bulk SMS in our school's name?",
    a: 'Yes, on Growth and Enterprise. Your plan includes SMS units each term, and you can top up any time. Messages go out under your own sender ID once it is approved; until then they go out as EDUTRACK.',
  },
  {
    cat: 'parents',
    q: 'Can parents stop fee reminder SMS?',
    a: 'Parents can opt out of fee reminder SMS. Important messages like results and announcements still reach them.',
  },
  {
    cat: 'parents',
    q: 'A parent changed their phone number. What happens?',
    a: 'Parents can update their own phone number and home address in the portal, so your contact list stays current.',
  },
  {
    cat: 'campus',
    q: 'We have more than one campus. Does EduTrack handle that?',
    a: 'Yes. Each campus has its own sections, calendar and, if you like, its own branding. Campus admins see only their campus; the proprietor sees everything.',
  },
  {
    cat: 'campus',
    q: 'Can a pupil move from our primary campus to our secondary campus?',
    a: 'Yes. Promote Primary 6 at one campus into JSS 1 at another. The student keeps the same admission number and history.',
  },
  {
    cat: 'campus',
    q: 'We own several schools. Can we see them all together?',
    a: 'Yes, on Enterprise. A group dashboard covers every school, with shared templates, group announcements and one bill.',
  },
  {
    cat: 'campus',
    q: 'Do you support boarding schools?',
    a: 'Yes. Hostels, rooms and beds, exeats approved by house masters, gate sign-out, visitors, roll calls, sick bay, incidents and property checks. Parents are alerted about exeats, sign-outs, missed roll calls and sick bay visits.',
  },
  {
    cat: 'campus',
    q: 'Some students are day students and some board. Is that a problem?',
    a: 'Not at all. Each student is marked day or boarder, boarding fees apply only to boarders, and a student who switches mid-term is billed fairly.',
  },
  {
    cat: 'data',
    q: "Who can see our school's data?",
    a: 'Only the people you give access to. Each staff member gets a role, and each role only sees what it needs. Teachers see only their own classes and subjects.',
  },
  {
    cat: 'data',
    q: 'A staff member is leaving. What happens to their access and records?',
    a: "Switch off their login in seconds. All the work they did stays in the school's account.",
  },
  {
    cat: 'data',
    q: 'Can we see who changed something?',
    a: 'Yes. Important actions are recorded in an audit log with who did it and when.',
  },
  {
    cat: 'data',
    q: 'Who owns our data?',
    a: 'Your school does. We never sell your data or use it for anything except running your school on EduTrack.',
  },
  {
    cat: 'data',
    q: 'Can we export our records?',
    a: 'On Growth and Enterprise you can export your data whenever you like. On any plan, talk to us if you need a copy of your records.',
  },
  {
    cat: 'data',
    q: 'A student left our school. Can their parents still see old results?',
    a: 'Yes. Parents of students who have left keep read-only access to past results for two years.',
  },
  {
    cat: 'plans',
    q: 'How much does EduTrack cost?',
    a: "It depends on your number of students and campuses. Tell us about your school and we'll send you a clear written quote. See the Pricing page for what each plan includes.",
  },
  {
    cat: 'plans',
    q: "What happens if we don't renew on time?",
    a: "Nothing is deleted. Your admins can still sign in and view everything, but can't make changes until you renew. Teachers, parents and students can sign in again once you renew.",
  },
  {
    cat: 'plans',
    q: 'What happens when we reach our student limit?',
    a: "We warn you at 90% of your plan's limit. At 100% you can't add new students until you upgrade. Everything else keeps working.",
  },
  {
    cat: 'plans',
    q: 'Does EduTrack handle payroll, transport, library or CBT exams?',
    a: 'Not yet. Today EduTrack covers admissions, academics, results, attendance, fees, communication and boarding. Tell us what you need most; founding schools help decide what we build next.',
  },
  {
    cat: 'plans',
    q: 'How do we get help when something goes wrong?',
    a: 'WhatsApp or call us on 0815 836 4325, email support@edutrack.com, or open a ticket from your dashboard. A real person will answer.',
  },
  {
    cat: 'plans',
    q: 'What is the founding schools offer?',
    a: 'Schools joining for the 2026/2027 session get free setup, free record import, free staff training and a dedicated onboarding person, plus a direct say in what we build next.',
  },
];

/** The short list on the home page. */
export const HOME_FAQS: Faq[] = [
  {
    q: 'Can we start in the middle of a session?',
    a: 'Yes. Most schools join mid-session. Upload your first-term results and current balances from your own records, and carry on with second term. Third-term cumulative results still add up correctly.',
  },
  {
    q: 'Our records are in Excel and exercise books. Who will enter them?',
    a: 'We will. Send us your spreadsheets or photos of your registers and our team imports your students, parents, staff, subjects, past results and outstanding balances. You check them before going live.',
  },
  {
    q: 'Our teachers are not good with computers. Will they cope?',
    a: 'If a teacher can use WhatsApp, they can use EduTrack. Everything works on a phone, and we train your staff for free, role by role.',
  },
  {
    q: 'How do we know a parent actually paid?',
    a: 'The parent uploads proof of their transfer, or the bursar records a cash payment. Nothing counts until your bursar verifies it against your bank account. Then the receipt goes to the parent automatically.',
  },
  {
    q: 'Can a teacher change scores after results are released?',
    a: 'Not quietly. Once results are published, a score can only change through a correction request that the School Admin approves, and every correction is logged with who, when and why.',
  },
  {
    q: 'Do parents need to download an app?',
    a: 'No. Parents open your school’s address in any phone browser and sign in with their phone number. A parent with children in two EduTrack schools uses one login for both.',
  },
  {
    q: 'Can we withhold report cards for unpaid fees?',
    a: 'Yes, if you switch it on. Parents with an outstanding balance see “Results on hold, contact the school”, and your admin can release any child’s result at any time.',
  },
  {
    q: 'What happens if we don’t renew on time?',
    a: 'Nothing is deleted. Your admins can still sign in and view everything, but can’t make changes until you renew. Teachers, parents and students sign in again once the subscription is active.',
  },
];

/** Billing questions on the pricing page. */
export const PRICING_FAQS: Faq[] = [
  {
    q: 'Why don’t you show prices?',
    a: 'Because a 120-pupil nursery and a 2,000-student college with three campuses shouldn’t pay the same. Tell us your numbers and we’ll send you a written quote.',
  },
  {
    q: 'Can we try EduTrack before paying?',
    a: 'Yes. Book a demo and we’ll set up a trial with your own classes so your team can try it for real before you commit.',
  },
  {
    q: 'Is there a setup fee?',
    a: 'Some plans carry a one-off setup fee for importing records and training. Founding schools joining for the 2026/2027 session pay no setup fee.',
  },
  {
    q: 'What happens when we reach our student limit?',
    a: 'We warn you when you reach 90% of your plan’s student limit. At 100% you can’t add new students until you upgrade, but nothing else stops working.',
  },
  {
    q: 'What if we run out of SMS units?',
    a: 'Buy a top-up from your dashboard and keep sending.',
  },
  {
    q: 'Can we change plans later?',
    a: 'Yes. Upgrade whenever you need more students, campuses or features. Features outside your plan show as an upgrade screen, so you always know what’s available.',
  },
  {
    q: 'What happens if our subscription runs out?',
    a: 'Nothing is deleted. Your admins can still sign in and view everything, but can’t make changes until you renew. Teachers, parents and students can sign in again as soon as you renew.',
  },
];
