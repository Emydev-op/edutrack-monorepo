<script setup lang="ts">
usePageSeo({
  title: 'Who it’s for — EduTrack',
  description:
    'What EduTrack changes for school owners, principals, bursars, teachers and HODs, parents, students and boarding staff.',
  path: '/solutions',
});
</script>

<template>
  <div>
    <section style="padding: 70px 24px 60px">
      <div style="max-width: 1240px; margin: 0 auto; text-align: center">
        <div class="eyebrow">Who it's for</div>
        <h1 class="h1" style="margin: 20px auto 0; max-width: 980px">
          One system. <span class="brick">Seven people</span> whose day gets easier.
        </h1>
        <p class="lead" style="margin: 22px auto 0; max-width: 680px">
          EduTrack isn't only for the school office. Pick your role and see what changes for you on
          Monday morning.
        </p>
        <div
          style="
            display: flex;
            flex-wrap: wrap;
            gap: 10px;
            justify-content: center;
            margin-top: 32px;
          "
        >
          <a
            class="pop-sm"
            href="#owners"
            style="
              background: #9b403c;
              color: #fff;
              border-radius: 999px;
              padding: 11px 18px;
              font-weight: 700;
            "
            >Proprietors</a
          >
          <a
            class="pop-sm"
            href="#principals"
            style="
              background: #fff;
              color: #252321;
              border-radius: 999px;
              padding: 11px 18px;
              font-weight: 700;
            "
            >Principals &amp; admins</a
          >
          <a
            class="pop-sm"
            href="#bursars"
            style="
              background: #f19e3f;
              color: #252321;
              border-radius: 999px;
              padding: 11px 18px;
              font-weight: 700;
            "
            >Bursars</a
          >
          <a
            class="pop-sm"
            href="#teachers"
            style="
              background: #fff;
              color: #252321;
              border-radius: 999px;
              padding: 11px 18px;
              font-weight: 700;
            "
            >Teachers &amp; HODs</a
          >
          <a
            class="pop-sm"
            href="#parents"
            style="
              background: #f3e3cb;
              color: #252321;
              border-radius: 999px;
              padding: 11px 18px;
              font-weight: 700;
            "
            >Parents</a
          >
          <a
            class="pop-sm"
            href="#students"
            style="
              background: #2e7d5b;
              color: #fff;
              border-radius: 999px;
              padding: 11px 18px;
              font-weight: 700;
            "
            >Students</a
          >
          <a
            class="pop-sm"
            href="#boarding"
            style="
              background: #252321;
              color: #fcf6ec;
              border-radius: 999px;
              padding: 11px 18px;
              font-weight: 700;
            "
            >Boarding staff</a
          >
        </div>
      </div>
    </section>

    <!-- OWNERS -->
    <section id="owners" class="role" style="padding: 0 24px 90px">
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
          <div class="eyebrow cream">Proprietors &amp; school owners</div>
          <h2 class="h2" style="margin-top: 18px">See your whole school without standing in it.</h2>
          <p class="lead" style="margin-top: 16px; color: rgba(255, 255, 255, 0.9)">
            You built the school. You shouldn't need to call three people to know how it's doing.
          </p>
          <div class="pg">
            <div style="background: rgba(0, 0, 0, 0.18)">
              <div class="k" style="color: #f3e3cb">Before</div>
              <p style="margin: 8px 0 0; line-height: 1.55">
                You find out about unpaid fees at the end of term, from a handwritten list.
              </p>
            </div>
            <div style="background: #fff; color: #252321; border: 3px solid #252321">
              <div class="k" style="color: #24664a">With EduTrack</div>
              <p style="margin: 8px 0 0; line-height: 1.55">
                Collections, debtors and expenses on your phone, live, for every campus.
              </p>
            </div>
            <div style="background: rgba(0, 0, 0, 0.18)">
              <div class="k" style="color: #f3e3cb">Before</div>
              <p style="margin: 8px 0 0; line-height: 1.55">
                Records leave when a staff member leaves.
              </p>
            </div>
            <div style="background: #fff; color: #252321; border: 3px solid #252321">
              <div class="k" style="color: #24664a">With EduTrack</div>
              <p style="margin: 8px 0 0; line-height: 1.55">
                Everything lives in the school's account, with an audit log of who changed what.
              </p>
            </div>
          </div>
        </div>
        <div style="position: relative; min-height: 420px">
          <NuxtImg
            class="arch"
            src="/images/photos/classroom-wide.jpg"
            alt="A full classroom of secondary school students"
            style="width: 100%; height: 440px; object-position: 50% 45%"
            format="webp"
            sizes="xs:100vw sm:100vw md:60vw xl:760px"
            loading="lazy"
          />
          <img
            class="bob"
            src="/images/art/chart.svg"
            alt=""
            style="position: absolute; left: -14px; bottom: -14px; width: 170px; --r: -5deg"
            loading="lazy"
          />
        </div>
      </div>
    </section>

    <!-- PRINCIPALS -->
    <section id="principals" class="role sec" style="padding-top: 0">
      <div class="wrap split">
        <div style="position: relative; min-height: 400px">
          <div
            style="
              position: absolute;
              left: 8%;
              top: 0;
              width: 76%;
              height: 400px;
              background: #f19e3f;
              border: 3px solid #252321;
              border-radius: 999px 999px 36px 36px;
              transform: rotate(-4deg);
            "
          ></div>
          <NuxtImg
            class="arch"
            src="/images/photos/teacher-class.jpg"
            alt="A teacher reading with her pupils"
            style="
              position: absolute;
              left: 8%;
              top: 0;
              width: 76%;
              height: 400px;
              object-position: 30% 50%;
            "
            format="webp"
            sizes="xs:100vw sm:100vw md:60vw xl:760px"
            loading="lazy"
          />
        </div>
        <div>
          <div class="eyebrow cream">Principals, head teachers &amp; admins</div>
          <h2 class="h2" style="margin-top: 18px">Run the academic year from one screen.</h2>
          <ul class="ticks" style="margin-top: 24px">
            <li>A setup wizard for sessions, terms, classes, subjects and grading</li>
            <li>A timetable that warns you about clashes before they happen</li>
            <li>Approve results and lesson notes; see which teachers are behind</li>
            <li>Admissions pipeline, promotion, transfers and graduation</li>
            <li>Announcements to the whole school, one class or named parents</li>
            <li>Give each staff member only the access their role needs</li>
          </ul>
        </div>
      </div>
    </section>

    <!-- BURSARS -->
    <section
      id="bursars"
      class="role"
      style="
        background: #f19e3f;
        border-top: 3px solid #252321;
        border-bottom: 3px solid #252321;
        padding: 96px 0;
      "
    >
      <div class="wrap split">
        <div>
          <div class="eyebrow white">Bursars &amp; accounts</div>
          <h2 class="h2" style="margin-top: 18px">Close the term with books that balance.</h2>
          <p class="lead" style="margin-top: 16px; color: #252321">
            No more matching bank alerts to children's names in a notebook.
          </p>
          <ul class="ticks" style="margin-top: 24px">
            <li>Every student's term invoice generated in one click</li>
            <li>Transfer proofs uploaded by parents, waiting in one queue for you</li>
            <li>Confirm or reject with a reason; receipts are sent automatically</li>
            <li>Installments, discounts, scholarships, refunds and one-off charges</li>
            <li>Expenses, cash book and income against expenditure</li>
            <li>Reminders go out on their own, so you stop calling parents</li>
          </ul>
        </div>
        <div class="card" style="padding: 24px">
          <div style="display: flex; justify-content: space-between; align-items: center">
            <div class="h4">Payments to verify</div>
            <span class="chip" style="color: #7a500c">6 waiting</span>
          </div>
          <div
            style="
              margin-top: 14px;
              display: flex;
              flex-direction: column;
              gap: 10px;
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
              <div style="flex: 1">
                <div style="font-weight: 700">Mrs Nwosu · for Ebuka (JSS 3)</div>
                <div class="small">Transfer · GTBank · proof attached</div>
              </div>
              <div style="font-weight: 800">₦185,000</div>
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
              <div style="flex: 1">
                <div style="font-weight: 700">Mr Yusuf · for Aisha (Pry 4)</div>
                <div class="small">Transfer · Access · proof attached</div>
              </div>
              <div style="font-weight: 800">₦92,500</div>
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
              <div style="flex: 1">
                <div style="font-weight: 700">Mrs Adeyemi · for Tolu (SS 2)</div>
                <div class="small">Cash · recorded at the office</div>
              </div>
              <div style="font-weight: 800">₦60,000</div>
            </div>
          </div>
          <div style="display: flex; gap: 10px; margin-top: 16px">
            <span
              style="
                flex: 1;
                text-align: center;
                background: #2e7d5b;
                color: #fff;
                border: 2px solid #252321;
                border-radius: 999px;
                padding: 11px;
                font-weight: 700;
              "
              >Confirm</span
            ><span
              style="
                flex: 1;
                text-align: center;
                background: #fff;
                border: 2px solid #252321;
                border-radius: 999px;
                padding: 11px;
                font-weight: 700;
              "
              >Reject with reason</span
            >
          </div>
        </div>
      </div>
    </section>

    <!-- TEACHERS -->
    <section id="teachers" class="role sec">
      <div class="wrap split">
        <div>
          <div class="eyebrow cream">Teachers, class teachers &amp; HODs</div>
          <h2 class="h2" style="margin-top: 18px">Less paperwork. More teaching.</h2>
          <p class="lead" style="margin-top: 16px">
            The Teacher Workspace works on the phone in their pocket. Nothing to install.
          </p>
          <ul class="ticks" style="margin-top: 24px">
            <li>Mark the register in under a minute</li>
            <li>Enter CA and exam scores; totals, grades and positions calculate themselves</li>
            <li>Write report card comments for the whole class in one place</li>
            <li>Submit lesson notes and get approval or feedback from the HOD</li>
            <li>Set homework, collect submissions and share class materials</li>
            <li>Message parents without giving out a personal number</li>
            <li>HODs review score sheets and lesson notes for their department</li>
          </ul>
        </div>
        <div style="position: relative; min-height: 440px">
          <div class="card" style="padding: 22px; max-width: 420px; margin-left: auto">
            <div style="display: flex; justify-content: space-between; align-items: center">
              <div>
                <div class="h4">JSS 2B · Mathematics</div>
                <div class="small">First term score sheet</div>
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
                >Draft</span
              >
            </div>
            <div
              style="
                display: grid;
                grid-template-columns: 2fr 1fr 1fr 1fr 1fr;
                gap: 6px;
                margin-top: 14px;
                font-size: 11px;
                font-weight: 700;
                color: #68635d;
              "
            >
              <span>STUDENT</span><span>CA1</span><span>CA2</span><span>EXAM</span
              ><span>TOTAL</span>
            </div>
            <div
              style="
                display: grid;
                grid-template-columns: 2fr 1fr 1fr 1fr 1fr;
                gap: 6px;
                padding: 9px 0;
                border-top: 1px solid #f1eee8;
                font-size: 14px;
              "
            >
              <span>Amaka E.</span><span>18</span><span>17</span><span>52</span
              ><span style="font-weight: 800">87</span>
            </div>
            <div
              style="
                display: grid;
                grid-template-columns: 2fr 1fr 1fr 1fr 1fr;
                gap: 6px;
                padding: 9px 0;
                border-top: 1px solid #f1eee8;
                font-size: 14px;
              "
            >
              <span>Bayo O.</span><span>15</span><span>16</span><span>44</span
              ><span style="font-weight: 800">75</span>
            </div>
            <div
              style="
                display: grid;
                grid-template-columns: 2fr 1fr 1fr 1fr 1fr;
                gap: 6px;
                padding: 9px 0;
                border-top: 1px solid #f1eee8;
                font-size: 14px;
              "
            >
              <span>Chinedu I.</span><span>12</span
              ><span style="color: #a63c35; font-weight: 700">ABS</span><span>40</span
              ><span style="font-weight: 800">52</span>
            </div>
            <div
              style="
                display: grid;
                grid-template-columns: 2fr 1fr 1fr 1fr 1fr;
                gap: 6px;
                padding: 9px 0;
                border-top: 1px solid #f1eee8;
                font-size: 14px;
              "
            >
              <span>Halima S.</span><span>19</span><span>18</span><span>55</span
              ><span style="font-weight: 800">92</span>
            </div>
            <div
              style="
                margin-top: 12px;
                text-align: center;
                background: #9b403c;
                color: #fff;
                border: 2px solid #252321;
                border-radius: 999px;
                padding: 11px;
                font-weight: 700;
              "
            >
              Submit to HOD
            </div>
          </div>
          <img
            class="bob"
            src="/images/art/pencil.svg"
            alt=""
            style="position: absolute; left: 0; bottom: 0; width: 150px; --r: -24deg"
            loading="lazy"
          />
        </div>
      </div>
    </section>

    <!-- PARENTS -->
    <section id="parents" class="role" style="padding: 0 24px 96px">
      <div
        class="pop split"
        style="
          max-width: 1240px;
          margin: 0 auto;
          background: #f3e3cb;
          border-radius: 44px;
          padding: clamp(28px, 5vw, 60px);
        "
      >
        <div style="position: relative; min-height: 420px">
          <NuxtImg
            class="arch"
            src="/images/photos/parent-phone.jpg"
            alt="A mother smiling at her phone"
            style="width: 84%; height: 420px; object-position: 45% 40%"
            format="webp"
            sizes="xs:100vw sm:100vw md:60vw xl:760px"
            loading="lazy"
          />
          <img
            class="bob"
            src="/images/art/phone-chat.svg"
            alt=""
            style="position: absolute; right: 0; bottom: 0; width: 130px; --r: 8deg"
            loading="lazy"
          />
        </div>
        <div>
          <div class="eyebrow white">Parents &amp; guardians</div>
          <h2 class="h2" style="margin-top: 18px">Everything about your child, on your phone.</h2>
          <ul class="ticks" style="margin-top: 24px">
            <li>Sign in with your phone number; no app to download</li>
            <li>Report cards the day they're released, plus past terms</li>
            <li>Invoices, balances, receipts and payment status</li>
            <li>Pay by transfer and upload proof without visiting the school</li>
            <li>Attendance, homework and timetables</li>
            <li>Chat with your child's teachers or the school office</li>
            <li>Children in different EduTrack schools? One login for all of them</li>
          </ul>
          <p class="small" style="margin-top: 18px">
            Parents can also update their own phone number and home address, so the school always
            has current contacts.
          </p>
        </div>
      </div>
    </section>

    <!-- STUDENTS + BOARDING -->
    <section style="padding: 0 24px 110px">
      <div class="grid2" style="max-width: 1240px; margin: 0 auto">
        <div
          id="students"
          class="role card"
          style="background: #2e7d5b; color: #fff; padding: 0; overflow: hidden"
        >
          <NuxtImg
            src="/images/photos/boy-chin.jpg"
            alt="A smiling schoolboy"
            style="
              width: 100%;
              height: 280px;
              object-fit: cover;
              object-position: 70% 40%;
              border-bottom: 3px solid #252321;
              display: block;
            "
            format="webp"
            sizes="xs:100vw sm:100vw md:60vw xl:760px"
            loading="lazy"
          />
          <div style="padding: 32px">
            <div class="h3">Students</div>
            <p style="margin: 12px 0 0; line-height: 1.65; opacity: 0.92">
              Students sign in with their admission number. The school decides which sections get
              logins, and can print login slips for a whole class.
            </p>
            <ul class="ticks" style="margin-top: 20px; color: #fff">
              <li>Timetable and homework</li>
              <li>Class materials from their teachers</li>
              <li>Their own results and report cards</li>
            </ul>
          </div>
        </div>
        <div
          id="boarding"
          class="role card"
          style="
            background: #252321;
            color: #fcf6ec;
            padding: 0;
            overflow: hidden;
            box-shadow: 7px 7px 0 #f19e3f;
          "
        >
          <div
            style="
              height: 280px;
              background: #3a3734;
              border-bottom: 3px solid #fcf6ec;
              display: flex;
              align-items: center;
              justify-content: center;
            "
          >
            <img src="/images/art/bunkbed.svg" alt="" style="width: 200px" loading="lazy" />
          </div>
          <div style="padding: 32px">
            <div class="h3">House masters, matrons &amp; boarding staff</div>
            <p style="margin: 12px 0 0; line-height: 1.65; opacity: 0.82">
              Boarding staff work from the same staff workspace, with tools for the boarding house.
            </p>
            <ul class="ticks" style="margin-top: 20px; color: #fcf6ec">
              <li>Approve exeats; the head can override</li>
              <li>Gate sign-out, visitors and approved pickup people</li>
              <li>Roll calls, sick bay, incidents and property checks</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style>
.role {
  scroll-margin-top: 30px;
}
.pg {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
  gap: 18px;
  margin-top: 30px;
}
.pg > div {
  border-radius: 22px;
  padding: 20px;
}
.pg .k {
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
</style>
