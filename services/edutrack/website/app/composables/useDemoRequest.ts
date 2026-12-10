import type { DemoRequestInput } from '@edutrack/shared';

/** Reads the demo form's fields. Empty optional fields are left out. */
export function demoRequestFromForm(form: HTMLFormElement): DemoRequestInput {
  const data = new FormData(form);
  const text = (k: string) => {
    const v = data.get(k);
    return typeof v === 'string' && v.trim() ? v.trim() : undefined;
  };
  // The select options are the API's own choices (checked in test/contact-form.test.ts).
  return {
    name: text('name') ?? '',
    role: (text('role') ?? '') as DemoRequestInput['role'],
    schoolName: text('school') ?? '',
    phone: text('phone') ?? '',
    email: text('email'),
    students: text('students') as DemoRequestInput['students'],
    campuses: text('campuses') as DemoRequestInput['campuses'],
    state: text('state'),
    sections: text('sections') as DemoRequestInput['sections'],
    message: text('message'),
    foundingSchool: data.get('founding') !== null,
    website: text('website'),
  };
}

interface ApiError {
  message?: string;
  error?: { message?: string; code?: string };
  code?: string;
}

/** Sends the demo form to the API and tracks how it went. */
export function useDemoRequest() {
  const { apiUrl } = useRuntimeConfig().public;
  const sent = ref(false);
  const sending = ref(false);
  const error = ref('');

  async function submit(e: Event) {
    const form = e.target as HTMLFormElement;
    if (sending.value) return;
    sending.value = true;
    error.value = '';
    try {
      await $fetch(`${apiUrl}/public/demo-requests`, {
        method: 'POST',
        body: demoRequestFromForm(form),
      });
      sent.value = true;
      if (import.meta.client)
        window.scrollTo({ top: form.getBoundingClientRect().top + window.scrollY - 120 });
    } catch (err: unknown) {
      const data = (err as { data?: ApiError; statusCode?: number }).data;
      const status = (err as { statusCode?: number }).statusCode;
      const code = data?.error?.code ?? data?.code;
      if (status === 429 || code === 'RATE_LIMITED')
        error.value =
          'We have already received a few requests from you. We will be in touch, or message us on WhatsApp.';
      else if (status && status >= 400 && status < 500)
        error.value =
          data?.error?.message ?? data?.message ?? 'Please check the details and try again.';
      else
        error.value =
          'We couldn’t send your request just now. Please try again, or message us on WhatsApp.';
    } finally {
      sending.value = false;
    }
  }

  return { sent, sending, error, submit };
}
