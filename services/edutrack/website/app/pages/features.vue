<script setup lang="ts">
usePageSeo({
  title: 'Features — EduTrack school management software',
  description:
    'Admissions, academics, results and report cards, attendance, fees, parent communication, boarding, multiple campuses and reports. Everything a Nigerian school runs on, in one login.',
  path: '/features',
});
</script>

<template>
  <div>
    <section style="padding: 70px 24px 40px">
      <div class="split" style="max-width: 1240px; margin: 0 auto">
        <div>
          <div class="eyebrow">Features</div>
          <h1 class="h1" style="margin-top: 20px">
            Everything a Nigerian school runs on. <span class="brick">In one login.</span>
          </h1>
          <p class="lead" style="margin-top: 22px; max-width: 560px">
            From the day a parent picks up an admission form to the day their child graduates,
            EduTrack keeps every record, every naira and every result in one place.
          </p>
          <div style="display: flex; gap: 14px; flex-wrap: wrap; margin-top: 30px">
            <a class="btn btn-brick" href="/contact">Book a free demo</a
            ><a class="btn btn-white" href="/pricing">Which plan has what</a>
          </div>
        </div>
        <div class="art" style="position: relative; height: 440px">
          <img
            src="/images/art/school.svg"
            alt=""
            style="position: absolute; left: 0; bottom: 30px; width: 92%"
            loading="lazy"
          />
          <img
            class="bob"
            src="/images/art/report-card.svg"
            alt=""
            style="position: absolute; right: 0; top: 0; width: 150px; --r: 8deg"
            loading="lazy"
          />
          <img
            class="bob"
            src="/images/art/naira.svg"
            alt=""
            style="
              position: absolute;
              left: 10px;
              top: 30px;
              width: 120px;
              --r: -10deg;
              animation-delay: -2s;
            "
            loading="lazy"
          />
        </div>
      </div>
    </section>

    <nav aria-label="Jump to a feature" style="padding: 0 24px 20px">
      <div
        class="fx-nav pop-sm"
        style="
          max-width: 1240px;
          margin: 0 auto;
          background: #fff;
          border-radius: 999px;
          padding: 8px;
          display: flex;
          gap: 2px;
          overflow-x: auto;
          scrollbar-width: none;
        "
      >
        <a href="#admissions">Admissions</a><a href="#academics">Academics</a
        ><a href="#results">Results</a><a href="#attendance">Attendance</a><a href="#fees">Fees</a
        ><a href="#comms">Communication</a><a href="#boarding">Boarding</a
        ><a href="#campuses">Campuses</a><a href="#reports">Reports</a
        ><a href="#control">Control</a>
      </div>
    </nav>

    <!-- ADMISSIONS -->
    <section id="admissions" class="sec mod">
      <div class="wrap split">
        <div>
          <div class="small" style="font-weight: 800; color: #9b403c; letter-spacing: 0.08em">
            01 · ADMISSIONS &amp; STUDENT RECORDS
          </div>
          <h2 class="h2" style="margin-top: 14px">
            From enquiry to admission number, without a single file folder.
          </h2>
          <p class="lead" style="margin-top: 18px">
            Track every applicant through your admission process, and keep one clean record for
            every child from their first day to graduation.
          </p>
          <ul class="ticks" style="margin-top: 26px">
            <li>
              <strong>Admission pipeline:</strong> pending, under review, offer sent, offer
              accepted, admitted
            </li>
            <li>
              <strong>One admission number series</strong> across every campus, so numbers never
              clash
            </li>
            <li><strong>Bulk upload</strong> students and parents from a spreadsheet</li>
            <li>
              <strong>Siblings linked</strong> to the same parent, with sibling discounts applied
              for you
            </li>
            <li>
              <strong>Promotion, repeats, transfers, withdrawals and graduation</strong>, each
              recorded with a date and reason
            </li>
            <li>
              <strong>Leavers' parents keep read-only access</strong> to old results for two years
            </li>
          </ul>
        </div>
        <div class="card" style="padding: 24px">
          <div style="display: flex; justify-content: space-between; align-items: center">
            <div class="h4">Applications · 2026/2027</div>
            <span class="chip" style="color: #24664a">42 this month</span>
          </div>
          <div
            style="
              display: grid;
              grid-template-columns: repeat(4, minmax(0, 1fr));
              gap: 10px;
              margin-top: 18px;
              font-size: 13px;
            "
          >
            <div style="background: #fbf1de; border-radius: 14px; padding: 12px">
              <div style="color: #7a500c; font-weight: 700">Under review</div>
              <div style="font-size: 26px; font-weight: 900">14</div>
            </div>
            <div style="background: #f3e3cb; border-radius: 14px; padding: 12px">
              <div style="color: #9b403c; font-weight: 700">Offer sent</div>
              <div style="font-size: 26px; font-weight: 900">9</div>
            </div>
            <div style="background: #e7f2ec; border-radius: 14px; padding: 12px">
              <div style="color: #24664a; font-weight: 700">Accepted</div>
              <div style="font-size: 26px; font-weight: 900">7</div>
            </div>
            <div style="background: #252321; color: #fcf6ec; border-radius: 14px; padding: 12px">
              <div style="color: #f19e3f; font-weight: 700">Admitted</div>
              <div style="font-size: 26px; font-weight: 900">12</div>
            </div>
          </div>
          <div
            style="
              margin-top: 16px;
              display: flex;
              flex-direction: column;
              gap: 8px;
              font-size: 14px;
            "
          >
            <div
              style="
                display: flex;
                align-items: center;
                gap: 12px;
                padding: 12px;
                border: 2px solid #efe2cc;
                border-radius: 14px;
              "
            >
              <div
                style="
                  width: 34px;
                  height: 34px;
                  border-radius: 50%;
                  background: #f19e3f;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  font-weight: 800;
                "
              >
                AO
              </div>
              <div style="flex: 1">
                <div style="font-weight: 700">Adaeze Okafor</div>
                <div class="small">Applying for JSS 1 · Lekki</div>
              </div>
              <span
                style="
                  background: #e7f2ec;
                  color: #24664a;
                  font-weight: 700;
                  font-size: 12px;
                  border-radius: 999px;
                  padding: 4px 10px;
                "
                >Offer accepted</span
              >
            </div>
            <div
              style="
                display: flex;
                align-items: center;
                gap: 12px;
                padding: 12px;
                border: 2px solid #efe2cc;
                border-radius: 14px;
              "
            >
              <div
                style="
                  width: 34px;
                  height: 34px;
                  border-radius: 50%;
                  background: #b9dfc8;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  font-weight: 800;
                "
              >
                MB
              </div>
              <div style="flex: 1">
                <div style="font-weight: 700">Musa Bello</div>
                <div class="small">Applying for Primary 3 · Ikeja</div>
              </div>
              <span
                style="
                  background: #fbf1de;
                  color: #7a500c;
                  font-weight: 700;
                  font-size: 12px;
                  border-radius: 999px;
                  padding: 4px 10px;
                "
                >Under review</span
              >
            </div>
            <div
              style="
                display: flex;
                align-items: center;
                gap: 12px;
                padding: 12px;
                border: 2px solid #efe2cc;
                border-radius: 14px;
              "
            >
              <div
                style="
                  width: 34px;
                  height: 34px;
                  border-radius: 50%;
                  background: #f3e3cb;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  font-weight: 800;
                "
              >
                TE
              </div>
              <div style="flex: 1">
                <div style="font-weight: 700">Tamuno Ekine</div>
                <div class="small">Applying for Nursery 1 · Ajah</div>
              </div>
              <span
                style="
                  background: #f3e3cb;
                  color: #9b403c;
                  font-weight: 700;
                  font-size: 12px;
                  border-radius: 999px;
                  padding: 4px 10px;
                "
                >Offer sent</span
              >
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ACADEMICS -->
    <section
      id="academics"
      class="mod"
      style="
        background: #f3e3cb;
        border-top: 3px solid #252321;
        border-bottom: 3px solid #252321;
        padding: 96px 0;
      "
    >
      <div class="wrap">
        <div class="small" style="font-weight: 800; color: #9b403c; letter-spacing: 0.08em">
          02 · ACADEMICS &amp; TEACHING
        </div>
        <div
          style="
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
            gap: 24px;
            flex-wrap: wrap;
            margin-top: 14px;
          "
        >
          <h2 class="h2" style="max-width: 760px">Set your school up the way it actually runs.</h2>
          <img
            src="/images/art/chalkboard.svg"
            alt=""
            style="width: 170px; transform: rotate(-5deg)"
            loading="lazy"
          />
        </div>
        <div class="grid3 m-scroll" style="margin-top: 44px">
          <div class="card">
            <div class="h4">Sections, levels and arms</div>
            <p class="body" style="margin-top: 10px">
              Nursery, primary, junior and senior secondary, each with its own levels and arms like
              JSS 1A, 1B and 1C.
            </p>
          </div>
          <div class="card">
            <div class="h4">Subjects per section</div>
            <p class="body" style="margin-top: 10px">
              Primary offers Verbal Reasoning; SS 2 Science offers Physics and SS 2 Art offers
              Literature. Each arm gets its own curriculum.
            </p>
          </div>
          <div class="card">
            <div class="h4">Teachers and co-teachers</div>
            <p class="body" style="margin-top: 10px">
              Assign subject teachers, class teachers and co-teachers. Each teacher sees only the
              classes and subjects they teach.
            </p>
          </div>
          <div class="card">
            <div class="h4">Clash-free timetable</div>
            <p class="body" style="margin-top: 10px">
              Build the timetable with lessons per week for each level. EduTrack warns you before a
              teacher or room is double-booked.
            </p>
          </div>
          <div class="card">
            <div class="h4">Lesson notes with approval</div>
            <p class="body" style="margin-top: 10px">
              Teachers submit weekly lesson notes; HODs or the head approve or send them back with
              comments. No more paper piles on Monday.
            </p>
          </div>
          <div class="card">
            <div class="h4">Homework and class materials</div>
            <p class="body" style="margin-top: 10px">
              Set homework with due dates, collect submissions and return marks. Parents of younger
              pupils can upload work for them.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- RESULTS -->
    <section id="results" class="sec mod">
      <div class="wrap split" style="align-items: flex-start">
        <div>
          <div class="small" style="font-weight: 800; color: #9b403c; letter-spacing: 0.08em">
            03 · RESULTS &amp; REPORT CARDS
          </div>
          <h2 class="h2" style="margin-top: 14px">The end of result-computation week.</h2>
          <p class="lead" style="margin-top: 18px">
            Teachers enter scores once. EduTrack totals, grades, ranks and builds the report card,
            and parents get it the same day you approve it.
          </p>
          <NuxtImg
            class="arch"
            src="/images/photos/kids-window.jpg"
            alt="Two pupils on a window ledge balancing books on their heads"
            style="
              width: 100%;
              max-width: 420px;
              height: 420px;
              margin-top: 34px;
              object-position: 50% 30%;
            "
            format="webp"
            sizes="xs:100vw sm:100vw md:60vw xl:760px"
            loading="lazy"
          />
        </div>
        <div style="display: flex; flex-direction: column; gap: 18px">
          <div class="card" style="padding: 24px">
            <div class="h4">Your grading scheme, per section</div>
            <p class="body" style="margin-top: 8px">
              Set the CA and exam weights for each section (for example 2 CAs of 20 and an exam of
              60). Use WAEC-style A1 to F9 for seniors and your own bands for juniors.
            </p>
          </div>
          <div class="card" style="padding: 24px">
            <div class="h4">Positions, or none at all</div>
            <p class="body" style="margin-top: 8px">
              Show class positions, subject positions or both. Ties share a position. Switch
              positions off for sections that don't use them.
            </p>
          </div>
          <div class="card" style="padding: 24px">
            <div class="h4">Teacher → HOD → head approval</div>
            <p class="body" style="margin-top: 8px">
              Score sheets go through review before they're published. Teachers can recall a sheet
              before it's reviewed. After publishing, any change needs an approved correction, and
              every correction is logged.
            </p>
          </div>
          <div class="card" style="padding: 24px">
            <div class="h4">Absent and exempted, handled</div>
            <p class="body" style="margin-top: 8px">
              Mark a student ABS or EXM for an assessment, so a missed test doesn't silently become
              a zero.
            </p>
          </div>
          <div class="card" style="padding: 24px">
            <div class="h4">Cumulative third term and promotion</div>
            <p class="body" style="margin-top: 8px">
              Third-term report cards show the annual average. EduTrack suggests promote or repeat
              from your rule (minimum average plus must-pass subjects), and you can override it with
              a reason.
            </p>
          </div>
          <div class="card" style="padding: 24px; background: #b9dfc8">
            <div class="h4">Nursery report cards</div>
            <p class="body" style="margin-top: 8px; color: #252321">
              Ratings per learning area instead of scores, class teacher comments, height and
              weight, and the head teacher's remark.
            </p>
          </div>
          <div class="card" style="padding: 24px; background: #252321; color: #fcf6ec">
            <div class="h4">Hold results when you need to</div>
            <p style="margin: 8px 0 0; line-height: 1.65; opacity: 0.82">
              Hold a single child's result, or switch on fee holds so parents with balances see
              "Results on hold, contact the school". Release any child at any time.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- ATTENDANCE -->
    <section id="attendance" class="mod" style="padding: 0 24px 96px">
      <div
        class="pop split"
        style="
          max-width: 1240px;
          margin: 0 auto;
          background: #fff;
          border-radius: 44px;
          padding: clamp(28px, 5vw, 60px);
        "
      >
        <div>
          <div class="small" style="font-weight: 800; color: #9b403c; letter-spacing: 0.08em">
            04 · ATTENDANCE
          </div>
          <h2 class="h2" style="margin-top: 14px; font-size: clamp(34px, 4vw, 56px)">
            The register, taken in a minute.
          </h2>
          <ul class="ticks" style="margin-top: 24px">
            <li>Class teachers mark present, absent or late from their phone</li>
            <li>Parents see absences the same day in their portal</li>
            <li>Corrections allowed for five days, then the register locks</li>
            <li>Attendance totals print on the report card automatically</li>
            <li>See which classes haven't marked the register yet</li>
          </ul>
        </div>
        <div style="display: flex; justify-content: center">
          <img
            src="/images/art/clipboard.svg"
            alt=""
            style="width: min(70%, 260px)"
            loading="lazy"
          />
        </div>
      </div>
    </section>

    <!-- FEES -->
    <section
      id="fees"
      class="mod"
      style="
        background: #9b403c;
        color: #fff;
        border-top: 3px solid #252321;
        border-bottom: 3px solid #252321;
        padding: 100px 0;
      "
    >
      <div class="wrap">
        <div class="split">
          <div class="on-dark">
            <div class="small" style="font-weight: 800; color: #f3e3cb; letter-spacing: 0.08em">
              05 · FEES &amp; FINANCE
            </div>
            <h2 class="h2" style="margin-top: 14px">
              Every naira invoiced, paid, verified and receipted.
            </h2>
            <p class="lead" style="margin-top: 18px; color: rgba(255, 255, 255, 0.9)">
              Your bursar stops being a debt collector. Parents always know what they owe, and you
              always know what came in.
            </p>
          </div>
          <img
            class="bob"
            src="/images/art/naira.svg"
            alt=""
            style="width: 200px; max-width: 200px; --r: 6deg"
            loading="lazy"
          />
        </div>
        <div class="grid3 m-scroll" style="margin-top: 50px">
          <div class="card" style="color: #252321">
            <div class="h4">Term invoices in one click</div>
            <p class="body" style="margin-top: 8px">
              Set fee items per class once: tuition, books, uniform, optional bus or lunch. Generate
              every student's invoice for the term in one go.
            </p>
          </div>
          <div class="card" style="color: #252321">
            <div class="h4">Discounts and scholarships</div>
            <p class="body" style="margin-top: 8px">
              Sibling discounts, staff-child discounts and scholarships, applied automatically and
              shown on the invoice.
            </p>
          </div>
          <div class="card" style="color: #252321">
            <div class="h4">Installments</div>
            <p class="body" style="margin-top: 8px">
              Split a term's fees into installments with their own due dates, and remind parents
              before each one.
            </p>
          </div>
          <div class="card" style="color: #252321">
            <div class="h4">Transfer proof, verified</div>
            <p class="body" style="margin-top: 8px">
              Parents pay into your school account and upload proof. Your bursar checks it against
              the bank statement and confirms or rejects it with a reason.
            </p>
          </div>
          <div class="card" style="color: #252321">
            <div class="h4">Receipts, automatically</div>
            <p class="body" style="margin-top: 8px">
              Verified payments and recorded cash payments produce a numbered PDF receipt that
              parents can download any time.
            </p>
          </div>
          <div class="card" style="color: #252321">
            <div class="h4">Reminders that work</div>
            <p class="body" style="margin-top: 8px">
              Automatic reminders when invoices go out, before due dates and when fees are overdue,
              by email and SMS.
            </p>
          </div>
          <div class="card" style="color: #252321">
            <div class="h4">Boarding and mid-term changes</div>
            <p class="body" style="margin-top: 8px">
              Boarding fees by hostel or gender, and fair billing when a day student becomes a
              boarder mid-term.
            </p>
          </div>
          <div class="card" style="color: #252321">
            <div class="h4">Refunds and extra charges</div>
            <p class="body" style="margin-top: 8px">
              Raise one-off invoices for excursions or damages, and record refunds with a full
              trail.
            </p>
          </div>
          <div class="card" style="color: #252321">
            <div class="h4">Expenses and cash book</div>
            <p class="body" style="margin-top: 8px">
              Record what the school spends, and see income against expenditure and a running cash
              book.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- COMMS -->
    <section id="comms" class="sec mod">
      <div class="wrap split">
        <div style="position: relative; min-height: 360px">
          <NuxtImg
            class="arch"
            src="/images/photos/parent-phone.jpg"
            alt="A mother smiling at her phone"
            style="width: 78%; height: 460px; object-position: 45% 40%"
            format="webp"
            sizes="xs:100vw sm:100vw md:60vw xl:760px"
            loading="lazy"
          />
          <img
            class="bob"
            src="/images/art/megaphone.svg"
            alt=""
            style="position: absolute; right: 0; bottom: 30px; width: 170px; --r: -6deg"
            loading="lazy"
          />
        </div>
        <div>
          <div class="small" style="font-weight: 800; color: #9b403c; letter-spacing: 0.08em">
            06 · PARENTS &amp; COMMUNICATION
          </div>
          <h2 class="h2" style="margin-top: 14px">Fewer calls to the office. Happier parents.</h2>
          <ul class="ticks" style="margin-top: 26px">
            <li>
              <strong>Parent portal:</strong> results, invoices, receipts, attendance and homework
              for every child
            </li>
            <li>
              <strong>One login across schools:</strong> a parent with children in two EduTrack
              schools uses one phone number
            </li>
            <li>
              <strong>Announcements</strong> to the whole school, a class, a section, staff, or
              named people
            </li>
            <li>
              <strong>Bulk SMS</strong> from your school's own sender ID, with SMS units included in
              your plan and top-ups when you need more
            </li>
            <li>
              <strong>Parent–teacher chat</strong> limited to the child's own teachers, plus a
              shared school inbox for the office
            </li>
            <li><strong>Quiet hours</strong> so nobody gets a school message at midnight</li>
            <li><strong>Delivery reports</strong> showing who got which message</li>
          </ul>
        </div>
      </div>
    </section>

    <!-- BOARDING -->
    <section
      id="boarding"
      class="mod"
      style="background: #252321; color: #fcf6ec; padding: 100px 0"
    >
      <div class="wrap">
        <div
          style="
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
            gap: 24px;
            flex-wrap: wrap;
          "
        >
          <div class="on-dark" style="max-width: 720px">
            <div class="small" style="font-weight: 800; color: #f19e3f; letter-spacing: 0.08em">
              07 · BOARDING HOUSE
            </div>
            <h2 class="h2" style="margin-top: 14px">Know where every boarder is, at every hour.</h2>
            <p class="lead" style="margin-top: 18px">
              Built with house masters and matrons in mind, and run from the same staff workspace
              your teachers use.
            </p>
          </div>
          <img src="/images/art/bunkbed.svg" alt="" style="width: 170px" loading="lazy" />
        </div>
        <div class="grid4 m-scroll" style="margin-top: 48px">
          <div style="border: 2px solid #3a3734; border-radius: 24px; padding: 24px">
            <div class="h4 orange">Hostels to beds</div>
            <p class="body" style="margin-top: 8px; color: rgba(252, 246, 236, 0.8)">
              Hostels, floors, rooms and beds, with a room generator and warnings when a room is
              overfull.
            </p>
          </div>
          <div style="border: 2px solid #3a3734; border-radius: 24px; padding: 24px">
            <div class="h4 orange">Exeats</div>
            <p class="body" style="margin-top: 8px; color: rgba(252, 246, 236, 0.8)">
              House masters approve exeats, the head can override, and only approved pickup people
              can collect a child.
            </p>
          </div>
          <div style="border: 2px solid #3a3734; border-radius: 24px; padding: 24px">
            <div class="h4 orange">Gate and visitors</div>
            <p class="body" style="margin-top: 8px; color: rgba(252, 246, 236, 0.8)">
              Sign students out and back in at the gate, and log every visitor on visiting days.
            </p>
          </div>
          <div style="border: 2px solid #3a3734; border-radius: 24px; padding: 24px">
            <div class="h4 orange">Roll calls</div>
            <p class="body" style="margin-top: 8px; color: rgba(252, 246, 236, 0.8)">
              Morning, prep and night roll calls by house, so a missing child is noticed in minutes.
            </p>
          </div>
          <div style="border: 2px solid #3a3734; border-radius: 24px; padding: 24px">
            <div class="h4 orange">Sick bay</div>
            <p class="body" style="margin-top: 8px; color: rgba(252, 246, 236, 0.8)">
              Record visits, treatment and discharge. Parents are alerted automatically.
            </p>
          </div>
          <div style="border: 2px solid #3a3734; border-radius: 24px; padding: 24px">
            <div class="h4 orange">Incidents</div>
            <p class="body" style="margin-top: 8px; color: rgba(252, 246, 236, 0.8)">
              Log incidents and follow-up actions with a clear trail.
            </p>
          </div>
          <div style="border: 2px solid #3a3734; border-radius: 24px; padding: 24px">
            <div class="h4 orange">Property</div>
            <p class="body" style="margin-top: 8px; color: rgba(252, 246, 236, 0.8)">
              Check items in at resumption and out at vacation. Fewer missing buckets.
            </p>
          </div>
          <div style="border: 2px solid #3a3734; border-radius: 24px; padding: 24px">
            <div class="h4 orange">Parent alerts</div>
            <p class="body" style="margin-top: 8px; color: rgba(252, 246, 236, 0.8)">
              Parents are told about exeat decisions, gate sign-outs, missed roll calls and sick bay
              visits, in the portal and by email.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- CAMPUSES -->
    <section id="campuses" class="sec mod">
      <div class="wrap split">
        <div>
          <div class="small" style="font-weight: 800; color: #9b403c; letter-spacing: 0.08em">
            08 · CAMPUSES &amp; SCHOOL GROUPS
          </div>
          <h2 class="h2" style="margin-top: 14px">
            One campus or twelve. One group or one school.
          </h2>
          <p class="lead" style="margin-top: 18px">
            EduTrack is built as Group → School → Campus, so a proprietor with several schools sees
            everything, and each head sees only theirs.
          </p>
          <ul class="ticks" style="margin-top: 26px">
            <li>Each campus has its own sections, calendar and (if you like) its own branding</li>
            <li>Campus admins see and manage only their campus</li>
            <li>
              Promote Primary 6 at one campus into JSS 1 at another, keeping the admission number
            </li>
            <li>
              Group dashboard across every school, shared templates, group announcements and one
              bill
            </li>
          </ul>
        </div>
        <div class="card" style="padding: 28px; background: #f3e3cb">
          <div
            style="
              display: flex;
              flex-direction: column;
              align-items: center;
              gap: 14px;
              font-weight: 700;
            "
          >
            <div
              class="pop-sm"
              style="background: #252321; color: #fcf6ec; border-radius: 18px; padding: 14px 22px"
            >
              Bright Future Schools Group
            </div>
            <div style="width: 3px; height: 22px; background: #252321"></div>
            <div style="display: flex; gap: 14px; flex-wrap: wrap; justify-content: center">
              <div
                class="pop-sm"
                style="background: #9b403c; color: #fff; border-radius: 16px; padding: 12px 18px"
              >
                Bright Future College
              </div>
              <div
                class="pop-sm"
                style="background: #9b403c; color: #fff; border-radius: 16px; padding: 12px 18px"
              >
                Bright Future Primary
              </div>
            </div>
            <div style="width: 3px; height: 22px; background: #252321"></div>
            <div
              style="
                display: flex;
                gap: 10px;
                flex-wrap: wrap;
                justify-content: center;
                font-size: 14px;
              "
            >
              <div class="pop-sm" style="background: #fff; border-radius: 999px; padding: 9px 16px">
                Lekki campus
              </div>
              <div class="pop-sm" style="background: #fff; border-radius: 999px; padding: 9px 16px">
                Ikeja campus
              </div>
              <div class="pop-sm" style="background: #fff; border-radius: 999px; padding: 9px 16px">
                Ajah campus
              </div>
              <div class="pop-sm" style="background: #fff; border-radius: 999px; padding: 9px 16px">
                Abuja campus
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- REPORTS -->
    <section id="reports" class="mod" style="padding: 0 24px 96px">
      <div
        class="pop"
        style="
          max-width: 1240px;
          margin: 0 auto;
          background: #f19e3f;
          border-radius: 44px;
          padding: clamp(28px, 5vw, 60px);
        "
      >
        <div class="split">
          <div>
            <div class="small" style="font-weight: 800; letter-spacing: 0.08em">
              09 · DASHBOARDS &amp; REPORTS
            </div>
            <h2 class="h2" style="margin-top: 14px">16 reports your board will actually read.</h2>
            <p class="lead" style="margin-top: 18px; color: #252321">
              Filter by session, term, campus and class. Download any of them for your accountant or
              board meeting.
            </p>
          </div>
          <img
            src="/images/art/chart.svg"
            alt=""
            style="width: 240px; max-width: 240px"
            loading="lazy"
          />
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 10px; margin-top: 36px">
          <span
            class="pop-sm"
            style="background: #fff; border-radius: 999px; padding: 10px 16px; font-weight: 600"
            >Fee collection</span
          ><span
            class="pop-sm"
            style="background: #fff; border-radius: 999px; padding: 10px 16px; font-weight: 600"
            >Outstanding fees</span
          ><span
            class="pop-sm"
            style="background: #fff; border-radius: 999px; padding: 10px 16px; font-weight: 600"
            >Income vs expenditure</span
          ><span
            class="pop-sm"
            style="background: #fff; border-radius: 999px; padding: 10px 16px; font-weight: 600"
            >Cash book</span
          ><span
            class="pop-sm"
            style="background: #fff; border-radius: 999px; padding: 10px 16px; font-weight: 600"
            >Payments</span
          ><span
            class="pop-sm"
            style="background: #fff; border-radius: 999px; padding: 10px 16px; font-weight: 600"
            >Discounts given</span
          ><span
            class="pop-sm"
            style="background: #fff; border-radius: 999px; padding: 10px 16px; font-weight: 600"
            >Result completion</span
          ><span
            class="pop-sm"
            style="background: #fff; border-radius: 999px; padding: 10px 16px; font-weight: 600"
            >Subject performance</span
          ><span
            class="pop-sm"
            style="background: #fff; border-radius: 999px; padding: 10px 16px; font-weight: 600"
            >Grade distribution</span
          ><span
            class="pop-sm"
            style="background: #fff; border-radius: 999px; padding: 10px 16px; font-weight: 600"
            >Enrolment</span
          ><span
            class="pop-sm"
            style="background: #fff; border-radius: 999px; padding: 10px 16px; font-weight: 600"
            >Attendance</span
          ><span
            class="pop-sm"
            style="background: #fff; border-radius: 999px; padding: 10px 16px; font-weight: 600"
            >Admissions</span
          ><span
            class="pop-sm"
            style="background: #fff; border-radius: 999px; padding: 10px 16px; font-weight: 600"
            >Student movements</span
          ><span
            class="pop-sm"
            style="background: #fff; border-radius: 999px; padding: 10px 16px; font-weight: 600"
            >Staff</span
          ><span
            class="pop-sm"
            style="background: #fff; border-radius: 999px; padding: 10px 16px; font-weight: 600"
            >Teacher workload</span
          ><span
            class="pop-sm"
            style="background: #fff; border-radius: 999px; padding: 10px 16px; font-weight: 600"
            >Message delivery</span
          >
        </div>
      </div>
    </section>

    <!-- CONTROL -->
    <section id="control" class="mod" style="padding: 0 24px 110px">
      <div style="max-width: 1240px; margin: 0 auto">
        <div class="small" style="font-weight: 800; color: #9b403c; letter-spacing: 0.08em">
          10 · SETUP, STAFF &amp; CONTROL
        </div>
        <h2 class="h2" style="margin-top: 14px; max-width: 820px">
          You stay in charge of who sees what.
        </h2>
        <div class="grid3 m-scroll" style="margin-top: 44px">
          <div class="card">
            <img src="/images/art/calendar.svg" alt="" style="width: 70px" loading="lazy" />
            <div class="h4" style="margin-top: 14px">Guided setup</div>
            <p class="body" style="margin-top: 8px">
              A setup wizard takes you from school details to sessions, classes, subjects and fees.
              The Setup Center shows what's left before you go live.
            </p>
          </div>
          <div class="card">
            <img src="/images/art/shield.svg" alt="" style="width: 66px" loading="lazy" />
            <div class="h4" style="margin-top: 14px">Roles and permissions</div>
            <p class="body" style="margin-top: 8px">
              Principal, bursar, HOD, class teacher, house master: give each person exactly the
              access their job needs.
            </p>
          </div>
          <div class="card">
            <img src="/images/art/avatar-2.svg" alt="" style="width: 62px" loading="lazy" />
            <div class="h4" style="margin-top: 14px">Staff records and organogram</div>
            <p class="body" style="margin-top: 8px">
              Staff profiles, departments and HODs, and a clear chart of who reports to whom.
            </p>
          </div>
          <div class="card">
            <img src="/images/art/report-card.svg" alt="" style="width: 72px" loading="lazy" />
            <div class="h4" style="margin-top: 14px">Audit log</div>
            <p class="body" style="margin-top: 8px">
              Every important action is recorded with who did it and when, so disputes end quickly.
            </p>
          </div>
          <div class="card">
            <img src="/images/art/schoolbag.svg" alt="" style="width: 64px" loading="lazy" />
            <div class="h4" style="margin-top: 14px">Your crest, your colours</div>
            <p class="body" style="margin-top: 8px">
              Your logo and colours on every portal, report card and receipt, at your school's own
              web address.
            </p>
          </div>
          <div class="card">
            <img src="/images/art/phone-chat.svg" alt="" style="width: 56px" loading="lazy" />
            <div class="h4" style="margin-top: 14px">Support inside the app</div>
            <p class="body" style="margin-top: 8px">
              Open a ticket from your dashboard, or reach us on WhatsApp, phone or email.
            </p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style>
.fx-nav a {
  display: block;
  padding: 10px 16px;
  border-radius: 999px;
  color: #252321;
  font-weight: 600;
  font-size: 15px;
  white-space: nowrap;
}
.fx-nav a:hover {
  background: #f3e3cb;
}
.mod {
  scroll-margin-top: 30px;
}
</style>
