<script setup lang="ts">
definePageMeta({ footerCta: false });
// Draft: kept out of search until it has had a legal review.
usePageSeo({
  title: 'Privacy policy — EduTrack',
  description: 'How EduTrack collects, uses and protects personal information.',
  path: '/privacy',
  noindex: true,
});
</script>

<template>
  <div>
    <section style="padding: 60px 24px 100px">
      <div style="max-width: 820px; margin: 0 auto">
        <div
          style="
            background: #fbf1de;
            color: #7a500c;
            border: 2px solid #7a500c;
            border-radius: 16px;
            padding: 14px 18px;
            font-weight: 600;
            font-size: 15px;
          "
        >
          Draft for review. This text must be checked by a lawyer before the site goes live. [legal
          review required]
        </div>
        <div class="eyebrow cream" style="margin-top: 34px">Legal</div>
        <h1 class="h1" style="margin-top: 18px; font-size: clamp(40px, 5vw, 64px)">
          Privacy policy
        </h1>
        <p class="small" style="margin-top: 14px">Last updated: [date]</p>
        <div class="legal">
          <p>
            EduTrack ("we", "us") provides school management software to schools in Nigeria. This
            policy explains what personal information we handle, why, and the choices you have. It
            applies to our website and to the EduTrack portals used by schools, staff, parents and
            students.
          </p>
          <h2>1. Who is responsible for your information</h2>
          <p>
            When a school uses EduTrack, the <strong>school</strong> decides what information about
            its students, parents and staff is collected and how it is used. EduTrack processes that
            information on the school's behalf and on its instructions. For information we collect
            directly, such as a demo request on this website, EduTrack is responsible. [Registered
            company name, RC number and address]
          </p>
          <h2>2. Information we handle</h2>
          <ul>
            <li>
              <strong>School records:</strong> student names, admission numbers, classes, results,
              attendance, homework, boarding records, fees and payments.
            </li>
            <li>
              <strong>Parent and guardian details:</strong> names, phone numbers, email and home
              addresses, and the children linked to them.
            </li>
            <li>
              <strong>Staff details:</strong> names, contact details, roles and work records such as
              score sheets and lesson notes.
            </li>
            <li>
              <strong>Payment proofs:</strong> images or files of transfer receipts uploaded by
              parents.
            </li>
            <li>
              <strong>Usage information:</strong> sign-in times, devices and an audit log of
              important actions.
            </li>
            <li>
              <strong>Website enquiries:</strong> the details you give us when you book a demo or
              contact us.
            </li>
          </ul>
          <h2>3. How we use it</h2>
          <ul>
            <li>
              To provide EduTrack to the school, including results, invoices, receipts, messages and
              reports.
            </li>
            <li>To send messages the school asks us to send, by SMS, email or in the portals.</li>
            <li>To keep accounts secure, investigate problems and provide support.</li>
            <li>To reply to demo requests and enquiries.</li>
          </ul>
          <p>
            We do not sell personal information, and we do not use school records for advertising.
          </p>
          <h2>4. Who we share it with</h2>
          <p>
            Only with service providers that help us run EduTrack, such as hosting, email and SMS
            delivery providers, under contracts that require them to protect it; and where the law
            requires it. [List of key sub-processors and where data is hosted]
          </p>
          <h2>5. How long we keep it</h2>
          <p>
            We keep school records for as long as the school uses EduTrack, and as the school
            instructs after that. Parents of students who have left keep read-only access to past
            results for two years. Audit logs are kept for longer for security and dispute
            resolution. [Confirm retention periods]
          </p>
          <h2>6. Children's information</h2>
          <p>
            Most students on EduTrack are children. Their information is entered and controlled by
            their school, and only the school, the child's linked parents and guardians, and the
            child (where the school allows a student login) can see it.
          </p>
          <h2>7. Your rights</h2>
          <p>
            Under the Nigeria Data Protection Act 2023, you may have the right to access, correct or
            delete your personal information, and to object to certain uses. Parents, students and
            staff should first contact their school, which controls their records. You can also
            contact us at <a href="mailto:support@edutrack.com">support@edutrack.com</a>.
          </p>
          <h2>8. Security</h2>
          <p>
            We use role-based access, sign-in protections and audit logs to protect information. See
            our <a href="/security">Security page</a> for details.
          </p>
          <h2>9. Changes to this policy</h2>
          <p>
            We will post any changes here and update the date above. If changes are significant, we
            will tell schools directly.
          </p>
          <h2>10. Contact us</h2>
          <p>
            Email <a href="mailto:support@edutrack.com">support@edutrack.com</a>, call or WhatsApp
            <a href="https://wa.me/2348158364325">0815 836 4325</a>.
          </p>
        </div>
      </div>
    </section>
  </div>
</template>

<style>
.legal h2 {
  font-size: 26px;
  font-weight: 800;
  letter-spacing: -0.02em;
  margin: 44px 0 0;
}
.legal p,
.legal li {
  font-size: 17px;
  line-height: 1.75;
  color: #4a4641;
}
.legal p {
  margin: 14px 0 0;
}
.legal ul {
  margin: 12px 0 0;
  padding-left: 22px;
}
.legal li {
  margin-top: 6px;
}
</style>
