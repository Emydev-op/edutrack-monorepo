import { HONEYPOT_ID } from '../src/public/demo-requests/demo-requests.service.js';
import { createTestApp, nextIp, type TestApp } from './support/test-app.js';

const FORM = {
  name: 'Adaeze Okonkwo',
  role: 'Proprietor / owner',
  schoolName: 'Bright Future Schools',
  phone: '0803 412 7781',
  email: 'adaeze@brightfuture.edu.ng',
  students: '500 – 1,000',
  campuses: 'A group of schools',
  state: 'Enugu',
  sections: 'Primary & secondary',
  message: 'Three campuses, one bursar.',
  foundingSchool: true,
  website: '',
};

// Requires the local stack: `npm run infra:up` from the repo root.
describe('Public demo requests (e2e)', () => {
  let t: TestApp;

  beforeAll(async () => {
    t = await createTestApp();
    await t.reseed();
  });

  afterAll(async () => {
    await t.close();
  });

  const post = (body: Record<string, unknown>, ip = nextIp(), path = '/api/public/demo-requests') =>
    t.http().post(path).set('X-Forwarded-For', ip).set('User-Agent', 'e2e-browser').send(body);

  it('stores the request and emails support, without signing in', async () => {
    const res = await post(FORM);
    expect(res.status).toBe(201);
    expect(res.body).toEqual({
      success: true,
      message: 'Thanks! We’ll be in touch shortly to book your demo.',
      data: { id: expect.any(String) },
    });
    const stored = await t.prisma.demoRequest.findUniqueOrThrow({
      where: { id: res.body.data.id },
    });
    expect(stored).toMatchObject({
      phone: '+2348034127781',
      students: '500 – 1,000',
      foundingSchool: true,
      status: 'NEW',
      userAgent: 'e2e-browser',
    });
    const email = t.notifications.find('support@edutrack.com', 'demo-request');
    expect(email?.data).toMatchObject({ id: stored.id, schoolName: 'Bright Future Schools' });
  });

  it('answers a honeypot hit the same way, storing and sending nothing', async () => {
    const before = await t.prisma.demoRequest.count();
    t.notifications.clear();
    const res = await post({ ...FORM, phone: '0905 555 0193', website: 'http://spam.test' });
    expect(res.status).toBe(201);
    expect(res.body.data).toEqual({ id: HONEYPOT_ID });
    expect(await t.prisma.demoRequest.count()).toBe(before);
    expect(t.notifications.sent).toEqual([]);
  });

  it('answers 422 with fields for a bad role or phone', async () => {
    const res = await post({ ...FORM, role: 'Parent', phone: '12345' });
    expect(res.status).toBe(422);
    expect(res.body).toMatchObject({
      success: false,
      message: 'Some details need your attention.',
      error: {
        code: 'VALIDATION',
        fields: {
          role: 'Choose your role.',
          phone: 'Enter a Nigerian phone number, e.g. 0803 555 0193.',
        },
      },
    });
  });

  it('limits each phone number to 3 a day, whatever the IP', async () => {
    const body = { ...FORM, phone: '+234 701 000 0001' };
    for (let i = 0; i < 3; i++) expect((await post(body)).status).toBe(201);
    const res = await post(body);
    expect(res.status).toBe(429);
    expect(res.headers['retry-after']).toBeDefined();
    expect(res.body).toMatchObject({ success: false, error: { code: 'RATE_LIMITED' } });
  });

  it('limits each IP to 5 an hour', async () => {
    const ip = nextIp();
    for (let i = 0; i < 5; i++)
      expect((await post({ ...FORM, phone: `0802 000 000${i}` }, ip)).status).toBe(201);
    expect((await post({ ...FORM, phone: '0802 000 0009' }, ip)).status).toBe(429);
  });

  it('also answers on /api/v1/public/demo-requests', async () => {
    const res = await post(
      { ...FORM, phone: '0813 000 0000' },
      nextIp(),
      '/api/v1/public/demo-requests',
    );
    expect(res.status).toBe(201);
  });

  it('lets the marketing site call it cross-origin, without credentials', async () => {
    const preflight = await t
      .http()
      .options('/api/public/demo-requests')
      .set('Origin', 'https://www.edutrack.ng')
      .set('Access-Control-Request-Method', 'POST')
      .set('Access-Control-Request-Headers', 'content-type');
    expect(preflight.status).toBe(204);
    expect(preflight.headers['access-control-allow-origin']).toBe('https://www.edutrack.ng');
    expect(preflight.headers['access-control-allow-credentials']).toBeUndefined();

    const elsewhere = await t
      .http()
      .get('/api/v1/auth/me')
      .set('Origin', 'https://www.edutrack.ng');
    expect(elsewhere.headers['access-control-allow-origin']).toBeUndefined();
  });
});
