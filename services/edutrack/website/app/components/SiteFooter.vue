<script setup lang="ts">
const props = withDefaults(defineProps<{ showCta?: boolean }>(), { showCta: true });
const cta = computed(() => props.showCta);
// Pages are prerendered, so this is the year of the build.
const year = new Date().getFullYear();
</script>

<template>
  <div>
    <template v-if="cta">
      <section style="padding: 20px 24px 100px">
        <div
          class="pop"
          style="
            max-width: 1240px;
            margin: 0 auto;
            background: #f19e3f;
            border-radius: 48px;
            display: flex;
            flex-wrap: wrap;
            overflow: hidden;
            box-shadow: 10px 10px 0 #252321;
          "
        >
          <div style="flex: 3 1 460px; padding: clamp(32px, 6vw, 76px)">
            <h2 class="h2" style="font-size: clamp(42px, 5.8vw, 84px)">
              Ready when your school is.
            </h2>
            <p style="margin: 20px 0 0; font-size: 19px; line-height: 1.6; max-width: 520px">
              Book a free 30-minute demo. We'll show you EduTrack set up with your own classes, and
              how your next term would run.
            </p>
            <div style="display: flex; gap: 14px; flex-wrap: wrap; margin-top: 30px">
              <a class="btn btn-ink" href="/contact" style="box-shadow: 5px 5px 0 #fcf6ec"
                >Book a free demo</a
              >
              <a class="btn btn-white" href="https://wa.me/2348158364325">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="#2E7D5B" aria-hidden="true">
                  <path
                    d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.2c0-.1-.2-.2-.5-.3Z"
                  />
                </svg>
                Chat on WhatsApp</a
              >
            </div>
          </div>
          <div
            style="
              flex: 2 1 320px;
              position: relative;
              min-height: 420px;
              border-left: 3px solid #252321;
            "
          >
            <NuxtImg
              src="/images/photos/girl-bars.jpg"
              alt="A laughing schoolgirl in uniform swinging on the monkey bars"
              style="
                position: absolute;
                inset: 0;
                width: 100%;
                height: 100%;
                object-fit: cover;
                object-position: 50% 25%;
              "
              format="webp"
              sizes="xs:100vw sm:100vw md:60vw xl:760px"
              loading="lazy"
            />
          </div>
        </div>
      </section>
    </template>
    <footer style="background: #252321; color: #fcf6ec; padding: 80px 24px 34px">
      <div style="max-width: 1240px; margin: 0 auto">
        <div style="display: flex; flex-wrap: wrap; gap: 48px; justify-content: space-between">
          <div style="flex: 1 1 280px; max-width: 360px">
            <div style="display: flex; align-items: center; gap: 10px">
              <svg viewBox="0 0 960 815" width="36" height="31" aria-hidden="true">
                <g fill="#F3E3CB">
                  <path
                    d="M820 12C700 140 570 300 460 465L425 545C320 690 230 790 130 812C95 815 60 808 35 800C170 720 260 630 348 507L392 442L548 195C620 95 690 0 770 2C790 3 805 6 820 12Z"
                  />
                  <path
                    d="M0 378C80 360 150 365 225 390L392 442L460 465C620 560 790 640 960 710C930 740 900 752 860 750C840 749 810 745 788 740C650 680 540 615 425 545L348 507C230 450 120 410 0 378Z"
                  />
                  <path
                    fill="#F19E3F"
                    d="M495 472C620 390 760 300 935 288C800 355 670 430 555 507Z"
                  />
                </g>
              </svg>
              <span style="font-size: 21px; font-weight: 800">EduTrack</span>
            </div>
            <p style="margin: 18px 0 0; opacity: 0.75; line-height: 1.6">
              The school management system built for Nigerian schools. Results, fees, attendance,
              parents and boarding, in one place.
            </p>
            <div
              style="
                display: flex;
                flex-direction: column;
                gap: 10px;
                margin-top: 22px;
                font-size: 15px;
              "
            >
              <a href="https://wa.me/2348158364325" style="color: #f19e3f; font-weight: 700"
                >WhatsApp: 0815 836 4325</a
              >
              <a href="tel:+2348158364325" style="color: #fcf6ec">Call: 0815 836 4325</a>
              <a href="mailto:support@edutrack.com" style="color: #fcf6ec">support@edutrack.com</a>
            </div>
          </div>
          <div style="display: flex; flex-wrap: wrap; gap: 56px">
            <div style="display: flex; flex-direction: column; gap: 12px; font-size: 15px">
              <div style="font-weight: 700; color: #f19e3f">Product</div>
              <a href="/features" style="color: #fcf6ec">Features</a
              ><a href="/solutions" style="color: #fcf6ec">Who it's for</a
              ><a href="/pricing" style="color: #fcf6ec">Pricing</a
              ><a href="/security" style="color: #fcf6ec">Security</a>
            </div>
            <div style="display: flex; flex-direction: column; gap: 12px; font-size: 15px">
              <div style="font-weight: 700; color: #f19e3f">Company</div>
              <a href="/about" style="color: #fcf6ec">About us</a
              ><a href="/contact" style="color: #fcf6ec">Contact sales</a
              ><a href="/contact" style="color: #fcf6ec">Founding schools</a
              ><a href="/faq" style="color: #fcf6ec">FAQ</a>
            </div>
            <div style="display: flex; flex-direction: column; gap: 12px; font-size: 15px">
              <div style="font-weight: 700; color: #f19e3f">Sign in</div>
              <a href="/sign-in" style="color: #fcf6ec">School admin</a
              ><a href="/sign-in" style="color: #fcf6ec">Teachers &amp; staff</a
              ><a href="/sign-in" style="color: #fcf6ec">Parents</a
              ><a href="/sign-in" style="color: #fcf6ec">Students</a>
            </div>
            <div style="display: flex; flex-direction: column; gap: 12px; font-size: 15px">
              <div style="font-weight: 700; color: #f19e3f">Legal</div>
              <a href="/privacy" style="color: #fcf6ec">Privacy policy</a
              ><a href="/terms" style="color: #fcf6ec">Terms of service</a>
            </div>
          </div>
        </div>
        <div style="position: relative; margin-top: 60px">
          <div
            style="
              font-size: clamp(80px, 18vw, 250px);
              font-weight: 900;
              letter-spacing: -0.07em;
              line-height: 0.8;
              color: #3a3734;
            "
          >
            edutrack
          </div>
          <img
            src="/images/art/bus.svg"
            alt=""
            style="position: absolute; right: 4%; bottom: -6px; width: min(22vw, 230px)"
            loading="lazy"
          />
        </div>
        <div
          style="
            display: flex;
            justify-content: space-between;
            flex-wrap: wrap;
            gap: 12px;
            border-top: 1px solid #3a3734;
            padding-top: 22px;
            margin-top: 28px;
            font-size: 13px;
            opacity: 0.65;
          "
        >
          <span>© {{ year }} EduTrack. All rights reserved.</span>
          <nav aria-label="Legal" style="display: flex; gap: 18px">
            <a href="/privacy" style="color: inherit">Privacy</a>
            <a href="/terms" style="color: inherit">Terms</a>
            <a href="/security" style="color: inherit">Security</a>
          </nav>
        </div>
      </div>
    </footer>
  </div>
</template>
