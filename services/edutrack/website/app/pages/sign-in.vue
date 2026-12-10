<script setup lang="ts">
definePageMeta({ footerCta: false });
usePageSeo({
  title: 'Sign in — EduTrack',
  description:
    'Sign in to EduTrack. School administrators sign in at admin.edutrack.ng; teachers, parents and students sign in at their school’s own address.',
  path: '/sign-in',
});

const { schoolDomain } = useRuntimeConfig().public;
const slug = ref('');
const host = computed(() => (schoolSlug(slug.value) || 'yourschool') + '.' + schoolDomain);
const type = (e: Event) => (slug.value = (e.target as HTMLInputElement).value);
const portalUrl = (p: string) => `https://${host.value}/${p}`;
const teacherUrl = computed(() => portalUrl('teacher'));
const parentUrl = computed(() => portalUrl('parent'));
const studentUrl = computed(() => portalUrl('student'));
const teacherLabel = computed(() => `${host.value}/teacher`);
const parentLabel = computed(() => `${host.value}/parent`);
const studentLabel = computed(() => `${host.value}/student`);
</script>

<template>
  <div>
    <section style="padding: 70px 24px 50px">
      <div style="max-width: 900px; margin: 0 auto; text-align: center">
        <div class="eyebrow">Sign in</div>
        <h1 class="h1" style="margin-top: 20px; font-size: clamp(42px, 5vw, 72px)">
          Who's signing in today?
        </h1>
        <p class="lead" style="margin: 20px auto 0; max-width: 620px">
          School admins sign in at <strong style="color: #252321">admin.edutrack.ng</strong>.
          Teachers, parents and students sign in at their school's own address.
        </p>
        <div
          class="pop-sm"
          style="
            margin: 32px auto 0;
            max-width: 560px;
            background: #fff;
            border-radius: 999px;
            padding: 8px 8px 8px 22px;
            display: flex;
            align-items: center;
            gap: 6px;
          "
        >
          <input
            type="text"
            :value="slug"
            aria-label="Your school's short name"
            placeholder="yourschool"
            style="
              flex: 1;
              min-width: 0;
              border: 0;
              outline: 0;
              font: inherit;
              font-size: 18px;
              font-weight: 700;
              text-align: right;
              background: transparent;
              color: #9b403c;
            "
            @input="type"
          />
          <span style="font-size: 18px; font-weight: 700; color: #68635d">.edutrack.ng</span>
        </div>
        <p class="small" style="margin-top: 12px">
          Type your school's short name to get the right links. Not sure what it is? Ask your school
          office.
        </p>
      </div>
    </section>

    <section style="padding: 0 24px 100px">
      <div class="grid4" style="max-width: 1240px; margin: 0 auto">
        <a
          class="portal pop lift"
          href="https://admin.edutrack.ng"
          style="background: #9b403c; color: #fff"
        >
          <img src="/images/art/chalkboard.svg" alt="" style="width: 110px" loading="lazy" />
          <div class="h3" style="margin-top: 18px">School Admin</div>
          <p style="margin: 8px 0 0; line-height: 1.55; opacity: 0.92">
            Proprietors, principals, bursars and admin staff.
          </p>
          <div class="go">admin.edutrack.ng →</div>
        </a>
        <a class="portal pop lift" :href="teacherUrl" style="background: #f19e3f; color: #252321">
          <img src="/images/art/clipboard.svg" alt="" style="width: 80px" loading="lazy" />
          <div class="h3" style="margin-top: 18px">Teachers &amp; staff</div>
          <p style="margin: 8px 0 0; line-height: 1.55">
            Teachers, HODs, class teachers and boarding staff.
          </p>
          <div class="go" style="word-break: break-all">{{ teacherLabel }} →</div>
        </a>
        <a class="portal pop lift" :href="parentUrl" style="background: #f3e3cb; color: #252321">
          <img src="/images/art/phone-chat.svg" alt="" style="width: 76px" loading="lazy" />
          <div class="h3" style="margin-top: 18px">Parents</div>
          <p style="margin: 8px 0 0; line-height: 1.55; color: #4a4641">
            Sign in with the phone number your school has for you.
          </p>
          <div class="go" style="word-break: break-all; color: #9b403c">{{ parentLabel }} →</div>
        </a>
        <a class="portal pop lift" :href="studentUrl" style="background: #2e7d5b; color: #fff">
          <img src="/images/art/schoolbag.svg" alt="" style="width: 80px" loading="lazy" />
          <div class="h3" style="margin-top: 18px">Students</div>
          <p style="margin: 8px 0 0; line-height: 1.55; opacity: 0.92">
            Sign in with your admission number and the password on your login slip.
          </p>
          <div class="go" style="word-break: break-all">{{ studentLabel }} →</div>
        </a>
      </div>
      <div class="grid2" style="max-width: 1240px; margin: 40px auto 0">
        <div class="card" style="background: #fff">
          <div class="h4">Forgot your password?</div>
          <p class="body" style="margin-top: 8px">
            Use "Forgot password" on your sign-in page. Parents and students can also ask the school
            office to reset their login.
          </p>
        </div>
        <div class="card" style="background: #fff">
          <div class="h4">Parent with children in two schools?</div>
          <p class="body" style="margin-top: 8px">
            Sign in at either school's address with the same phone number. You'll see all your
            children and can switch between them.
          </p>
        </div>
      </div>
    </section>
  </div>
</template>

<style>
.portal {
  display: flex;
  flex-direction: column;
  border-radius: 30px;
  padding: 30px;
  min-height: 340px;
}
.portal .go {
  margin-top: auto;
  padding-top: 22px;
  font-weight: 800;
  font-size: 17px;
}
</style>
