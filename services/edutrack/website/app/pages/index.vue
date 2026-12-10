<script setup lang="ts">
import { HOME_FAQS } from '~/data/faqs';

usePageSeo({
  title: 'EduTrack — School management software for Nigerian schools',
  description:
    'Results, fees, attendance, parents and boarding in one place. EduTrack helps Nigerian nursery, primary and secondary schools run every term with less paperwork and fewer disputes.',
  path: '/',
});
useHead({
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify([
        faqJsonLd(HOME_FAQS),
        {
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: 'EduTrack',
          url: useRuntimeConfig().public.siteUrl,
          logo: new URL('/favicon.svg', useRuntimeConfig().public.siteUrl).toString(),
          email: 'support@edutrack.com',
          telephone: '+2348158364325',
          areaServed: 'NG',
        },
        {
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name: 'EduTrack',
          applicationCategory: 'BusinessApplication',
          operatingSystem: 'Web',
          description: 'School management software for Nigerian schools.',
        },
      ]),
    },
  ],
});

// Hero greeting, cycling through the languages our parents speak.
const GREETINGS: [string, string][] = [
  ['Ẹ káàrọ̀,', 'Yoruba · Good morning'],
  ['Ụtụtụ ọma,', 'Igbo · Good morning'],
  ['Ina kwana,', 'Hausa · Good morning'],
  ['How far,', 'Pidgin · Hello'],
  ['Hello,', 'English · Hello'],
];
const g = ref(0);
const greeting = computed(() => GREETINGS[g.value]![0]);
const lang = computed(() => GREETINGS[g.value]![1]);
let timer: ReturnType<typeof setInterval> | undefined;
onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  timer = setInterval(() => (g.value = (g.value + 1) % GREETINGS.length), 2400);
});
onBeforeUnmount(() => clearInterval(timer));

// Portals accordion: one panel open at a time.
const portal = ref(0);
const a0 = computed(() => portal.value === 0);
const a1 = computed(() => portal.value === 1);
const a2 = computed(() => portal.value === 2);
const a3 = computed(() => portal.value === 3);
const c0 = computed(() => !a0.value);
const c1 = computed(() => !a1.value);
const c2 = computed(() => !a2.value);
const c3 = computed(() => !a3.value);
const flex = (i: number) => (portal.value === i ? '6 1 0' : '0 0 96px');
const f0 = computed(() => flex(0));
const f1 = computed(() => flex(1));
const f2 = computed(() => flex(2));
const f3 = computed(() => flex(3));
const pick0 = () => (portal.value = 0);
const pick1 = () => (portal.value = 1);
const pick2 = () => (portal.value = 2);
const pick3 = () => (portal.value = 3);

const { items: faqs } = useFaqAccordion(HOME_FAQS);
</script>

