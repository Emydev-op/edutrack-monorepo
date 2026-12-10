<script setup lang="ts">
definePageMeta({ footerCta: false });
// Draft: kept out of search until it has had a legal review.
usePageSeo({
  title: 'Terms of service — EduTrack',
  description: 'The terms that apply when a school uses EduTrack.',
  path: '/terms',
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
          Terms of service
        </h1>
        <p class="small" style="margin-top: 14px">Last updated: [date]</p>
        <div class="legal">
          <p>
            These terms govern a school's use of EduTrack. By signing up or using EduTrack, the
            school ("you") agrees to them. [Registered company name and address]
          </p>
          <h2>1. The service</h2>
          <p>
            EduTrack is school management software available in a web browser. The features
            available to you depend on your plan, as described on our
            <a href="/pricing">Pricing page</a> and in your quote.
          </p>
          <h2>2. Your account</h2>
          <ul>
            <li>
              You are responsible for who you give access to, and for the roles and permissions you
              assign.
            </li>
            <li>Keep passwords private and switch off access for staff who leave.</li>
            <li>
              You confirm you have the right to enter the information you put into EduTrack,
              including information about students and parents.
            </li>
          </ul>
          <h2>3. Fees and payment</h2>
          <p>
            Fees are set out in your written quote. [Billing period, invoicing and payment terms].
            Some plans include a one-off setup fee. SMS units included in your plan can be topped up
            at the current rate.
          </p>
          <h2>4. Plan limits</h2>
          <p>
            Each plan has limits on students, campuses, staff logins, storage and SMS units. We warn
            you when you reach 90% of your student limit. At 100%, you can't add new students until
            you upgrade.
          </p>
          <h2>5. If your subscription ends</h2>
          <p>
            If your subscription is not renewed, your data is not deleted. Your admins can still
            sign in and view records, but cannot make changes, and teachers, parents and students
            cannot sign in until you renew. [Period after which data may be deleted, and notice
            given]
          </p>
          <h2>6. Your data</h2>
          <p>
            Your school owns its data. We process it only to provide EduTrack to you, as described
            in our <a href="/privacy">Privacy Policy</a>. On Growth and Enterprise plans you can
            export your data at any time.
          </p>
          <h2>7. Acceptable use</h2>
          <p>
            Don't use EduTrack to send spam or unlawful messages, to attempt to access other
            schools' information, or to interfere with the service.
          </p>
          <h2>8. Support and availability</h2>
          <p>
            We provide support by WhatsApp, phone, email and in-app tickets. We work to keep
            EduTrack available at all times, but there may be occasional maintenance or
            interruptions. [Service level commitments, if any]
          </p>
          <h2>9. Liability</h2>
          <p>[Limitation of liability clause, to be drafted by counsel.]</p>
          <h2>10. Ending the agreement</h2>
          <p>[Notice periods, cancellation and refunds.]</p>
          <h2>11. Governing law</h2>
          <p>
            These terms are governed by the laws of the Federal Republic of Nigeria. [Dispute
            resolution and venue]
          </p>
          <h2>12. Contact</h2>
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
