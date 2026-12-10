<script setup lang="ts">
usePageSeo({
  title: 'About us — EduTrack',
  description:
    'EduTrack is a Nigerian company building school management software for the way Nigerian schools actually run: three terms, many campuses, transfers and tellers, and parents on their phones.',
  path: '/about',
});
</script>

<template>
  <div>
    <section style="padding: 70px 24px 80px">
      <div class="split" style="max-width: 1240px; margin: 0 auto">
        <div>
          <div class="eyebrow">About EduTrack</div>
          <h1 class="h1" style="margin-top: 20px">
            We're building the school office <span class="brick">Nigeria deserves.</span>
          </h1>
          <p class="lead" style="margin-top: 22px; max-width: 560px">
            EduTrack is a Nigerian company making school management software for the way Nigerian
            schools actually run: three terms, many campuses, transfers and tellers, and parents who
            want answers on their phones.
          </p>
        </div>
        <div style="position: relative; height: 500px">
          <div
            style="
              position: absolute;
              left: 10%;
              top: 0;
              width: 80%;
              height: 480px;
              background: #2e7d5b;
              border: 3px solid #252321;
              border-radius: 999px 999px 40px 40px;
              transform: rotate(4deg);
            "
          ></div>
          <NuxtImg
            class="arch"
            src="/images/photos/kids-window.jpg"
            alt="Two pupils on a window ledge balancing books on their heads"
            style="
              position: absolute;
              left: 10%;
              top: 0;
              width: 80%;
              height: 480px;
              object-position: 50% 30%;
            "
            format="webp"
            sizes="xs:100vw sm:100vw md:60vw xl:760px"
            loading="lazy"
          />
          <img
            class="bob"
            src="/images/art/books.svg"
            alt=""
            style="position: absolute; left: 0; bottom: 0; width: 150px; --r: -6deg"
            loading="lazy"
          />
        </div>
      </div>
    </section>

    <!-- STORY -->
    <section style="background: #252321; color: #fcf6ec; padding: 100px 24px">
      <div style="max-width: 900px; margin: 0 auto" class="on-dark">
        <div class="small" style="font-weight: 800; color: #f19e3f; letter-spacing: 0.08em">
          OUR STORY
        </div>
        <h2 class="h2" style="margin-top: 16px">It started with a stack of report cards.</h2>
        <p class="lead" style="margin-top: 26px">
          Every term, in schools across the country, teachers stay up late adding scores with
          calculators. Bursars match bank alerts to children's names in exercise books. Proprietors
          find out who hasn't paid when the term is nearly over. Parents call the office to ask the
          same three questions.
        </p>
        <p class="lead" style="margin-top: 18px">
          The software that existed was either built for schools abroad and bent to fit, or patched
          together from spreadsheets and WhatsApp groups. Neither understood cumulative third-term
          results, transfer proofs, sibling discounts, exeats or a group with campuses in three
          cities.
        </p>
        <p class="lead" style="margin-top: 18px">
          So we built EduTrack from the ground up for Nigerian schools: nursery to SS 3, day and
          boarding, one campus or many. We sat with proprietors, principals, bursars, teachers and
          parents, and built what they asked for.
        </p>
      </div>
    </section>

    <!-- MISSION / VALUES -->
    <section class="sec">
      <div class="wrap">
        <div class="split" style="align-items: flex-start">
          <div>
            <div class="small" style="font-weight: 800; color: #9b403c; letter-spacing: 0.08em">
              OUR MISSION
            </div>
            <h2 class="h2" style="margin-top: 14px">
              Give every school back the hours paperwork takes.
            </h2>
            <p class="lead" style="margin-top: 18px">
              Hours that should go to teaching, to children, and to growing the school.
            </p>
          </div>
          <img
            src="/images/art/school.svg"
            alt=""
            style="width: 100%; max-width: 520px"
            loading="lazy"
          />
        </div>
        <div class="grid4 m-scroll" style="margin-top: 56px">
          <div class="card" style="background: #f3e3cb">
            <div class="h4">Built here, for here</div>
            <p class="body" style="margin-top: 8px">
              Terms, sessions, naira and WAEC grades are the starting point, not an afterthought.
            </p>
          </div>
          <div class="card" style="background: #f19e3f">
            <div class="h4">Honest by default</div>
            <p class="body" style="margin-top: 8px; color: #252321">
              We tell you what EduTrack does today and what it doesn't. No surprises after you sign.
            </p>
          </div>
          <div class="card" style="background: #b9dfc8">
            <div class="h4">People over tickets</div>
            <p class="body" style="margin-top: 8px; color: #252321">
              When you need help, you talk to a person who knows your school.
            </p>
          </div>
          <div class="card">
            <div class="h4">Your data is yours</div>
            <p class="body" style="margin-top: 8px">
              Your school owns its records. We never sell them or use them for anything but running
              your school.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- FOUNDERS NOTE -->
    <section style="padding: 0 24px 100px">
      <div
        class="pop"
        style="
          max-width: 1100px;
          margin: 0 auto;
          background: #fff;
          border-radius: 44px;
          padding: clamp(28px, 6vw, 72px);
          position: relative;
        "
      >
        <img
          class="hide-sm"
          src="/images/art/pencil.svg"
          alt=""
          style="
            position: absolute;
            right: -30px;
            top: -40px;
            width: 150px;
            transform: rotate(-30deg);
          "
          loading="lazy"
        />
        <div class="eyebrow cream">A note from our founders</div>
        <div
          style="
            font-size: clamp(22px, 2.2vw, 28px);
            line-height: 1.5;
            font-weight: 500;
            margin-top: 26px;
            letter-spacing: -0.01em;
          "
        >
          <p style="margin: 0">
            "We grew up in Nigerian schools. We remember the long queues at the bursary, the report
            cards that came back weeks after exams, and the principals who knew every child but
            couldn't find a single file when it mattered.
          </p>
          <p style="margin: 20px 0 0">
            EduTrack is our answer. Not another foreign tool with a Nigerian flag on it, but a
            system that understands how your school really works, from the morning register to the
            third-term promotion list.
          </p>
          <p style="margin: 20px 0 0">
            We're starting with a small group of founding schools, and we'll be with each one
            personally. If you run a school and you're tired of the paperwork, we'd love to show you
            what's possible."
          </p>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 28px; margin-top: 40px">
          <div style="display: flex; align-items: center; gap: 14px">
            <img
              src="/images/art/avatar-1.svg"
              alt=""
              style="width: 64px; height: 64px; border-radius: 50%; border: 3px solid #252321"
              loading="lazy"
            />
            <div>
              <div style="font-weight: 800">[Founder name]</div>
              <div class="small">Co-founder &amp; CEO</div>
            </div>
          </div>
          <div style="display: flex; align-items: center; gap: 14px">
            <img
              src="/images/art/avatar-2.svg"
              alt=""
              style="width: 64px; height: 64px; border-radius: 50%; border: 3px solid #252321"
              loading="lazy"
            />
            <div>
              <div style="font-weight: 800">[Founder name]</div>
              <div class="small">Co-founder &amp; Head of Schools</div>
            </div>
          </div>
          <div style="display: flex; align-items: center; gap: 14px">
            <img
              src="/images/art/avatar-3.svg"
              alt=""
              style="width: 64px; height: 64px; border-radius: 50%; border: 3px solid #252321"
              loading="lazy"
            />
            <div>
              <div style="font-weight: 800">[Founder name]</div>
              <div class="small">Co-founder &amp; CTO</div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- WHERE WE ARE -->
    <section style="padding: 0 24px 100px">
      <div
        class="pop split"
        style="
          max-width: 1240px;
          margin: 0 auto;
          background: #9b403c;
          color: #fff;
          border-radius: 44px;
          padding: clamp(28px, 5vw, 60px);
          box-shadow: 10px 10px 0 #252321;
        "
      >
        <div class="on-dark">
          <div class="eyebrow cream">Where we are</div>
          <h2 class="h2" style="margin-top: 18px">Our first schools go live in January 2027.</h2>
          <p class="lead" style="margin-top: 16px; color: rgba(255, 255, 255, 0.9)">
            We're welcoming a small group of founding schools for the second term of the 2026/2027
            session. Each one gets a dedicated onboarding person, free record import and free staff
            training.
          </p>
          <a class="btn btn-white" href="/contact" style="margin-top: 28px; color: #9b403c"
            >Apply as a founding school</a
          >
        </div>
        <div style="display: flex; flex-direction: column; gap: 16px">
          <div style="background: rgba(0, 0, 0, 0.2); border-radius: 22px; padding: 22px">
            <div style="font-weight: 800; color: #f3e3cb">Talk to us</div>
            <div style="margin-top: 8px; font-size: 18px; font-weight: 700">
              WhatsApp or call 0815 836 4325
            </div>
          </div>
          <div style="background: rgba(0, 0, 0, 0.2); border-radius: 22px; padding: 22px">
            <div style="font-weight: 800; color: #f3e3cb">Email</div>
            <div style="margin-top: 8px; font-size: 18px; font-weight: 700">
              support@edutrack.com
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