<template>
  <div>
    <!-- HERO -->
    <section id="top" style="padding: 52px 24px 0">
      <div class="split" style="max-width: 1240px; margin: 0 auto; gap: 48px">
        <div>
          <div
            class="eyebrow cream"
            style="font-size: 13px; display: inline-flex; align-items: center; gap: 8px"
          >
            <span style="width: 8px; height: 8px; border-radius: 50%; background: #2e7d5b"></span
            >{{ lang }}
          </div>
          <h1
            class="h1"
            style="margin-top: 18px; font-size: clamp(50px, 6vw, 86px); color: #9b403c"
          >
            <span style="white-space: nowrap">{{ greeting }}</span><br /><span
              style="color: #252321"
              >Principal.</span
            >
          </h1>
          <p
            style="
              margin: 24px 0 0;
              font-size: clamp(22px, 2vw, 28px);
              line-height: 1.3;
              font-weight: 700;
              letter-spacing: -0.02em;
              max-width: 580px;
            "
          >
            Stop chasing fees, score sheets and parents' calls.
            <span style="position: relative; white-space: nowrap"
              >Run your school.<svg
                aria-hidden="true"
                viewBox="0 0 200 20"
                preserveAspectRatio="none"
                style="position: absolute; left: 0; bottom: -10px; width: 100%; height: 14px"
              >
                <path
                  d="M3 14C50 4 120 2 197 10"
                  fill="none"
                  stroke="#F19E3F"
                  stroke-width="6"
                  stroke-linecap="round"
                /></svg
            ></span>
          </p>
          <p class="lead" style="margin-top: 22px; max-width: 540px">
            EduTrack runs admissions, results, fees, attendance and parent communication for
            Nigerian nursery, primary and secondary schools, and shows the proprietor everything
            from their phone.
          </p>
          <div style="display: flex; gap: 16px; flex-wrap: wrap; margin-top: 32px">
            <a class="btn btn-brick" href="/contact">Book a free demo</a>
            <a class="btn btn-white" href="/features">See every feature</a>
          </div>
          <div
            style="
              display: flex;
              gap: 10px 22px;
              flex-wrap: wrap;
              margin-top: 28px;
              font-size: 14px;
              font-weight: 600;
              color: #4a4641;
            "
          >
            <span>✓ We import your records</span><span>✓ Free staff training</span
            ><span>✓ WhatsApp &amp; phone support</span>
          </div>
        </div>
        <div style="position: relative; height: 600px">
          <div
            style="
              position: absolute;
              left: 12%;
              width: 82%;
              top: 0;
              height: 570px;
              background: #f19e3f;
              border: 3px solid #252321;
              border-radius: 999px 999px 40px 40px;
              transform: rotate(4deg);
            "
          ></div>
          <NuxtImg
            class="arch"
            src="/images/photos/hero-boy-desk.jpg"
            alt="A smiling pupil in school uniform at his desk"
            style="
              position: absolute;
              left: 12%;
              top: 0;
              width: 82%;
              height: 570px;
              object-position: 40% 30%;
              border-radius: 999px 999px 40px 40px;
            "
            format="webp"
            sizes="xs:100vw sm:100vw md:60vw xl:760px"
            loading="eager"
            fetchpriority="high"
            preload
          />
          <img
            class="bob"
            src="/images/art/bell.svg"
            alt=""
            style="position: absolute; left: 0; top: 40px; width: 118px; --r: -14deg"
            loading="lazy"
          />
          <img
            src="/images/art/pencil.svg"
            alt=""
            style="
              position: absolute;
              right: -10px;
              top: 120px;
              width: 150px;
              transform: rotate(-28deg);
            "
            loading="lazy"
          />
          <div
            class="pop"
            style="
              position: absolute;
              left: 0;
              bottom: 0;
              width: 250px;
              background: #fff;
              border-radius: 22px;
              padding: 16px;
              font-size: 13px;
            "
          >
            <div style="display: flex; justify-content: space-between; align-items: center">
              <span style="font-weight: 700">Chidera · JSS 2</span
              ><span
                style="
                  background: #e7f2ec;
                  color: #24664a;
                  font-weight: 700;
                  font-size: 11px;
                  border-radius: 999px;
                  padding: 4px 9px;
                "
                >Published</span
              >
            </div>
            <div
              style="font-size: 40px; font-weight: 900; letter-spacing: -0.04em; margin-top: 6px"
            >
              82.4%
            </div>
            <div style="color: #68635d">First term · 3rd of 38</div>
          </div>
          <div
            class="pop bob"
            style="
              position: absolute;
              right: 0;
              bottom: 110px;
              background: #2e7d5b;
              color: #fff;
              border-radius: 18px;
              padding: 12px 16px;
              font-size: 13px;
              --r: 3deg;
            "
          >
            <div style="font-weight: 600; opacity: 0.9">Payment verified</div>
            <div style="font-size: 20px; font-weight: 800">₦150,000 · receipt sent</div>
          </div>
        </div>
      </div>
      <div aria-hidden="true" class="lagos">
        <!-- Lagos street: bridge, high-rises, the school and the National Theatre. Phones get a
             tighter crop (school and theatre). -->
        <picture>
          <source media="(max-width: 820px)" srcset="/images/art/lagos-m.svg" />
          <img
            src="/images/art/lagos.svg"
            alt=""
            width="1440"
            height="300"
            style="position: absolute; left: 0; bottom: 0; width: 100%; height: auto"
          />
        </picture>
      </div>
    </section>
    <div
      style="position: relative; height: 56px; background: #e9d3ae; border-top: 3px solid #252321"
    >
      <img
        class="drive"
        src="/images/art/bus.svg"
        alt=""
        style="position: absolute; left: 0; bottom: 22px; width: 150px"
        loading="lazy"
      />
    </div>

    <section
      aria-label="Who EduTrack is for"
      style="background: #252321; color: #fcf6ec; padding: 26px 0; overflow: hidden"
    >
      <div
        class="marq"
        style="
          display: flex;
          gap: 40px;
          width: max-content;
          font-size: 26px;
          font-weight: 700;
          letter-spacing: -0.02em;
          white-space: nowrap;
        "
      >
        <span>Nursery schools</span><span style="color: #f19e3f">✺</span><span>Primary schools</span
        ><span style="color: #f19e3f">✺</span><span>Secondary schools</span
        ><span style="color: #f19e3f">✺</span><span>Boarding schools</span
        ><span style="color: #f19e3f">✺</span><span>Multi-campus schools</span
        ><span style="color: #f19e3f">✺</span><span>School groups</span
        ><span style="color: #f19e3f">✺</span> <span>Nursery schools</span
        ><span style="color: #f19e3f">✺</span><span>Primary schools</span
        ><span style="color: #f19e3f">✺</span><span>Secondary schools</span
        ><span style="color: #f19e3f">✺</span><span>Boarding schools</span
        ><span style="color: #f19e3f">✺</span><span>Multi-campus schools</span
        ><span style="color: #f19e3f">✺</span><span>School groups</span
        ><span style="color: #f19e3f">✺</span>
      </div>
    </section>

    <!-- PROBLEMS WE FIX -->
    <section class="sec">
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
          <h2 class="h2" style="max-width: 780px">
            Sound familiar? <span class="brick">We built EduTrack to end it.</span>
          </h2>
          <p class="lead" style="max-width: 380px">
            Six headaches every school owner knows, and what changes on EduTrack.
          </p>
        </div>
        <div class="grid3 m-scroll" style="margin-top: 56px">
          <div class="card">
            <div
              class="small"
              style="
                font-weight: 700;
                color: #a63c35;
                text-transform: uppercase;
                letter-spacing: 0.06em;
              "
            >
              The problem
            </div>
            <div class="h4" style="margin-top: 8px">
              "Parents say they paid. Where is the money?"
            </div>
            <div style="height: 2px; background: #efe2cc; margin: 18px 0"></div>
            <div
              class="small"
              style="
                font-weight: 700;
                color: #24664a;
                text-transform: uppercase;
                letter-spacing: 0.06em;
              "
            >
              On EduTrack
            </div>
            <p class="body" style="margin-top: 8px">
              Every payment is tied to a bank-transfer proof and verified by your bursar before it
              counts. Receipts go out automatically, and you see collections and debtors live.
            </p>
          </div>
          <div class="card">
            <div
              class="small"
              style="
                font-weight: 700;
                color: #a63c35;
                text-transform: uppercase;
                letter-spacing: 0.06em;
              "
            >
              The problem
            </div>
            <div class="h4" style="margin-top: 8px">
              "Report cards take two weeks, and the totals are wrong."
            </div>
            <div style="height: 2px; background: #efe2cc; margin: 18px 0"></div>
            <div
              class="small"
              style="
                font-weight: 700;
                color: #24664a;
                text-transform: uppercase;
                letter-spacing: 0.06em;
              "
            >
              On EduTrack
            </div>
            <p class="body" style="margin-top: 8px">
              Teachers enter CA and exam scores once. Totals, grades, positions and cumulative
              averages calculate themselves, and approved report cards reach parents' phones the
              same day.
            </p>
          </div>
          <div class="card">
            <div
              class="small"
              style="
                font-weight: 700;
                color: #a63c35;
                text-transform: uppercase;
                letter-spacing: 0.06em;
              "
            >
              The problem
            </div>
            <div class="h4" style="margin-top: 8px">"Parents call the office all day."</div>
            <div style="height: 2px; background: #efe2cc; margin: 18px 0"></div>
            <div
              class="small"
              style="
                font-weight: 700;
                color: #24664a;
                text-transform: uppercase;
                letter-spacing: 0.06em;
              "
            >
              On EduTrack
            </div>
            <p class="body" style="margin-top: 8px">
              Parents check results, balances, attendance and homework themselves, and message the
              right teacher or the school office without anyone sharing a personal number.
            </p>
          </div>
          <div class="card">
            <div
              class="small"
              style="
                font-weight: 700;
                color: #a63c35;
                text-transform: uppercase;
                letter-spacing: 0.06em;
              "
            >
              The problem
            </div>
            <div class="h4" style="margin-top: 8px">
              "I can't tell which teachers are doing their work."
            </div>
            <div style="height: 2px; background: #efe2cc; margin: 18px 0"></div>
            <div
              class="small"
              style="
                font-weight: 700;
                color: #24664a;
                text-transform: uppercase;
                letter-spacing: 0.06em;
              "
            >
              On EduTrack
            </div>
            <p class="body" style="margin-top: 8px">
              See who has taken the register, submitted score sheets and sent lesson notes for
              approval. HODs review before anything reaches you.
            </p>
          </div>
          <div class="card">
            <div
              class="small"
              style="
                font-weight: 700;
                color: #a63c35;
                text-transform: uppercase;
                letter-spacing: 0.06em;
              "
            >
              The problem
            </div>
            <div class="h4" style="margin-top: 8px">
              "I have three campuses and no clear picture of any."
            </div>
            <div style="height: 2px; background: #efe2cc; margin: 18px 0"></div>
            <div
              class="small"
              style="
                font-weight: 700;
                color: #24664a;
                text-transform: uppercase;
                letter-spacing: 0.06em;
              "
            >
              On EduTrack
            </div>
            <p class="body" style="margin-top: 8px">
              Every campus and every school in your group on one dashboard. Branch heads see only
              their branch; you see everything.
            </p>
          </div>
          <div class="card">
            <div
              class="small"
              style="
                font-weight: 700;
                color: #a63c35;
                text-transform: uppercase;
                letter-spacing: 0.06em;
              "
            >
              The problem
            </div>
            <div class="h4" style="margin-top: 8px">
              "Our records left with the staff member who kept them."
            </div>
            <div style="height: 2px; background: #efe2cc; margin: 18px 0"></div>
            <div
              class="small"
              style="
                font-weight: 700;
                color: #24664a;
                text-transform: uppercase;
                letter-spacing: 0.06em;
              "
            >
              On EduTrack
            </div>
            <p class="body" style="margin-top: 8px">
              Records live in the school's account, not on one laptop. Switch off a leaver's login
              in seconds, and every change anyone makes is logged.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- OWNER SPOTLIGHT -->
    <section style="padding: 0 24px 96px">
      <div
        class="pop split"
        style="
          max-width: 1240px;
          margin: 0 auto;
          background: #252321;
          color: #fcf6ec;
          border-radius: 44px;
          padding: clamp(28px, 5vw, 64px);
          box-shadow: 10px 10px 0 #f19e3f;
        "
      >
        <div class="on-dark">
          <div class="eyebrow">For proprietors</div>
          <h2 class="h2" style="margin-top: 20px; font-size: clamp(36px, 4.2vw, 58px)">
            Know your school's numbers before you reach the gate.
          </h2>
          <p class="lead" style="margin-top: 20px">
            Open EduTrack on your phone in Abuja, Lagos or abroad and see what your bursar and
            principal see.
          </p>
          <ul class="ticks" style="margin-top: 28px; color: #fcf6ec">
            <li>Money collected today, this term, and who still owes</li>
            <li>Attendance across every class and campus</li>
            <li>Which result sheets are done, waiting or late</li>
            <li>Income against expenses, with a cash book your accountant will like</li>
          </ul>
        </div>
        <div style="position: relative; min-height: 440px">
          <div
            class="pop"
            style="
              background: #fff;
              color: #252321;
              border-radius: 24px;
              padding: 22px;
              font-size: 13px;
              box-shadow: 7px 7px 0 #fcf6ec;
            "
          >
            <div style="display: flex; justify-content: space-between; align-items: center">
              <div>
                <div style="color: #68635d; font-size: 12px">All campuses · Second term</div>
                <div style="font-weight: 800; font-size: 17px; margin-top: 2px">
                  Good evening, Chief Adebayo
                </div>
              </div>
              <div
                style="
                  width: 36px;
                  height: 36px;
                  border-radius: 50%;
                  background: #f3e3cb;
                  color: #9b403c;
                  font-weight: 800;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                "
              >
                CA
              </div>
            </div>
            <div
              style="
                display: grid;
                grid-template-columns: repeat(2, minmax(0, 1fr));
                gap: 10px;
                margin-top: 16px;
              "
            >
              <div style="background: #fcf6ec; border-radius: 14px; padding: 12px">
                <div style="color: #68635d; font-size: 11px">Collected this term</div>
                <div style="font-size: 22px; font-weight: 900; margin-top: 3px">₦41.2m</div>
                <div style="color: #24664a; font-size: 11px; font-weight: 600">72% of invoiced</div>
              </div>
              <div style="background: #fcf6ec; border-radius: 14px; padding: 12px">
                <div style="color: #68635d; font-size: 11px">Outstanding</div>
                <div style="font-size: 22px; font-weight: 900; margin-top: 3px; color: #9b403c">
                  ₦15.9m
                </div>
                <div style="color: #68635d; font-size: 11px">214 students</div>
              </div>
              <div style="background: #fcf6ec; border-radius: 14px; padding: 12px">
                <div style="color: #68635d; font-size: 11px">Present today</div>
                <div style="font-size: 22px; font-weight: 900; margin-top: 3px">95%</div>
                <div style="color: #68635d; font-size: 11px">3 campuses</div>
              </div>
              <div style="background: #fcf6ec; border-radius: 14px; padding: 12px">
                <div style="color: #68635d; font-size: 11px">Result sheets</div>
                <div style="font-size: 22px; font-weight: 900; margin-top: 3px">118/126</div>
                <div style="color: #7a500c; font-size: 11px; font-weight: 600">
                  8 waiting for HOD
                </div>
              </div>
            </div>
            <div style="font-weight: 700; margin-top: 16px">Collections by campus</div>
            <div style="display: flex; flex-direction: column; gap: 8px; margin-top: 10px">
              <div style="display: flex; align-items: center; gap: 10px">
                <span style="width: 70px">Lekki</span>
                <div
                  style="
                    flex: 1;
                    height: 10px;
                    background: #f1eee8;
                    border-radius: 5px;
                    overflow: hidden;
                  "
                >
                  <div style="width: 84%; height: 100%; background: #9b403c"></div>
                </div>
                <span style="font-weight: 700">84%</span>
              </div>
              <div style="display: flex; align-items: center; gap: 10px">
                <span style="width: 70px">Ikeja</span>
                <div
                  style="
                    flex: 1;
                    height: 10px;
                    background: #f1eee8;
                    border-radius: 5px;
                    overflow: hidden;
                  "
                >
                  <div style="width: 67%; height: 100%; background: #f19e3f"></div>
                </div>
                <span style="font-weight: 700">67%</span>
              </div>
              <div style="display: flex; align-items: center; gap: 10px">
                <span style="width: 70px">Ajah</span>
                <div
                  style="
                    flex: 1;
                    height: 10px;
                    background: #f1eee8;
                    border-radius: 5px;
                    overflow: hidden;
                  "
                >
                  <div style="width: 61%; height: 100%; background: #2e7d5b"></div>
                </div>
                <span style="font-weight: 700">61%</span>
              </div>
            </div>
          </div>
          <img
            class="bob"
            src="/images/art/chart.svg"
            alt=""
            style="position: absolute; right: -16px; bottom: -10px; width: 150px; --r: 6deg"
            loading="lazy"
          />
        </div>
      </div>
    </section>

    <!-- PORTALS -->
    <section style="padding: 20px 24px 100px">
      <div style="max-width: 1240px; margin: 0 auto">
        <div
          style="
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
            gap: 24px;
            flex-wrap: wrap;
          "
        >
          <h2 class="h2" style="max-width: 760px">
            Everyone in your school gets <span class="brick">their own space.</span>
          </h2>
          <p class="lead" style="max-width: 380px">
            Four portals on your school's own address, like
            <strong style="color: #252321">yourschool.edutrack.ng</strong>, carrying your crest and
            colours.
          </p>
        </div>
        <div class="acc" style="margin-top: 56px">
          <div
            class="pop"
            :style="`flex:${f0};min-width:0;background:#9B403C;color:#fff;border-radius:32px;overflow:hidden;transition:flex .5s ease`"
          >
            <template v-if="a0">
              <div style="display: flex; flex-wrap: wrap; height: 100%">
                <div style="flex: 1 1 300px; padding: 40px; display: flex; flex-direction: column">
                  <div style="font-size: 14px; font-weight: 700; opacity: 0.85">
                    For proprietors, principals &amp; bursars
                  </div>
                  <div
                    style="
                      font-size: 44px;
                      font-weight: 900;
                      letter-spacing: -0.04em;
                      margin-top: 10px;
                      line-height: 1;
                    "
                  >
                    School Admin
                  </div>
                  <p
                    style="
                      margin: 16px 0 0;
                      font-size: 17px;
                      line-height: 1.6;
                      opacity: 0.92;
                      max-width: 380px;
                    "
                  >
                    Admissions, classes, staff, timetables, result approval, fees, reports and every
                    campus, run from one dashboard.
                  </p>
                  <div
                    style="
                      display: flex;
                      flex-wrap: wrap;
                      gap: 8px;
                      margin-top: auto;
                      padding-top: 24px;
                    "
                  >
                    <span class="chip">Setup wizard</span><span class="chip">Approvals</span
                    ><span class="chip">Finance</span><span class="chip">16 reports</span>
                  </div>
                </div>
                <div
                  style="
                    flex: 1 1 300px;
                    background: #f3e3cb;
                    border-left: 3px solid #252321;
                    position: relative;
                    min-height: 300px;
                  "
                >
                  <img
                    src="/images/art/chalkboard.svg"
                    alt=""
                    style="
                      position: absolute;
                      left: 24px;
                      top: 28px;
                      width: 200px;
                      transform: rotate(-6deg);
                    "
                    loading="lazy"
                  />
                  <img
                    src="/images/art/schoolbag.svg"
                    alt=""
                    style="
                      position: absolute;
                      right: 28px;
                      top: 200px;
                      width: 130px;
                      transform: rotate(8deg);
                    "
                    loading="lazy"
                  />
                  <img
                    src="/images/art/bell.svg"
                    alt=""
                    style="
                      position: absolute;
                      left: 40px;
                      bottom: 36px;
                      width: 120px;
                      transform: rotate(-12deg);
                    "
                    loading="lazy"
                  />
                </div>
              </div>
            </template>
            <template v-if="c0">
              <button
                type="button"
                @click="pick0"
                aria-label="Show School Admin"
                style="
                  all: unset;
                  cursor: pointer;
                  width: 100%;
                  height: 100%;
                  display: flex;
                  flex-direction: column;
                  align-items: center;
                  justify-content: space-between;
                  padding: 28px 0;
                  box-sizing: border-box;
                "
              >
                <span class="vt" style="font-size: 30px; font-weight: 900; letter-spacing: -0.03em"
                  >School Admin</span
                ><span
                  style="
                    width: 44px;
                    height: 44px;
                    border-radius: 50%;
                    background: #fff;
                    color: #9b403c;
                    font-size: 24px;
                    font-weight: 700;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                  "
                  >+</span
                >
              </button>
            </template>
          </div>
          <div
            class="pop"
            :style="`flex:${f1};min-width:0;background:#F19E3F;border-radius:32px;overflow:hidden;transition:flex .5s ease`"
          >
            <template v-if="a1">
              <div style="display: flex; flex-wrap: wrap; height: 100%">
                <div style="flex: 1 1 300px; padding: 40px; display: flex; flex-direction: column">
                  <div style="font-size: 14px; font-weight: 700">
                    For teachers, HODs and house staff
                  </div>
                  <div
                    style="
                      font-size: 44px;
                      font-weight: 900;
                      letter-spacing: -0.04em;
                      margin-top: 10px;
                      line-height: 1;
                    "
                  >
                    Teacher Workspace
                  </div>
                  <p style="margin: 16px 0 0; font-size: 17px; line-height: 1.6; max-width: 380px">
                    Mark the register, enter scores, write lesson notes, set homework and write
                    report card comments, all from a phone.
                  </p>
                  <div
                    style="
                      display: flex;
                      flex-wrap: wrap;
                      gap: 8px;
                      margin-top: auto;
                      padding-top: 24px;
                    "
                  >
                    <span class="chip">Score entry</span><span class="chip">Lesson notes</span
                    ><span class="chip">Register</span><span class="chip">Homework</span>
                  </div>
                </div>
                <div
                  style="
                    flex: 1 1 300px;
                    border-left: 3px solid #252321;
                    position: relative;
                    min-height: 300px;
                  "
                >
                  <NuxtImg
                    src="/images/photos/teacher-class.jpg"
                    alt="A teacher reading to her class"
                    style="
                      position: absolute;
                      inset: 0;
                      width: 100%;
                      height: 100%;
                      object-fit: cover;
                      object-position: 30% 50%;
                    "
                    format="webp"
                    sizes="xs:100vw sm:100vw md:60vw xl:760px"
                    loading="lazy"
                  />
                </div>
              </div>
            </template>
            <template v-if="c1">
              <button
                type="button"
                @click="pick1"
                aria-label="Show Teacher Workspace"
                style="
                  all: unset;
                  cursor: pointer;
                  width: 100%;
                  height: 100%;
                  display: flex;
                  flex-direction: column;
                  align-items: center;
                  justify-content: space-between;
                  padding: 28px 0;
                  box-sizing: border-box;
                "
              >
                <span class="vt" style="font-size: 30px; font-weight: 900; letter-spacing: -0.03em"
                  >Teachers</span
                ><span
                  style="
                    width: 44px;
                    height: 44px;
                    border-radius: 50%;
                    background: #252321;
                    color: #f19e3f;
                    font-size: 24px;
                    font-weight: 700;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                  "
                  >+</span
                >
              </button>
            </template>
          </div>
          <div
            class="pop"
            :style="`flex:${f2};min-width:0;background:#F3E3CB;border-radius:32px;overflow:hidden;transition:flex .5s ease`"
          >
            <template v-if="a2">
              <div style="display: flex; flex-wrap: wrap; height: 100%">
                <div style="flex: 1 1 300px; padding: 40px; display: flex; flex-direction: column">
                  <div style="font-size: 14px; font-weight: 700; color: #9b403c">
                    For mums, dads and guardians
                  </div>
                  <div
                    style="
                      font-size: 44px;
                      font-weight: 900;
                      letter-spacing: -0.04em;
                      margin-top: 10px;
                      line-height: 1;
                    "
                  >
                    Parent Portal
                  </div>
                  <p style="margin: 16px 0 0; font-size: 17px; line-height: 1.6; max-width: 380px">
                    Report cards, invoices, receipts, attendance and homework for every child, even
                    across different schools, with one phone-number login.
                  </p>
                  <div
                    style="
                      display: flex;
                      flex-wrap: wrap;
                      gap: 8px;
                      margin-top: auto;
                      padding-top: 24px;
                    "
                  >
                    <span class="chip">Results</span><span class="chip">Fees &amp; receipts</span
                    ><span class="chip">Chat with teachers</span>
                  </div>
                </div>
                <div
                  style="
                    flex: 1 1 300px;
                    border-left: 3px solid #252321;
                    position: relative;
                    min-height: 300px;
                  "
                >
                  <NuxtImg
                    src="/images/photos/parent-phone.jpg"
                    alt="A mother smiling at her phone"
                    style="
                      position: absolute;
                      inset: 0;
                      width: 100%;
                      height: 100%;
                      object-fit: cover;
                      object-position: 45% 40%;
                    "
                    format="webp"
                    sizes="xs:100vw sm:100vw md:60vw xl:760px"
                    loading="lazy"
                  />
                </div>
              </div>
            </template>
            <template v-if="c2">
              <button
                type="button"
                @click="pick2"
                aria-label="Show Parent Portal"
                style="
                  all: unset;
                  cursor: pointer;
                  width: 100%;
                  height: 100%;
                  display: flex;
                  flex-direction: column;
                  align-items: center;
                  justify-content: space-between;
                  padding: 28px 0;
                  box-sizing: border-box;
                "
              >
                <span class="vt" style="font-size: 30px; font-weight: 900; letter-spacing: -0.03em"
                  >Parents</span
                ><span
                  style="
                    width: 44px;
                    height: 44px;
                    border-radius: 50%;
                    background: #9b403c;
                    color: #fff;
                    font-size: 24px;
                    font-weight: 700;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                  "
                  >+</span
                >
              </button>
            </template>
          </div>
          <div
            class="pop"
            :style="`flex:${f3};min-width:0;background:#2E7D5B;color:#fff;border-radius:32px;overflow:hidden;transition:flex .5s ease`"
          >
            <template v-if="a3">
              <div style="display: flex; flex-wrap: wrap; height: 100%">
                <div style="flex: 1 1 300px; padding: 40px; display: flex; flex-direction: column">
                  <div style="font-size: 14px; font-weight: 700; opacity: 0.9">
                    For pupils and students
                  </div>
                  <div
                    style="
                      font-size: 44px;
                      font-weight: 900;
                      letter-spacing: -0.04em;
                      margin-top: 10px;
                      line-height: 1;
                    "
                  >
                    Student Portal
                  </div>
                  <p
                    style="
                      margin: 16px 0 0;
                      font-size: 17px;
                      line-height: 1.6;
                      opacity: 0.95;
                      max-width: 380px;
                    "
                  >
                    Students sign in with their admission number to see their timetable, homework,
                    class materials and results.
                  </p>
                  <div
                    style="
                      display: flex;
                      flex-wrap: wrap;
                      gap: 8px;
                      margin-top: auto;
                      padding-top: 24px;
                    "
                  >
                    <span class="chip">Timetable</span><span class="chip">Homework</span
                    ><span class="chip">Results</span>
                  </div>
                </div>
                <div
                  style="
                    flex: 1 1 300px;
                    border-left: 3px solid #252321;
                    position: relative;
                    min-height: 300px;
                  "
                >
                  <NuxtImg
                    src="/images/photos/boy-chin.jpg"
                    alt="A smiling schoolboy"
                    style="
                      position: absolute;
                      inset: 0;
                      width: 100%;
                      height: 100%;
                      object-fit: cover;
                      object-position: 70% 40%;
                    "
                    format="webp"
                    sizes="xs:100vw sm:100vw md:60vw xl:760px"
                    loading="lazy"
                  />
                </div>
              </div>
            </template>
            <template v-if="c3">
              <button
                type="button"
                @click="pick3"
                aria-label="Show Student Portal"
                style="
                  all: unset;
                  cursor: pointer;
                  width: 100%;
                  height: 100%;
                  display: flex;
                  flex-direction: column;
                  align-items: center;
                  justify-content: space-between;
                  padding: 28px 0;
                  box-sizing: border-box;
                "
              >
                <span class="vt" style="font-size: 30px; font-weight: 900; letter-spacing: -0.03em"
                  >Students</span
                ><span
                  style="
                    width: 44px;
                    height: 44px;
                    border-radius: 50%;
                    background: #fff;
                    color: #2e7d5b;
                    font-size: 24px;
                    font-weight: 700;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                  "
                  >+</span
                >
              </button>
            </template>
          </div>
        </div>
      </div>
    </section>

    <!-- RESULTS -->
    <section style="padding: 20px 24px 100px">
      <div class="split" style="max-width: 1240px; margin: 0 auto; gap: 64px">
        <div style="position: relative; height: 640px">
          <div
            style="
              position: absolute;
              left: 30px;
              top: 0;
              width: 380px;
              height: 560px;
              background: #2e7d5b;
              border: 3px solid #252321;
              border-radius: 999px 999px 36px 36px;
              transform: rotate(-5deg);
            "
          ></div>
          <NuxtImg
            class="arch"
            src="/images/photos/kids-window.jpg"
            alt="Two pupils on a window ledge balancing books on their heads"
            style="
              position: absolute;
              left: 30px;
              top: 0;
              width: 380px;
              height: 560px;
              object-position: 50% 30%;
            "
            format="webp"
            sizes="xs:100vw sm:100vw md:60vw xl:760px"
            loading="lazy"
          />
          <img
            class="bob"
            src="/images/art/report-card.svg"
            alt=""
            style="position: absolute; left: -10px; top: 300px; width: 150px; --r: -8deg"
            loading="lazy"
          />
          <div
            class="pop"
            style="
              position: absolute;
              right: 0;
              bottom: 0;
              width: 340px;
              background: #fff;
              border-radius: 24px;
              padding: 20px;
              font-size: 13px;
            "
          >
            <div
              style="
                display: flex;
                align-items: center;
                gap: 10px;
                border-bottom: 2px solid #9b403c;
                padding-bottom: 12px;
              "
            >
              <div
                style="
                  width: 38px;
                  height: 38px;
                  border-radius: 50%;
                  background: #9b403c;
                  color: #fff;
                  font-weight: 800;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                "
              >
                GC
              </div>
              <div style="flex: 1">
                <div style="font-weight: 700">Greenfield College</div>
                <div style="color: #68635d; font-size: 12px">Third term · cumulative</div>
              </div>
            </div>
            <div
              style="
                display: grid;
                grid-template-columns: 2fr 1fr 1fr 1fr 1fr;
                gap: 6px;
                padding: 9px 0;
                color: #68635d;
                font-size: 11px;
                font-weight: 700;
              "
            >
              <span>SUBJECT</span><span>1ST</span><span>2ND</span><span>3RD</span><span>AVG</span>
            </div>
            <div
              style="
                display: grid;
                grid-template-columns: 2fr 1fr 1fr 1fr 1fr;
                gap: 6px;
                padding: 8px 0;
                border-top: 1px solid #f1eee8;
              "
            >
              <span>Mathematics</span><span>90</span><span>84</span><span>88</span
              ><span style="color: #24664a; font-weight: 800">87</span>
            </div>
            <div
              style="
                display: grid;
                grid-template-columns: 2fr 1fr 1fr 1fr 1fr;
                gap: 6px;
                padding: 8px 0;
                border-top: 1px solid #f1eee8;
              "
            >
              <span>English</span><span>81</span><span>78</span><span>85</span
              ><span style="color: #24664a; font-weight: 800">81</span>
            </div>
            <div
              style="
                display: grid;
                grid-template-columns: 2fr 1fr 1fr 1fr 1fr;
                gap: 6px;
                padding: 8px 0;
                border-top: 1px solid #f1eee8;
              "
            >
              <span>Basic Science</span><span>74</span><span>70</span><span>79</span
              ><span style="color: #33608f; font-weight: 800">74</span>
            </div>
            <div
              style="
                margin-top: 10px;
                background: #e7f2ec;
                color: #24664a;
                border-radius: 10px;
                padding: 9px 12px;
                font-weight: 700;
              "
            >
              Promoted to JSS 3 · annual average 80.6%
            </div>
          </div>
        </div>
        <div>
          <div class="eyebrow">Results &amp; report cards</div>
          <h2 class="h2" style="margin-top: 20px">Report cards ready the day exams end.</h2>
          <p class="lead" style="margin-top: 20px">
            No broadsheets, no calculators, no "please recompute". EduTrack does the arithmetic, so
            your teachers can concentrate on teaching.
          </p>
          <ul class="ticks" style="margin-top: 28px">
            <li>
              <strong>Your grading, per section:</strong> your CA and exam weights, WAEC-style A1–F9
              for seniors, ratings for nursery
            </li>
            <li>
              <strong>Positions done right:</strong> class and subject positions with ties shared,
              or switched off
            </li>
            <li>
              <strong>Third term sorted:</strong> cumulative averages and promotion suggestions from
              your own pass rule
            </li>
            <li>
              <strong>Nobody tampers with scores:</strong> teacher → HOD → head approval, and every
              later correction logged
            </li>
            <li>
              <strong>Science and art streams:</strong> each class arm can offer its own subjects
            </li>
          </ul>
          <a class="btn btn-white" href="/features" style="margin-top: 30px">All result features</a>
        </div>
      </div>
    </section>

    <!-- FEES -->
    <section style="padding: 0 24px 100px">
      <div
        class="pop split"
        style="
          max-width: 1240px;
          margin: 0 auto;
          background: #9b403c;
          color: #fff;
          border-radius: 44px;
          padding: clamp(28px, 5vw, 64px);
          box-shadow: 10px 10px 0 #252321;
        "
      >
        <div class="on-dark">
          <div class="eyebrow cream">Fees &amp; finance</div>
          <h2 class="h2" style="margin-top: 20px">Know who has paid, to the last kobo.</h2>
          <p class="lead" style="margin-top: 20px; color: rgba(255, 255, 255, 0.92)">
            Invoices build themselves each term. Parents pay by transfer and upload proof; your
            bursar verifies it and the receipt goes out. No more "I paid last week".
          </p>
          <ul class="ticks" style="margin-top: 26px; color: #fff">
            <li>Fee items per class, with optional items like bus or lunch</li>
            <li>Sibling discounts, scholarships and installment plans</li>
            <li>Automatic reminders before and after due dates</li>
            <li>Optional: hold report cards until fees are cleared</li>
            <li>Expenses, cash book and income-against-expenditure</li>
          </ul>
        </div>
        <div style="position: relative; height: 500px">
          <NuxtImg
            class="photo"
            src="/images/photos/two-boys.jpg"
            alt="Two smiling schoolboys with backpacks"
            style="
              position: absolute;
              right: 0;
              top: 0;
              width: 88%;
              height: 340px;
              object-position: 50% 35%;
            "
            format="webp"
            sizes="xs:100vw sm:100vw md:60vw xl:760px"
            loading="lazy"
          />
          <img
            class="bob"
            src="/images/art/naira.svg"
            alt=""
            style="position: absolute; right: -20px; bottom: 10px; width: 170px; --r: 6deg"
            loading="lazy"
          />
          <div
            class="pop"
            style="
              position: absolute;
              left: 0;
              bottom: 0;
              width: 320px;
              background: #fff;
              color: #252321;
              border-radius: 22px;
              padding: 18px;
              font-size: 13px;
            "
          >
            <div style="display: flex; justify-content: space-between; align-items: center">
              <span style="font-weight: 700">Tobi A. · SS 1 term invoice</span
              ><span
                style="
                  background: #fbf1de;
                  color: #7a500c;
                  font-weight: 700;
                  border-radius: 999px;
                  padding: 4px 9px;
                  font-size: 11px;
                "
                >Installment 1 of 2</span
              >
            </div>
            <div style="display: flex; justify-content: space-between; margin-top: 12px">
              <span style="color: #4a4641">Tuition</span
              ><span style="font-weight: 600">₦245,000</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-top: 6px">
              <span style="color: #4a4641">Books &amp; ICT</span
              ><span style="font-weight: 600">₦53,500</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-top: 6px">
              <span style="color: #2e7d5b">Sibling discount</span
              ><span style="font-weight: 600; color: #2e7d5b">−₦24,500</span>
            </div>
            <div
              style="
                height: 8px;
                background: #f1eee8;
                border-radius: 4px;
                margin-top: 12px;
                overflow: hidden;
              "
            >
              <div style="width: 55%; height: 100%; background: #2e7d5b"></div>
            </div>
            <div style="display: flex; justify-content: space-between; margin-top: 8px">
              <span style="color: #68635d">Balance</span
              ><span style="font-weight: 900; color: #9b403c; font-size: 16px">₦124,000</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- BENTO -->
    <section style="padding: 0 24px 110px">
      <div class="grid3" style="max-width: 1240px; margin: 0 auto">
        <div class="card" style="background: #f3e3cb; display: flex; flex-direction: column">
          <img src="/images/art/clipboard.svg" alt="" style="width: 90px" loading="lazy" />
          <div class="h3" style="margin-top: 18px">The morning register in a minute.</div>
          <p class="body" style="margin: 12px 0 0">
            Class teachers mark attendance on their phone. Parents see absences the same day in
            their portal, and attendance prints on the report card.
          </p>
        </div>
        <div
          class="card"
          style="background: #252321; color: #fcf6ec; display: flex; flex-direction: column"
        >
          <img src="/images/art/megaphone.svg" alt="" style="width: 110px" loading="lazy" />
          <div class="h3" style="margin-top: 18px">
            Reach every parent, under your school's name.
          </div>
          <p style="margin: 12px 0 0; opacity: 0.8; line-height: 1.6">
            Announcements by class or to named people, bulk SMS from your own sender ID, email, and
            parent–teacher chat with a shared school inbox.
          </p>
        </div>
        <div class="card" style="display: flex; flex-direction: column">
          <img src="/images/art/bunkbed.svg" alt="" style="width: 100px" loading="lazy" />
          <div class="h3" style="margin-top: 18px">Boarding house, fully managed.</div>
          <p class="body" style="margin: 12px 0 0">
            Hostels, rooms and beds, exeats approved by house masters, gate sign-out, roll calls,
            sick bay and visiting days. Parents are alerted at each step.
          </p>
        </div>
      </div>
    </section>

    <!-- WHY NIGERIA -->
    <section style="background: #252321; color: #fcf6ec; padding: 110px 24px">
      <div style="max-width: 1240px; margin: 0 auto">
        <NuxtImg
          class="photo"
          src="/images/photos/classroom-wide.jpg"
          alt="A full classroom of Nigerian secondary school students"
          style="
            width: 100%;
            height: 440px;
            object-position: 50% 45%;
            border-color: #fcf6ec;
            border-radius: 36px;
          "
          format="webp"
          sizes="xs:100vw sm:100vw md:60vw xl:760px"
          loading="lazy"
        />
        <div
          style="
            position: relative;
            margin: -120px 0 0 clamp(0px, 4vw, 48px);
            max-width: 720px;
            background: #f19e3f;
            color: #252321;
            border: 3px solid #fcf6ec;
            border-radius: 32px;
            padding: clamp(24px, 4vw, 44px);
            box-shadow: 8px 8px 0 #fcf6ec;
          "
        >
          <div style="font-size: 14px; font-weight: 700">Built for how Nigerian schools work</div>
          <h2 class="h2" style="margin-top: 12px; font-size: clamp(34px, 4.2vw, 58px)">
            Terms, sessions, campuses and naira. Not a foreign tool, adapted.
          </h2>
        </div>
        <div class="grid3 on-dark m-scroll" style="margin-top: 72px; gap: 36px 40px">
          <div>
            <div class="h4 orange">Three-term sessions</div>
            <p class="body" style="margin-top: 8px">
              Resumption dates, mid-term breaks, promotion and graduation, the way your calendar
              already runs.
            </p>
          </div>
          <div>
            <div class="h4 orange">Start mid-session</div>
            <p class="body" style="margin-top: 8px">
              Join in January. Upload first-term results so second and third-term cumulatives still
              add up.
            </p>
          </div>
          <div>
            <div class="h4 orange">Light on data</div>
            <p class="body" style="margin-top: 8px">
              Works in the browser of an everyday Android phone. Nothing for parents or teachers to
              install.
            </p>
          </div>
          <div>
            <div class="h4 orange">Nursery to SS 3</div>
            <p class="body" style="margin-top: 8px">
              Each section keeps its own subjects, grading and report card, in one school account.
            </p>
          </div>
          <div>
            <div class="h4 orange">Cross-campus promotion</div>
            <p class="body" style="margin-top: 8px">
              Primary 6 at one campus moves up to JSS 1 at another, keeping the same admission
              number.
            </p>
          </div>
          <div>
            <div class="h4 orange">Real people on WhatsApp</div>
            <p class="body" style="margin-top: 8px">
              Reach our team on WhatsApp, phone, email or a ticket from your dashboard.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- FOUNDING SCHOOLS -->
    <section class="sec">
      <div class="wrap">
        <div class="split" style="align-items: flex-start">
          <div>
            <div class="eyebrow">Founding schools</div>
            <h2 class="h2" style="margin-top: 20px; font-size: clamp(36px, 4.2vw, 58px)">
              Be one of the first schools on EduTrack.
            </h2>
            <p class="lead" style="margin-top: 20px">
              We're welcoming a small group of founding schools for the 2026/2027 session. You get
              our full attention, and a direct say in what we build next.
            </p>
            <a class="btn btn-brick" href="/contact" style="margin-top: 30px"
              >Apply as a founding school</a
            >
          </div>
          <div
            class="m-scroll"
            style="
              display: grid;
              grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr));
              gap: 20px;
            "
          >
            <div class="card" style="padding: 24px">
              <img src="/images/art/books.svg" alt="" style="width: 74px" loading="lazy" />
              <div class="h4" style="margin-top: 12px">We move your records</div>
              <p class="small" style="margin: 6px 0 0">
                Students, staff, subjects, past results and balances, from your spreadsheets.
              </p>
            </div>
            <div class="card" style="padding: 24px">
              <img src="/images/art/chalkboard.svg" alt="" style="width: 84px" loading="lazy" />
              <div class="h4" style="margin-top: 12px">Free staff training</div>
              <p class="small" style="margin: 6px 0 0">
                For your admin, bursar, HODs and teachers, on site or online.
              </p>
            </div>
            <div class="card" style="padding: 24px">
              <img src="/images/art/avatar-2.svg" alt="" style="width: 66px" loading="lazy" />
              <div class="h4" style="margin-top: 12px">Your own onboarding person</div>
              <p class="small" style="margin: 6px 0 0">
                One named person who stays with you until your first term runs smoothly.
              </p>
            </div>
            <div class="card" style="padding: 24px">
              <img src="/images/art/phone-chat.svg" alt="" style="width: 64px" loading="lazy" />
              <div class="h4" style="margin-top: 12px">WhatsApp &amp; phone support</div>
              <p class="small" style="margin: 6px 0 0">
                Talk to a person, not a bot, when you need help.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- STEPS -->
    <section style="padding: 0 24px 90px">
      <div style="max-width: 1240px; margin: 0 auto">
        <h2 class="h2" style="max-width: 820px">
          Switch over <span class="brick">in the middle of a term.</span>
        </h2>
        <div class="grid4 m-scroll" style="margin-top: 50px">
          <div class="card" style="padding: 0; overflow: hidden">
            <div
              style="
                background: #f3e3cb;
                border-bottom: 3px solid #252321;
                height: 170px;
                display: flex;
                align-items: center;
                justify-content: center;
              "
            >
              <img src="/images/art/calendar.svg" alt="" style="width: 120px" loading="lazy" />
            </div>
            <div style="padding: 22px">
              <div class="small" style="font-weight: 800; color: #9b403c">Step 1 · Demo</div>
              <div class="h4" style="margin-top: 6px">See it with your classes</div>
              <p class="small" style="margin: 8px 0 0">
                A 30-minute call on WhatsApp, Zoom or at your school.
              </p>
            </div>
          </div>
          <div class="card" style="padding: 0; overflow: hidden">
            <div
              style="
                background: #f19e3f;
                border-bottom: 3px solid #252321;
                height: 170px;
                display: flex;
                align-items: center;
                justify-content: center;
              "
            >
              <img src="/images/art/books.svg" alt="" style="width: 140px" loading="lazy" />
            </div>
            <div style="padding: 22px">
              <div class="small" style="font-weight: 800; color: #9b403c">Step 2 · Records</div>
              <div class="h4" style="margin-top: 6px">We bring in your data</div>
              <p class="small" style="margin: 8px 0 0">
                Send your spreadsheets; we import students, staff and balances.
              </p>
            </div>
          </div>
          <div class="card" style="padding: 0; overflow: hidden">
            <div
              style="
                background: #b9dfc8;
                border-bottom: 3px solid #252321;
                height: 170px;
                display: flex;
                align-items: center;
                justify-content: center;
              "
            >
              <img src="/images/art/chalkboard.svg" alt="" style="width: 150px" loading="lazy" />
            </div>
            <div style="padding: 22px">
              <div class="small" style="font-weight: 800; color: #9b403c">Step 3 · Training</div>
              <div class="h4" style="margin-top: 6px">Your staff learn it</div>
              <p class="small" style="margin: 8px 0 0">
                Short sessions for each role: admin, bursar, HODs, teachers.
              </p>
            </div>
          </div>
          <div class="card" style="padding: 0; overflow: hidden">
            <div
              style="
                background: #9b403c;
                border-bottom: 3px solid #252321;
                height: 170px;
                display: flex;
                align-items: center;
                justify-content: center;
              "
            >
              <img src="/images/art/phone-chat.svg" alt="" style="width: 110px" loading="lazy" />
            </div>
            <div style="padding: 22px">
              <div class="small" style="font-weight: 800; color: #9b403c">Step 4 · Go live</div>
              <div class="h4" style="margin-top: 6px">Invite your parents</div>
              <p class="small" style="margin: 8px 0 0">
                Parents get an invite and sign in with their phone number.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- PLANS TEASER -->
    <section style="padding: 0 24px 100px">
      <div style="max-width: 1240px; margin: 0 auto">
        <div
          style="
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
            gap: 24px;
            flex-wrap: wrap;
          "
        >
          <h2 class="h2">A plan for every size of school.</h2>
          <a class="btn btn-white" href="/pricing">Compare plans</a>
        </div>
        <div class="grid3" style="margin-top: 44px">
          <div class="card">
            <div style="display: flex; justify-content: space-between; align-items: flex-start">
              <div class="h3">Starter</div>
              <img
                src="/images/art/schoolbag.svg"
                alt=""
                style="width: 64px; transform: rotate(8deg)"
                loading="lazy"
              />
            </div>
            <p class="body" style="margin-top: 8px">
              One or two campuses, up to 500 students. Results, fees, attendance and the parent
              portal.
            </p>
          </div>
          <div class="card" style="background: #9b403c; color: #fff; position: relative">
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
              Most popular
            </div>
            <div style="display: flex; justify-content: space-between; align-items: flex-start">
              <div class="h3">Growth</div>
              <img src="/images/art/bus.svg" alt="" style="width: 96px" loading="lazy" />
            </div>
            <p style="margin: 8px 0 0; line-height: 1.65; opacity: 0.92">
              Up to 5 campuses and 1,500 students. Adds bulk SMS, discounts, expenses, homework, the
              student portal and reports.
            </p>
          </div>
          <div
            class="card"
            style="background: #252321; color: #fcf6ec; box-shadow: 7px 7px 0 #f19e3f"
          >
            <div style="display: flex; justify-content: space-between; align-items: flex-start">
              <div class="h3">Enterprise</div>
              <img src="/images/art/bunkbed.svg" alt="" style="width: 60px" loading="lazy" />
            </div>
            <p style="margin: 8px 0 0; line-height: 1.65; opacity: 0.8">
              School groups. Unlimited campuses and students, a group dashboard, shared templates
              and priority support.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- FAQ -->
    <section style="padding: 0 24px 80px">
      <div style="max-width: 1240px; margin: 0 auto; display: flex; flex-wrap: wrap; gap: 56px">
        <div style="flex: 1 1 320px">
          <h2 class="h2">Questions school owners ask us.</h2>
          <p class="lead" style="margin-top: 18px">
            The honest answers, including the tricky ones.
          </p>
          <a class="btn btn-white" href="/faq" style="margin-top: 26px">See all the answers</a>
          <img
            src="/images/art/books.svg"
            alt=""
            style="width: 190px; margin-top: 36px; display: block"
            loading="lazy"
          />
        </div>
        <div
          style="flex: 2 1 560px; min-width: 0; display: flex; flex-direction: column; gap: 14px"
        >
          <template v-for="(f, fi) in faqs" :key="fi">
            <div
              :style="`background:#fff;border:3px solid #252321;border-radius:22px;box-shadow:${f.shadow}`"
            >
              <button
                type="button"
                @click="f.toggle"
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
      </div>
    </section>
  </div>
</template>

<style>
.lagos {
  position: relative;
  max-width: 1400px;
  margin: 30px auto 0;
  height: 270px;
}
@media (max-width: 820px) {
  .lagos {
    height: auto;
    aspect-ratio: 940 / 300;
    margin-top: 20px;
  }
}
</style>
