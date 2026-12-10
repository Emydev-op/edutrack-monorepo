<script setup lang="ts">
usePageSeo({
  title: 'Security — EduTrack',
  description:
    'How EduTrack protects your school’s records: data kept separate per school, role-based access, an audit log, sign-in rules and session control.',
  path: '/security',
});
</script>

<template>
  <div>
    <section style="padding: 70px 24px 80px">
      <div class="split" style="max-width: 1240px; margin: 0 auto">
        <div>
          <div class="eyebrow">Security &amp; privacy</div>
          <h1 class="h1" style="margin-top: 20px">
            Your school's records, <span class="brick">locked down.</span>
          </h1>
          <p class="lead" style="margin-top: 22px; max-width: 560px">
            Children's results, family contacts and school finances deserve serious care. Here's how
            EduTrack protects them, and how you stay in control.
          </p>
        </div>
        <div style="display: flex; justify-content: center">
          <img
            class="bob"
            src="/images/art/shield.svg"
            alt=""
            style="width: min(80%, 300px); --r: -4deg"
            loading="lazy"
          />
        </div>
      </div>
    </section>

    <section style="padding: 0 24px 90px">
      <div class="grid3 m-scroll" style="max-width: 1240px; margin: 0 auto">
        <div class="card">
          <div class="h4">Each school kept separate</div>
          <p class="body" style="margin-top: 8px">
            Every school's records live in their own account. One school can never see another
            school's students, staff or money.
          </p>
        </div>
        <div class="card">
          <div class="h4">Access by role</div>
          <p class="body" style="margin-top: 8px">
            Bursars see finance, teachers see their own classes and subjects, house masters see
            their house. Campus admins see only their campus.
          </p>
        </div>
        <div class="card">
          <div class="h4">An audit log of every key action</div>
          <p class="body" style="margin-top: 8px">
            Score changes, payment decisions, result releases and permission changes are recorded
            with who did it and when.
          </p>
        </div>
        <div class="card">
          <div class="h4">Your sign-in rules</div>
          <p class="body" style="margin-top: 8px">
            Set how long an idle session stays open, how many wrong passwords lock an account and
            for how long, and how often passwords must change.
          </p>
        </div>
        <div class="card">
          <div class="h4">See and end sessions</div>
          <p class="body" style="margin-top: 8px">
            Staff can see every device they're signed in on and sign out of the others with one tap.
            A changed password ends other sessions.
          </p>
        </div>
        <div class="card">
          <div class="h4">Leavers switched off instantly</div>
          <p class="body" style="margin-top: 8px">
            Deactivate a staff login in seconds. Their work stays with the school.
          </p>
        </div>
        <div class="card">
          <div class="h4">Results can't be changed quietly</div>
          <p class="body" style="margin-top: 8px">
            Published scores only change through an approved, logged correction.
          </p>
        </div>
        <div class="card">
          <div class="h4">Payments verified by people</div>
          <p class="body" style="margin-top: 8px">
            No payment counts until your bursar has checked it, and every decision is recorded.
          </p>
        </div>
        <div class="card">
          <div class="h4">Support on the record</div>
          <p class="body" style="margin-top: 8px">
            When our support team works in your account to fix an issue you raised, what they do is
            recorded.
          </p>
        </div>
      </div>
    </section>

    <section style="padding: 0 24px 90px">
      <div
        class="pop split"
        style="
          max-width: 1240px;
          margin: 0 auto;
          background: #252321;
          color: #fcf6ec;
          border-radius: 44px;
          padding: clamp(28px, 5vw, 60px);
          box-shadow: 10px 10px 0 #2e7d5b;
        "
      >
        <div class="on-dark">
          <div class="eyebrow">Your data, your school</div>
          <h2 class="h2" style="margin-top: 18px">We don't sell school data. Ever.</h2>
          <p class="lead" style="margin-top: 16px">
            Your school owns its records. We use them only to run EduTrack for you, and we never
            sell them or use them for advertising.
          </p>
        </div>
        <ul class="ticks" style="color: #fcf6ec">
          <li>Parents see only their own children</li>
          <li>Students see only their own records</li>
          <li>If your subscription lapses, nothing is deleted</li>
          <li>Leavers' parents keep read-only access to old results for two years, then it ends</li>
        </ul>
      </div>
    </section>

    <section style="padding: 0 24px 90px">
      <div style="max-width: 900px; margin: 0 auto; text-align: center">
        <h2 class="h2">Have a security question?</h2>
        <p class="lead" style="margin-top: 16px">
          Your board or IT person may want more detail. We're happy to talk it through.
        </p>
        <div
          style="
            display: flex;
            gap: 14px;
            justify-content: center;
            flex-wrap: wrap;
            margin-top: 28px;
          "
        >
          <a class="btn btn-brick" href="mailto:support@edutrack.com">Email support@edutrack.com</a
          ><a class="btn btn-white" href="/privacy">Read our privacy policy</a>
        </div>
      </div>
    </section>
  </div>
</template>
