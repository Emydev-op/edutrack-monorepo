<script setup lang="ts">
definePageMeta({ footerCta: false });
usePageSeo({
  title: 'Book a demo — EduTrack',
  description:
    'Book a free EduTrack demo for your school. Tell us about your school and we will call you, or reach us on WhatsApp, phone or email.',
  path: '/contact',
});

const { sent, sending, error, submit } = useDemoRequest();
const form = computed(() => !sent.value);
</script>

<template>
  <div>
    <section style="padding: 60px 24px 100px">
      <div
        style="
          max-width: 1240px;
          margin: 0 auto;
          display: flex;
          flex-wrap: wrap;
          gap: 48px;
          align-items: flex-start;
        "
      >
        <div style="flex: 1 1 400px; min-width: 0">
          <div class="eyebrow">Contact sales</div>
          <h1 class="h1" style="margin-top: 20px; font-size: clamp(42px, 5vw, 72px)">
            See EduTrack with <span class="brick">your own school</span> in it.
          </h1>
          <p class="lead" style="margin-top: 20px">
            Tell us a little about your school. We'll call you to arrange a free 30-minute demo on
            WhatsApp video, Zoom or in person.
          </p>

          <div style="margin-top: 36px; display: flex; flex-direction: column; gap: 14px">
            <a
              class="pop-sm lift"
              href="https://wa.me/2348158364325"
              style="
                display: flex;
                align-items: center;
                gap: 16px;
                background: #2e7d5b;
                color: #fff;
                border-radius: 22px;
                padding: 18px 20px;
              "
            >
              <span
                style="
                  width: 48px;
                  height: 48px;
                  border-radius: 50%;
                  background: #fff;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  flex: none;
                "
                ><svg width="26" height="26" viewBox="0 0 24 24" fill="#2E7D5B" aria-hidden="true">
                  <path
                    d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.2c0-.1-.2-.2-.5-.3Z"
                  /></svg
              ></span>
              <span
                ><span style="display: block; font-weight: 800; font-size: 18px"
                  >Chat on WhatsApp</span
                ><span style="opacity: 0.9">0815 836 4325 · usually the fastest</span></span
              >
            </a>
            <a
              class="pop-sm lift"
              href="tel:+2348158364325"
              style="
                display: flex;
                align-items: center;
                gap: 16px;
                background: #fff;
                color: #252321;
                border-radius: 22px;
                padding: 18px 20px;
              "
            >
              <span
                style="
                  width: 48px;
                  height: 48px;
                  border-radius: 50%;
                  background: #f3e3cb;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  flex: none;
                "
                ><svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#9B403C"
                  stroke-width="2.4"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path
                    d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2Z"
                  /></svg
              ></span>
              <span
                ><span style="display: block; font-weight: 800; font-size: 18px">Call us</span
                ><span class="small">0815 836 4325</span></span
              >
            </a>
            <a
              class="pop-sm lift"
              href="mailto:support@edutrack.com"
              style="
                display: flex;
                align-items: center;
                gap: 16px;
                background: #fff;
                color: #252321;
                border-radius: 22px;
                padding: 18px 20px;
              "
            >
              <span
                style="
                  width: 48px;
                  height: 48px;
                  border-radius: 50%;
                  background: #f19e3f;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  flex: none;
                "
                ><svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#252321"
                  stroke-width="2.4"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <rect x="2" y="4" width="20" height="16" rx="3" />
                  <path d="m22 7-10 6L2 7" /></svg
              ></span>
              <span
                ><span style="display: block; font-weight: 800; font-size: 18px">Email</span
                ><span class="small">support@edutrack.com</span></span
              >
            </a>
          </div>

          <div style="margin-top: 44px">
            <div class="h3">What happens next</div>
            <div style="display: flex; flex-direction: column; gap: 18px; margin-top: 22px">
              <div style="display: flex; gap: 16px">
                <span
                  style="
                    flex: none;
                    width: 40px;
                    height: 40px;
                    border-radius: 50%;
                    background: #9b403c;
                    color: #fff;
                    border: 2px solid #252321;
                    font-weight: 800;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                  "
                  >1</span
                >
                <div>
                  <div class="h4" style="font-size: 18px">We call you</div>
                  <p class="small" style="margin: 4px 0 0">
                    To learn about your school and pick a demo time that suits you.
                  </p>
                </div>
              </div>
              <div style="display: flex; gap: 16px">
                <span
                  style="
                    flex: none;
                    width: 40px;
                    height: 40px;
                    border-radius: 50%;
                    background: #f19e3f;
                    border: 2px solid #252321;
                    font-weight: 800;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                  "
                  >2</span
                >
                <div>
                  <div class="h4" style="font-size: 18px">A demo with your classes</div>
                  <p class="small" style="margin: 4px 0 0">
                    We show results, fees and the parent portal using your own class names.
                  </p>
                </div>
              </div>
              <div style="display: flex; gap: 16px">
                <span
                  style="
                    flex: none;
                    width: 40px;
                    height: 40px;
                    border-radius: 50%;
                    background: #2e7d5b;
                    color: #fff;
                    border: 2px solid #252321;
                    font-weight: 800;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                  "
                  >3</span
                >
                <div>
                  <div class="h4" style="font-size: 18px">A written quote</div>
                  <p class="small" style="margin: 4px 0 0">
                    Based on your students and campuses. No pressure, no hidden charges.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div style="flex: 1.2 1 480px; min-width: 0">
          <template v-if="sent">
            <div class="card" style="text-align: center; padding: 56px 36px">
              <img src="/images/art/phone-chat.svg" alt="" style="width: 120px" loading="lazy" />
              <div class="h2" style="margin-top: 20px; font-size: 44px">Thank you!</div>
              <p class="lead" style="margin: 16px auto 0; max-width: 420px">
                We've got your details. Someone from our team will call you shortly. Can't wait?
                Message us on WhatsApp.
              </p>
              <a class="btn btn-green" href="https://wa.me/2348158364325" style="margin-top: 26px"
                >Open WhatsApp</a
              >
            </div>
          </template>
          <template v-if="form">
            <form
              class="card"
              style="
                padding: clamp(24px, 4vw, 40px);
                display: flex;
                flex-direction: column;
                gap: 18px;
              "
              @submit.prevent="submit"
            >
              <div class="h3">Book your free demo</div>
              <div class="f2">
                <label class="field"
                  >Your full name<input
                    type="text"
                    name="name"
                    required
                    placeholder="e.g. Mrs Funke Adeleke"
                /></label>
                <label class="field"
                  >Your role<select name="role">
                    <option>Proprietor / owner</option>
                    <option>Principal / head teacher</option>
                    <option>School administrator</option>
                    <option>Bursar / accountant</option>
                    <option>Teacher / HOD</option>
                    <option>Other</option>
                  </select></label
                >
              </div>
              <label class="field"
                >School name<input
                  type="text"
                  name="school"
                  required
                  placeholder="e.g. Bright Future College"
              /></label>
              <div class="f2">
                <label class="field"
                  >Phone (WhatsApp)<input
                    type="tel"
                    name="phone"
                    required
                    placeholder="0803 000 0000"
                /></label>
                <label class="field"
                  >Email<input type="email" name="email" placeholder="you@yourschool.com"
                /></label>
              </div>
              <div class="f2">
                <label class="field"
                  >Number of students<select name="students">
                    <option>Under 200</option>
                    <option>200 – 500</option>
                    <option>500 – 1,000</option>
                    <option>1,000 – 1,500</option>
                    <option>Over 1,500</option>
                  </select></label
                >
                <label class="field"
                  >Number of campuses<select name="campuses">
                    <option>1</option>
                    <option>2</option>
                    <option>3 – 5</option>
                    <option>More than 5</option>
                    <option>A group of schools</option>
                  </select></label
                >
              </div>
              <div class="f2">
                <label class="field"
                  >State<select name="state">
                    <option>Lagos</option>
                    <option>FCT Abuja</option>
                    <option>Rivers</option>
                    <option>Oyo</option>
                    <option>Ogun</option>
                    <option>Enugu</option>
                    <option>Anambra</option>
                    <option>Kano</option>
                    <option>Kaduna</option>
                    <option>Delta</option>
                    <option>Edo</option>
                    <option>Another state</option>
                  </select></label
                >
                <label class="field"
                  >Sections you run<select name="sections">
                    <option>Nursery &amp; primary</option>
                    <option>Secondary only</option>
                    <option>Nursery, primary &amp; secondary</option>
                    <option>Primary &amp; secondary</option>
                  </select></label
                >
              </div>
              <label class="field"
                >What would you most like to fix? (optional)<textarea
                  name="message"
                  placeholder="e.g. Result computation takes too long, and we struggle to track who has paid."
                ></textarea>
              </label>
              <label
                style="
                  display: flex;
                  gap: 12px;
                  align-items: flex-start;
                  background: #fcf6ec;
                  border: 2px solid #252321;
                  border-radius: 16px;
                  padding: 16px;
                  cursor: pointer;
                "
              >
                <input
                  type="checkbox"
                  name="founding"
                  checked
                  style="
                    width: 22px;
                    height: 22px;
                    accent-color: #9b403c;
                    margin: 2px 0 0;
                    flex: none;
                  "
                />
                <span
                  ><span style="font-weight: 700">Apply as a founding school</span
                  ><span class="small" style="display: block; margin-top: 4px"
                    >Free setup, free training and a dedicated onboarding person for the 2026/2027
                    session.</span
                  ></span
                >
              </label>
              <input
                type="text"
                name="website"
                tabindex="-1"
                autocomplete="off"
                aria-hidden="true"
                style="position: absolute; left: -10000px; width: 1px; height: 1px; opacity: 0"
              />
              <p
                v-if="error"
                role="alert"
                style="
                  margin: 0;
                  background: #fbe4e1;
                  border: 2px solid #9b403c;
                  color: #7e3330;
                  border-radius: 14px;
                  padding: 12px 16px;
                  font-weight: 600;
                "
              >
                {{ error }}
              </p>
              <button
                class="btn btn-brick"
                type="submit"
                :disabled="sending"
                style="width: 100%; font-size: 18px"
              >
                {{ sending ? 'Sending…' : 'Book my free demo' }}
              </button>
              <p class="small" style="margin: 0; text-align: center">
                We'll only use these details to contact you about EduTrack. See our
                <a href="/privacy" style="font-weight: 700">privacy policy</a>.
              </p>
            </form>
          </template>
        </div>
      </div>
    </section>

    <section style="padding: 0 24px 100px">
      <div class="grid3 m-scroll" style="max-width: 1240px; margin: 0 auto">
        <div class="card" style="background: #f3e3cb">
          <div class="h4">Already a customer?</div>
          <p class="body" style="margin-top: 8px">
            Open a support ticket from your dashboard, or message us on WhatsApp with your school
            name.
          </p>
          <a href="/sign-in" style="display: inline-block; margin-top: 14px; font-weight: 700"
            >Sign in →</a
          >
        </div>
        <div class="card" style="background: #b9dfc8">
          <div class="h4">A parent or teacher?</div>
          <p class="body" style="margin-top: 8px; color: #252321">
            Please contact your school first. Your school's admin can reset logins and fix records.
          </p>
          <a href="/sign-in" style="display: inline-block; margin-top: 14px; font-weight: 700"
            >Find your portal →</a
          >
        </div>
        <div class="card">
          <div class="h4">Have a question first?</div>
          <p class="body" style="margin-top: 8px">
            Our FAQ answers the questions school owners ask most, including the tricky ones.
          </p>
          <a href="/faq" style="display: inline-block; margin-top: 14px; font-weight: 700"
            >Read the FAQ →</a
          >
        </div>
      </div>
    </section>
  </div>
</template>

<style>
.f2 {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr));
  gap: 16px;
}
</style>
