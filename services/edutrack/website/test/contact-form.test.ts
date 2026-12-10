// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  DEMO_REQUEST_CAMPUSES,
  DEMO_REQUEST_ROLES,
  DEMO_REQUEST_SECTIONS,
  DEMO_REQUEST_STUDENTS,
} from '@edutrack/shared';
import { describe, expect, it } from 'vitest';
import { demoRequestFromForm } from '~/composables/useDemoRequest';

const page = readFileSync(resolve(__dirname, '../app/pages/contact.vue'), 'utf8');
const template = page.slice(page.indexOf('<template>'), page.lastIndexOf('</template>'));

function renderForm(): HTMLFormElement {
  document.body.innerHTML = template.slice(
    template.indexOf('<form'),
    template.indexOf('</form>') + 7,
  );
  return document.querySelector('form')!;
}

const options = (name: string) =>
  [...renderForm().querySelectorAll(`select[name="${name}"] option`)].map((o) => o.textContent);

describe('the demo form', () => {
  it('offers exactly the choices the API accepts', () => {
    expect(options('role')).toEqual([...DEMO_REQUEST_ROLES]);
    expect(options('students')).toEqual([...DEMO_REQUEST_STUDENTS]);
    expect(options('campuses')).toEqual([...DEMO_REQUEST_CAMPUSES]);
    expect(options('sections')).toEqual([...DEMO_REQUEST_SECTIONS]);
  });

  it('sends the fields under the API’s names', () => {
    const form = renderForm();
    (form.elements.namedItem('name') as HTMLInputElement).value = '  Mrs Funke Adeleke ';
    (form.elements.namedItem('school') as HTMLInputElement).value = 'Bright Future College';
    (form.elements.namedItem('phone') as HTMLInputElement).value = '0803 412 7781';
    (form.elements.namedItem('role') as HTMLSelectElement).value = 'Bursar / accountant';
    expect(demoRequestFromForm(form)).toEqual({
      name: 'Mrs Funke Adeleke',
      role: 'Bursar / accountant',
      schoolName: 'Bright Future College',
      phone: '0803 412 7781',
      email: undefined,
      students: 'Under 200',
      campuses: '1',
      state: 'Lagos',
      sections: 'Nursery & primary',
      message: undefined,
      foundingSchool: true,
      website: undefined,
    });
  });

  it('reports the founding-school box when it is unticked', () => {
    const form = renderForm();
    (form.elements.namedItem('founding') as HTMLInputElement).checked = false;
    expect(demoRequestFromForm(form).foundingSchool).toBe(false);
  });

  it('passes the hidden honeypot on, so the API can drop bot submissions', () => {
    const form = renderForm();
    (form.elements.namedItem('website') as HTMLInputElement).value = 'http://spam.example';
    expect(demoRequestFromForm(form).website).toBe('http://spam.example');
  });
});
