import { validateEnv } from './env.validation.js';

const base = {
  DATABASE_URL: 'postgresql://u:p@localhost:5432/db',
  REDIS_URL: 'redis://localhost:6379',
  S3_REGION: 'us-east-1',
  S3_BUCKET: 'edutrack',
  S3_ACCESS_KEY_ID: 'key',
  S3_SECRET_ACCESS_KEY: 'secret',
};

describe('portal link templates', () => {
  it('accepts the school’s address with the portal’s path', () => {
    expect(() =>
      validateEnv({
        ...base,
        TEACHER_PORTAL_URL_TEMPLATE: 'http://{slug}.localhost:5172/teacher',
        PARENT_PORTAL_URL_TEMPLATE: 'https://{slug}.ashlar.ng/parent/',
      }),
    ).not.toThrow();
  });

  it.each([
    ['TEACHER_PORTAL_URL_TEMPLATE', 'http://localhost:5172'],
    ['TEACHER_PORTAL_URL_TEMPLATE', 'http://{slug}.localhost:5172'],
    ['TEACHER_PORTAL_URL_TEMPLATE', 'http://localhost:5172/teacher?school={slug}'],
    ['PARENT_PORTAL_URL_TEMPLATE', 'http://{slug}.localhost/teacher'],
    ['STUDENT_PORTAL_URL_TEMPLATE', 'http://localhost/{slug}/student'],
  ])('refuses %s=%s, which would send links without the school or portal', (key, value) => {
    expect(() => validateEnv({ ...base, [key]: value })).toThrow(key);
  });
});

describe('production settings', () => {
  const production = {
    ...base,
    NODE_ENV: 'production',
    JWT_SECRET: 'x'.repeat(48),
    APP_BASE_DOMAIN: 'ashlar.ng',
    TRUST_PROXY: '2',
    PLATFORM_PORTAL_URL: 'https://console.ashlar.ng',
    SCHOOL_ADMIN_PORTAL_URL: 'https://admin.ashlar.ng',
    TEACHER_PORTAL_URL_TEMPLATE: 'https://{slug}.ashlar.ng/teacher',
    PARENT_PORTAL_URL_TEMPLATE: 'https://{slug}.ashlar.ng/parent',
    STUDENT_PORTAL_URL_TEMPLATE: 'https://{slug}.ashlar.ng/student',
    SMTP_HOST: 'smtp.example.com',
  };

  it('boots with real values', () => {
    expect(() => validateEnv(production)).not.toThrow();
  });

  it.each([
    ['TRUST_PROXY', 'loopback'],
    ['SMTP_HOST', 'localhost'],
    ['APP_BASE_DOMAIN', 'localhost'],
  ])('refuses the development default %s=%s', (key, value) => {
    expect(() => validateEnv({ ...production, [key]: value })).toThrow(key);
  });
});
