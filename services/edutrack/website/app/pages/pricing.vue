<script setup lang="ts">
import { PRICING_FAQS } from '~/data/faqs';

usePageSeo({
  title: 'Plans — EduTrack',
  description:
    'Starter, Growth and Enterprise plans for Nigerian schools of every size. See what each plan includes and talk to us for a quote.',
  path: '/pricing',
});
useHead({
  script: [{ type: 'application/ld+json', innerHTML: JSON.stringify(faqJsonLd(PRICING_FAQS)) }],
});

const { items: faqs } = useFaqAccordion(PRICING_FAQS);
</script>

<template>
  <div>
    <section style="padding: 70px 24px 40px">
      <div style="max-width: 1240px; margin: 0 auto; text-align: center; position: relative">
        <img
          class="bob hide-sm"
          src="/images/art/naira.svg"
          alt=""
          style="position: absolute; left: 0; top: 10px; width: 130px; --r: -10deg"
          loading="lazy"
        />
        <img
          class="bob hide-sm"
          src="/images/art/schoolbag.svg"
          alt=""
          style="
            position: absolute;
            right: 10px;
            top: 0;
            width: 120px;
            --r: 8deg;
            animation-delay: -2s;
          "
          loading="lazy"
        />
        <div class="eyebrow">Pricing</div>
        <h1 class="h1" style="margin: 20px auto 0; max-width: 900px">
          Priced for your school, <span class="brick">not a foreign one.</span>
        </h1>
        <p class="lead" style="margin: 22px auto 0; max-width: 640px">
          Every school is different, so we quote by your number of students and campuses. Pick the
          plan that fits, and we'll send you a clear written quote.
        </p>
      </div>
    </section>

    <section style="padding: 30px 24px 90px">
      <div class="grid3" style="max-width: 1240px; margin: 0 auto; align-items: stretch">
        <div class="card" style="display: flex; flex-direction: column">
          <div style="display: flex; justify-content: space-between; align-items: flex-start">
            <div class="h3">Starter</div>
            <img
              src="/images/art/schoolbag.svg"
              alt=""
              style="width: 62px; transform: rotate(8deg)"
              loading="lazy"
            />
          </div>
          <p class="body" style="margin-top: 8px">For a single school getting off paper.</p>
          <div
            style="
              font-size: 15px;
              font-weight: 700;
              margin-top: 18px;
              padding: 12px 14px;
              background: #fcf6ec;
              border-radius: 14px;
            "
          >
            Up to 500 students · 2 campuses
          </div>
          <ul class="ticks" style="margin-top: 22px; flex: 1">
            <li>Admissions and student records</li>
            <li>Classes, subjects and timetable</li>
            <li>Scores, results and report cards</li>
            <li>Promotion and cumulative results</li>
            <li>Attendance register</li>
            <li>Fees, invoices, installments, receipts and payment verification</li>
            <li>Announcements and email</li>
            <li>Teacher Workspace and Parent Portal</li>
            <li>Boarding house tools</li>
          </ul>
          <a class="btn btn-white" href="/contact" style="margin-top: 28px">Get a quote</a>
        </div>
        <div
          class="card m-first"
          style="
            background: #9b403c;
            color: #fff;
            display: flex;
            flex-direction: column;
            position: relative;
          "
        >
          <div
            style="
              position: absolute;
              top: -18px;
              left: 28px;
              background: #f19e3f;
              color: #252321;
              border: 3px solid #252321;
              font-weight: 800;
              font-size: 13px;
              border-radius: 999px;
              padding: 6px 14px;
              transform: rotate(-3deg);
            "
          >
            Most schools pick this
          </div>
          <div style="display: flex; justify-content: space-between; align-items: flex-start">
            <div class="h3">Growth</div>
            <img src="/images/art/bus.svg" alt="" style="width: 96px" loading="lazy" />
          </div>
          <p style="margin: 8px 0 0; line-height: 1.65; opacity: 0.92">
            For growing schools with several campuses.
          </p>
          <div
            style="
              font-size: 15px;
              font-weight: 700;
              margin-top: 18px;
              padding: 12px 14px;
              background: rgba(0, 0, 0, 0.2);
              border-radius: 14px;
            "
          >
            Up to 1,500 students · 5 campuses
          </div>
          <ul class="ticks" style="margin-top: 22px; flex: 1; color: #fff">
            <li><strong>Everything in Starter, plus:</strong></li>
            <li>Bulk SMS with your own sender ID</li>
            <li>Sibling discounts and scholarships</li>
            <li>Expenses and cash book</li>
            <li>Homework and class materials</li>
            <li>Student Portal</li>
            <li>All 16 reports</li>
            <li>Export your data any time</li>
          </ul>
          <a class="btn btn-white" href="/contact" style="margin-top: 28px; color: #9b403c"
            >Get a quote</a
          >
        </div>
        <div
          class="card"
          style="
            background: #252321;
            color: #fcf6ec;
            display: flex;
            flex-direction: column;
            box-shadow: 7px 7px 0 #f19e3f;
          "
        >
          <div style="display: flex; justify-content: space-between; align-items: flex-start">
            <div class="h3">Enterprise</div>
            <img src="/images/art/bunkbed.svg" alt="" style="width: 60px" loading="lazy" />
          </div>
          <p style="margin: 8px 0 0; line-height: 1.65; opacity: 0.8">
            For school groups and large schools.
          </p>
          <div
            style="
              font-size: 15px;
              font-weight: 700;
              margin-top: 18px;
              padding: 12px 14px;
              background: #3a3734;
              border-radius: 14px;
            "
          >
            Unlimited students and campuses
          </div>
          <ul class="ticks" style="margin-top: 22px; flex: 1; color: #fcf6ec">
            <li><strong>Everything in Growth, plus:</strong></li>
            <li>Several schools under one group</li>
            <li>Group dashboard across every school</li>
            <li>Shared templates and group announcements</li>
            <li>One bill for the whole group</li>
            <li>The largest SMS allowance</li>
            <li>Priority support</li>
          </ul>
          <a class="btn btn-orange" href="/contact" style="margin-top: 28px">Talk to sales</a>
        </div>
      </div>
    </section>

    <!-- INCLUDED -->
    <section style="padding: 0 24px 90px">
      <div
        class="pop"
        style="
          max-width: 1240px;
          margin: 0 auto;
          background: #f19e3f;
          border-radius: 40px;
          padding: clamp(28px, 5vw, 56px);
        "
      >
        <h2 class="h2">Included on every plan. No extra charge.</h2>
        <div class="grid4" style="margin-top: 34px">
          <div>
            <div class="h4">Your records imported</div>
            <p class="body" style="margin-top: 6px; color: #252321">
              Send your spreadsheets; we bring in students, parents, staff and balances.
            </p>
          </div>
          <div>
            <div class="h4">Staff training</div>
            <p class="body" style="margin-top: 6px; color: #252321">
              Role-by-role training for your admin, bursar, HODs and teachers.
            </p>
          </div>
          <div>
            <div class="h4">WhatsApp &amp; phone support</div>
            <p class="body" style="margin-top: 6px; color: #252321">
              Talk to a real person at 0815 836 4325, or open a ticket in the app.
            </p>
          </div>
          <div>
            <div class="h4">Your brand</div>
            <p class="body" style="margin-top: 6px; color: #252321">
              Your crest and colours on every portal, report card and receipt.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- COMPARE -->
    <section style="padding: 0 24px 90px">
      <div style="max-width: 1240px; margin: 0 auto">
        <h2 class="h2">Compare plans in detail.</h2>
        <p class="swipe-hint" style="margin-top: 12px">
          Swipe the table sideways to see every plan →
        </p>
        <div class="card" style="margin-top: 34px; padding: 8px 8px 18px; overflow-x: auto">
          <table class="table" style="min-width: 560px">
            <thead>
              <tr>
                <th style="width: 46%">Feature</th>
                <th class="c">Starter</th>
                <th class="c" style="color: #9b403c">Growth</th>
                <th class="c">Enterprise</th>
              </tr>
            </thead>
            <tbody>
              <tr class="grp">
                <td colspan="4"><span style="position: sticky; left: 16px">Size</span></td>
              </tr>
              <tr>
                <td>Students</td>
                <td class="c">Up to 500</td>
                <td class="c">Up to 1,500</td>
                <td class="c">Unlimited</td>
              </tr>
              <tr>
                <td>Campuses</td>
                <td class="c">2</td>
                <td class="c">5</td>
                <td class="c">Unlimited</td>
              </tr>
              <tr>
                <td>Staff logins</td>
                <td class="c">25</td>
                <td class="c">250</td>
                <td class="c">Unlimited</td>
              </tr>
              <tr>
                <td>File storage</td>
                <td class="c">10 GB</td>
                <td class="c">50 GB</td>
                <td class="c">500 GB</td>
              </tr>
              <tr>
                <td>SMS units per term (top up any time)</td>
                <td class="c">1,000</td>
                <td class="c">5,000</td>
                <td class="c">20,000</td>
              </tr>
              <tr class="grp">
                <td colspan="4"><span style="position: sticky; left: 16px">Academics</span></td>
              </tr>
              <tr>
                <td>Classes, arms, subjects and curriculum per arm</td>
                <td class="c"><span class="yes">✓</span></td>
                <td class="c"><span class="yes">✓</span></td>
                <td class="c"><span class="yes">✓</span></td>
              </tr>
              <tr>
                <td>Timetable with clash checks</td>
                <td class="c"><span class="yes">✓</span></td>
                <td class="c"><span class="yes">✓</span></td>
                <td class="c"><span class="yes">✓</span></td>
              </tr>
              <tr>
                <td>Scores, results, positions and report cards</td>
                <td class="c"><span class="yes">✓</span></td>
                <td class="c"><span class="yes">✓</span></td>
                <td class="c"><span class="yes">✓</span></td>
              </tr>
              <tr>
                <td>Result approval and corrections log</td>
                <td class="c"><span class="yes">✓</span></td>
                <td class="c"><span class="yes">✓</span></td>
                <td class="c"><span class="yes">✓</span></td>
              </tr>
              <tr>
                <td>Promotion and cumulative third term</td>
                <td class="c"><span class="yes">✓</span></td>
                <td class="c"><span class="yes">✓</span></td>
                <td class="c"><span class="yes">✓</span></td>
              </tr>
              <tr>
                <td>Attendance register</td>
                <td class="c"><span class="yes">✓</span></td>
                <td class="c"><span class="yes">✓</span></td>
                <td class="c"><span class="yes">✓</span></td>
              </tr>
              <tr>
                <td>Lesson notes with approval</td>
                <td class="c"><span class="yes">✓</span></td>
                <td class="c"><span class="yes">✓</span></td>
                <td class="c"><span class="yes">✓</span></td>
              </tr>
              <tr>
                <td>Homework and class materials</td>
                <td class="c"><span class="no">–</span></td>
                <td class="c"><span class="yes">✓</span></td>
                <td class="c"><span class="yes">✓</span></td>
              </tr>
              <tr class="grp">
                <td colspan="4">
                  <span style="position: sticky; left: 16px">Fees &amp; finance</span>
                </td>
              </tr>
              <tr>
                <td>Term invoices, installments, receipts and payment verification</td>
                <td class="c"><span class="yes">✓</span></td>
                <td class="c"><span class="yes">✓</span></td>
                <td class="c"><span class="yes">✓</span></td>
              </tr>
              <tr>
                <td>Fee reminders and optional result holds</td>
                <td class="c"><span class="yes">✓</span></td>
                <td class="c"><span class="yes">✓</span></td>
                <td class="c"><span class="yes">✓</span></td>
              </tr>
              <tr>
                <td>Sibling, staff-child and scholarship discounts</td>
                <td class="c"><span class="no">–</span></td>
                <td class="c"><span class="yes">✓</span></td>
                <td class="c"><span class="yes">✓</span></td>
              </tr>
              <tr>
                <td>Expenses and cash book</td>
                <td class="c"><span class="no">–</span></td>
                <td class="c"><span class="yes">✓</span></td>
                <td class="c"><span class="yes">✓</span></td>
              </tr>
              <tr class="grp">
                <td colspan="4">
                  <span style="position: sticky; left: 16px">People &amp; communication</span>
                </td>
              </tr>
              <tr>
                <td>Teacher Workspace</td>
                <td class="c"><span class="yes">✓</span></td>
                <td class="c"><span class="yes">✓</span></td>
                <td class="c"><span class="yes">✓</span></td>
              </tr>
              <tr>
                <td>Parent Portal and parent–teacher chat</td>
                <td class="c"><span class="yes">✓</span></td>
                <td class="c"><span class="yes">✓</span></td>
                <td class="c"><span class="yes">✓</span></td>
              </tr>
              <tr>
                <td>Announcements and email</td>
                <td class="c"><span class="yes">✓</span></td>
                <td class="c"><span class="yes">✓</span></td>
                <td class="c"><span class="yes">✓</span></td>
              </tr>
              <tr>
                <td>Bulk SMS with your own sender ID</td>
                <td class="c"><span class="no">–</span></td>
                <td class="c"><span class="yes">✓</span></td>
                <td class="c"><span class="yes">✓</span></td>
              </tr>
              <tr>
                <td>Student Portal</td>
                <td class="c"><span class="no">–</span></td>
                <td class="c"><span class="yes">✓</span></td>
                <td class="c"><span class="yes">✓</span></td>
              </tr>
              <tr>
                <td>Boarding house tools</td>
                <td class="c"><span class="yes">✓</span></td>
                <td class="c"><span class="yes">✓</span></td>
                <td class="c"><span class="yes">✓</span></td>
              </tr>
              <tr class="grp">
                <td colspan="4">
                  <span style="position: sticky; left: 16px">Reports &amp; control</span>
                </td>
              </tr>
              <tr>
                <td>Dashboards</td>
                <td class="c"><span class="yes">✓</span></td>
                <td class="c"><span class="yes">✓</span></td>
                <td class="c"><span class="yes">✓</span></td>
              </tr>
              <tr>
                <td>All 16 reports</td>
                <td class="c"><span class="no">–</span></td>
                <td class="c"><span class="yes">✓</span></td>
                <td class="c"><span class="yes">✓</span></td>
              </tr>
              <tr>
                <td>Data export</td>
                <td class="c"><span class="no">–</span></td>
                <td class="c"><span class="yes">✓</span></td>
                <td class="c"><span class="yes">✓</span></td>
              </tr>
              <tr>
                <td>Roles, permissions and audit log</td>
                <td class="c"><span class="yes">✓</span></td>
                <td class="c"><span class="yes">✓</span></td>
                <td class="c"><span class="yes">✓</span></td>
              </tr>
              <tr>
                <td>Group of schools with one dashboard and bill</td>
                <td class="c"><span class="no">–</span></td>
                <td class="c"><span class="no">–</span></td>
                <td class="c"><span class="yes">✓</span></td>
              </tr>
              <tr>
                <td>Priority support</td>
                <td class="c"><span class="no">–</span></td>
                <td class="c"><span class="no">–</span></td>
                <td class="c"><span class="yes">✓</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- FOUNDING -->
    <section style="padding: 0 24px 90px">
      <div
        class="pop split"
        style="
          max-width: 1240px;
          margin: 0 auto;
          background: #252321;
          color: #fcf6ec;
          border-radius: 40px;
          padding: clamp(28px, 5vw, 56px);
          box-shadow: 10px 10px 0 #f19e3f;
        "
      >
        <div class="on-dark">
          <div class="eyebrow">Founding schools</div>
          <h2 class="h2" style="margin-top: 18px">Join early. Get more.</h2>
          <p class="lead" style="margin-top: 16px">
            Our first schools for the 2026/2027 session get free setup, free training, a dedicated
            onboarding person, and a direct line to the team building EduTrack.
          </p>
        </div>
        <div style="display: flex; flex-direction: column; gap: 14px; align-items: flex-start">
          <a class="btn btn-orange" href="/contact">Apply as a founding school</a>
          <a class="btn btn-white" href="https://wa.me/2348158364325">Ask on WhatsApp</a>
        </div>
      </div>
    </section>

    <!-- BILLING FAQ -->
    <section style="padding: 0 24px 80px">
      <div style="max-width: 1000px; margin: 0 auto">
        <h2 class="h2" style="text-align: center">Billing questions</h2>
        <div style="display: flex; flex-direction: column; gap: 14px; margin-top: 36px">
          <template v-for="(f, fi) in faqs" :key="fi">
            <div
              :style="`background:#fff;border:3px solid #252321;border-radius:22px;box-shadow:${f.shadow}`"
            >
              <button
                type="button"
                :aria-expanded="f.open"
                style="
                  width: 100%;
                  background: none;
                  border: 0;
                  padding: 20px 22px;
                  display: flex;
                  justify-content: space-between;
                  align-items: center;
                  gap: 16px;
                  font: inherit;
                  font-size: 18px;
                  font-weight: 700;
                  color: #252321;
                  text-align: left;
                  cursor: pointer;
                "
                @click="f.toggle"
              >
                {{ f.q
                }}<span
                  style="
                    flex: none;
                    width: 34px;
                    height: 34px;
                    border-radius: 50%;
                    background: #f19e3f;
                    border: 2px solid #252321;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 20px;
                    font-weight: 700;
                  "
                  >{{ f.sign }}</span
                >
              </button>
              <template v-if="f.open"
                ><p class="body" style="padding: 0 22px 22px">{{ f.a }}</p></template
              >
            </div>
          </template>
        </div>
        <p class="small" style="text-align: center; margin-top: 26px">
          More answers on the <a href="/faq" style="font-weight: 700">FAQ page</a>.
        </p>
      </div>
    </section>
  </div>
</template>

<style>
.yes {
  display: inline-flex;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: #2e7d5b;
  border: 2px solid #252321;
  color: #fff;
  font-size: 14px;
  font-weight: 800;
  align-items: center;
  justify-content: center;
}
.no {
  color: #b5ada3;
  font-size: 20px;
  font-weight: 700;
}
.grp td {
  background: #f3e3cb;
  font-weight: 800;
  font-size: 14px;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  border-bottom: 2px solid #252321;
}
</style>
