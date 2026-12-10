import axios, { isAxiosError, type AxiosInstance } from 'axios';
import { beforeAll, describe, expect, it } from 'vitest';

import type {
  AdmitPayload,
  AdmitResult,
  LoginResponse,
  SetupProgress,
  StudentDetail,
  StudentFieldsView,
} from '@/types';

import { installMockApi } from '..';

async function signIn(email: string): Promise<AxiosInstance> {
  const client = axios.create({ baseURL: '/api' });
  installMockApi(client);
  const { data } = await client.post<LoginResponse>('/v1/auth/login', {
    email,
    password: 'Edutrack2026!',
  });
  client.defaults.headers.common.Authorization = `Bearer ${data.accessToken}`;
  return client;
}
async function failure(request: Promise<unknown>) {
  try {
    await request;
  } catch (e) {
    if (isAxiosError(e))
      return {
        status: e.response?.status,
        message: String(e.response?.data?.message ?? ''),
        // The test adapter answers bare bodies: `fields` sits beside `message`.
        fields: (e.response?.data?.fields ?? {}) as Record<string, string>,
      };
  }
  throw new Error('Expected the request to fail');
}

const admit = (over: Partial<AdmitPayload> = {}): AdmitPayload => ({
  applicationId: null,
  surname: 'Bello',
  firstName: 'Zainab',
  otherNames: '',
  gender: 'Female',
  dateOfBirth: '2014-03-02',
  stateOfOrigin: 'Kwara',
  previousSchool: '',
  guardian: { mode: 'skip' },
  relationship: 'Mother',
  paysFees: true,
  invite: false,
  branch: 'Main Campus',
  level: 'JSS 1',
  arm: 'A',
  admissionType: 'New intake',
  admissionDate: '2026-12-08',
  subjects: { religious: 'IRS', electives: ['French'] },
  documents: { birth: 'birth.pdf', photo: null, report: null },
  billing: 'defer',
  siblingDiscount: false,
  ...over,
});

describe('Student fields', () => {
  let api: AxiosInstance;
  beforeAll(async () => {
    api = await signIn('adaeze.okonkwo@greenfield.edu.ng');
  });

  it('lists the school’s fields and the ready-made ones', async () => {
    const { data } = await api.get<StudentFieldsView>('/v1/settings/student-fields');
    expect(data.fields.map((f) => f.key)).toEqual([
      'religious_studies',
      'blood_group',
      'house_colour',
    ]);
    expect(data.fields[0]).toMatchObject({ builtIn: true, subjectChoice: 'religious' });
    expect(data.fields[1]).toMatchObject({
      sensitive: true,
      options: expect.arrayContaining(['O+']),
    });
    expect(data.catalog.find((c) => c.key === 'genotype')).toMatchObject({ chosen: false });
    expect(data.catalog.find((c) => c.key === 'blood_group')).toMatchObject({ chosen: true });
  });

  it('checks and saves the whole list, keeping own fields’ keys', async () => {
    const bad = await failure(
      api.put('/v1/settings/student-fields', {
        fields: [
          {
            label: 'Bus route',
            kind: 'CHOICE',
            options: ['North'],
            required: false,
            builtIn: false,
          },
        ],
      }),
    );
    expect(bad.status).toBe(422);
    expect(bad.fields['fields.0.options']).toMatch(/at least two choices/);
    expect(
      (
        await failure(
          api.put('/v1/settings/student-fields', {
            fields: [{ label: 'Gender', kind: 'TEXT', required: false, builtIn: false }],
          }),
        )
      ).fields['fields.0.label'],
    ).toMatch(/already in the admission form/);

    const { data } = await api.put<StudentFieldsView>('/v1/settings/student-fields', {
      fields: [
        {
          key: 'house_colour',
          label: 'House',
          kind: 'CHOICE',
          options: ['Red', 'Blue'],
          required: true,
          builtIn: false,
        },
        {
          key: 'blood_group',
          label: 'Blood group',
          kind: 'CHOICE',
          required: false,
          builtIn: true,
        },
        { label: 'Entry date', kind: 'DATE', required: false, builtIn: false },
      ],
    });
    expect(data.fields.map((f) => [f.key, f.label])).toEqual([
      ['house_colour', 'House'],
      ['blood_group', 'Blood group'],
      ['entry_date', 'Entry date'],
    ]);
    const setup = await api.get<SetupProgress>('/v1/setup');
    expect(setup.data.steps.find((s) => s.id === 'student-fields')).toMatchObject({
      done: true,
      required: false,
      group: 'People',
      to: { name: 'settings', query: { tab: 'students' } },
    });
  });

  it('shows and changes a student’s values', async () => {
    const { data: s } = await api.get<StudentDetail>('/v1/students/emmanuel');
    expect(s.extraFields.find((f) => f.key === 'house_colour')?.value).toBe('Blue');

    const bad = await failure(
      api.put('/v1/students/emmanuel/fields', { values: { entry_date: '31/02/2020' } }),
    );
    expect(bad.fields['values.entry_date']).toMatch(/must be a date/);
    expect(
      (await failure(api.put('/v1/students/emmanuel/fields', { values: { house_colour: '' } })))
        .fields['values.house_colour'],
    ).toMatch(/is required/);

    const { data } = await api.put<{ fields: StudentDetail['extraFields'] }>(
      '/v1/students/emmanuel/fields',
      { values: { entry_date: '05/09/2025', blood_group: '' } },
    );
    expect(data.fields.find((f) => f.key === 'entry_date')?.value).toBe('2025-09-05');
    expect(data.fields.find((f) => f.key === 'blood_group')?.value).toBe('');
  });

  it('checks the fields at admission', async () => {
    const missing = await failure(api.post('/v1/admissions', admit()));
    expect(missing.fields['extraFields.house_colour']).toMatch(/House is required/);

    const { data: r } = await api.post<AdmitResult>(
      '/v1/admissions',
      admit({ extraFields: { house_colour: 'red', entry_date: '2026-12-08', blood_group: null } }),
    );
    const { data: s } = await api.get<StudentDetail>(`/v1/students/${r.studentId}`);
    expect(Object.fromEntries(s.extraFields.map((f) => [f.key, f.value]))).toEqual({
      house_colour: 'Red',
      blood_group: '',
      entry_date: '2026-12-08',
    });
  });
});
