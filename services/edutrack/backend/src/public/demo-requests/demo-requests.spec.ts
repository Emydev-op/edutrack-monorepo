import { HttpStatus } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { corsFor } from '../../app.setup.js';
import type { Env } from '../../config/env.validation.js';
import { FixedClock } from '../../common/clock/clock.js';
import { AppException } from '../../common/errors/app.exception.js';
import { flattenValidationErrors } from '../../common/pipes/validation.pipe.js';
import type { RateLimitService } from '../../common/rate-limit/rate-limit.service.js';
import type { NotificationsService } from '../../notifications/notifications.service.js';
import { renderEmail } from '../../notifications/templates/templates.js';
import type { PrismaService } from '../../prisma/prisma.service.js';
import { CreateDemoRequestDto } from './demo-request.dto.js';
import { DEMO_REQUEST_RATE_LIMITS, DemoRequestsController } from './demo-requests.controller.js';
import { DemoRequestsService, HONEYPOT_ID } from './demo-requests.service.js';

const VALID = {
  name: '  Adaeze Okonkwo ',
  role: 'Principal / head teacher',
  schoolName: 'Greenfield Academy',
  phone: '0803 412-7781',
  email: 'Adaeze@Greenfield.edu.ng',
  students: '200 – 500',
  campuses: '3 – 5',
  state: 'Lagos',
  sections: 'Nursery, primary & secondary',
  message: 'We want results off spreadsheets.',
  foundingSchool: true,
};

/** Runs the body through the same transform + validation as the global pipe. */
function validate(body: Record<string, unknown>) {
  const dto = plainToInstance(CreateDemoRequestDto, body);
  const errors = validateSync(dto, {
    whitelist: true,
    forbidNonWhitelisted: true,
    stopAtFirstError: true,
  });
  return { dto, fields: flattenValidationErrors(errors) };
}

describe('CreateDemoRequestDto', () => {
  it('accepts the form, trimming and normalising the phone to E.164', () => {
    const { dto, fields } = validate(VALID);
    expect(fields).toEqual({});
    expect(dto.name).toBe('Adaeze Okonkwo');
    expect(dto.phone).toBe('+2348034127781');
    expect(dto.email).toBe('adaeze@greenfield.edu.ng');
  });

  it('accepts +234 numbers with spaces, and only the required fields', () => {
    const { dto, fields } = validate({
      name: 'Ada',
      role: 'Other',
      schoolName: 'GA',
      phone: '+234 905 555 0193',
      email: '',
      students: '',
    });
    expect(fields).toEqual({});
    expect(dto.phone).toBe('+2349055550193');
    expect(dto.email).toBeUndefined();
    expect(dto.students).toBeUndefined();
    expect(dto.foundingSchool).toBe(false);
  });

  it('rejects an unknown role, a bad phone and options without the en dash', () => {
    expect(validate({ ...VALID, role: 'Parent' }).fields).toEqual({ role: 'Choose your role.' });
    for (const phone of ['12345', '0803 412 778', '+44 20 7946 0958', 'call me'])
      expect(validate({ ...VALID, phone }).fields).toEqual({
        phone: 'Enter a Nigerian phone number, e.g. 0803 555 0193.',
      });
    expect(validate({ ...VALID, students: '200 - 500' }).fields).toHaveProperty('students');
    expect(validate({ ...VALID, campuses: '3-5' }).fields).toHaveProperty('campuses');
    expect(validate({ ...VALID, sections: 'Primary only' }).fields).toHaveProperty('sections');
  });

  it('checks lengths, the email and unknown fields', () => {
    expect(validate({ ...VALID, name: ' A ' }).fields).toEqual({ name: 'Enter your name.' });
    expect(validate({ ...VALID, schoolName: 'x'.repeat(161) }).fields).toHaveProperty('schoolName');
    expect(validate({ ...VALID, state: 'x'.repeat(61) }).fields).toHaveProperty('state');
    expect(validate({ ...VALID, message: 'x'.repeat(2001) }).fields).toHaveProperty('message');
    expect(validate({ ...VALID, email: 'not-an-email' }).fields).toEqual({
      email: 'Enter a valid email address.',
    });
    expect(validate({ ...VALID, plan: 'Growth' }).fields).toHaveProperty('plan');
    const { phone: _phone, ...withoutPhone } = VALID;
    expect(validate(withoutPhone).fields).toEqual({ phone: 'Enter your phone number.' });
  });
});

describe('DemoRequestsService', () => {
  const clock = new FixedClock(new Date('2026-12-08T08:30:00Z'));
  const config = {
    get: (key: string) => ({ SUPPORT_EMAIL: 'support@edutrack.com' })[key],
  } as unknown as ConfigService<Env, true>;
  const client = { ip: '102.89.1.2', userAgent: 'Mozilla/5.0 (iPhone) Safari/604.1' };

  let create: ReturnType<typeof vi.fn>;
  let email: ReturnType<typeof vi.fn>;
  let service: DemoRequestsService;

  beforeEach(() => {
    create = vi.fn(({ data }: { data: Record<string, unknown> }) =>
      Promise.resolve({ id: 'req-1', status: 'NEW', ...data }),
    );
    email = vi.fn(() => Promise.resolve());
    service = new DemoRequestsService(
      { demoRequest: { create } } as unknown as PrismaService,
      { email } as unknown as NotificationsService,
      clock,
      config,
    );
  });

  it('stores the request and queues an email with every field to support', async () => {
    const { dto } = validate(VALID);
    await expect(service.create(dto, client)).resolves.toEqual({ id: 'req-1' });

    expect(create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        name: 'Adaeze Okonkwo',
        phone: '+2348034127781',
        students: '200 – 500',
        foundingSchool: true,
        ip: '102.89.1.2',
        userAgent: client.userAgent,
      }) as unknown,
    });
    expect(email).toHaveBeenCalledTimes(1);
    const [to, template, data] = email.mock.calls[0] as [string, 'demo-request', never];
    expect(to).toBe('support@edutrack.com');
    expect(template).toBe('demo-request');

    const rendered = renderEmail(template, data);
    expect(rendered.subject).toBe('Demo request: Greenfield Academy (Adaeze Okonkwo)');
    for (const text of [
      'Principal / head teacher',
      '0803 412 7781',
      'adaeze@greenfield.edu.ng',
      '200 – 500',
      '3 – 5',
      'Lagos',
      'Nursery, primary & secondary',
      'We want results off spreadsheets.',
      'Founding school offer: Interested',
      'Tuesday 8 December 2026, 09:30 WAT',
      '102.89.1.2',
    ])
      expect(rendered.text).toContain(text);
    expect(rendered.html).toContain('Nursery, primary &amp; secondary');
  });

  it('stores nothing and sends nothing for a filled honeypot, answering the same shape', async () => {
    const { dto } = validate({ ...VALID, website: 'https://spam.example' });
    await expect(service.create(dto, client)).resolves.toEqual({ id: HONEYPOT_ID });
    expect(create).not.toHaveBeenCalled();
    expect(email).not.toHaveBeenCalled();
  });

  it('keeps the stored request when the email cannot be queued', async () => {
    email.mockRejectedValueOnce(new Error('Redis down'));
    const { dto } = validate(VALID);
    await expect(service.create(dto, client)).resolves.toEqual({ id: 'req-1' });
    expect(create).toHaveBeenCalledTimes(1);
  });
});

describe('DemoRequestsController', () => {
  it('rate-limits per IP and per phone before storing', async () => {
    const consume = vi.fn(() => Promise.resolve());
    const create = vi.fn(() => Promise.resolve({ id: 'req-1' }));
    const controller = new DemoRequestsController(
      { create } as unknown as DemoRequestsService,
      { consume } as unknown as RateLimitService,
    );
    const { dto } = validate(VALID);
    await expect(controller.create(dto, { ip: '102.89.1.2' })).resolves.toEqual({ id: 'req-1' });
    expect(consume).toHaveBeenCalledWith([
      { rule: DEMO_REQUEST_RATE_LIMITS.ip, subject: '102.89.1.2' },
      { rule: DEMO_REQUEST_RATE_LIMITS.phone, subject: '+2348034127781' },
    ]);
    expect(DEMO_REQUEST_RATE_LIMITS.ip).toMatchObject({ limit: 5, windowSeconds: 3600 });
    expect(DEMO_REQUEST_RATE_LIMITS.phone).toMatchObject({ limit: 3, windowSeconds: 86_400 });
  });

  it('stores nothing once over the limit', async () => {
    const limited = new AppException(HttpStatus.TOO_MANY_REQUESTS, 'Too many', 'RATE_LIMITED');
    const create = vi.fn();
    const controller = new DemoRequestsController(
      { create } as unknown as DemoRequestsService,
      { consume: vi.fn(() => Promise.reject(limited)) } as unknown as RateLimitService,
    );
    await expect(controller.create(validate(VALID).dto, {})).rejects.toBe(limited);
    expect(create).not.toHaveBeenCalled();
  });
});

describe('corsFor', () => {
  const cors = corsFor(
    ['http://localhost:5171'],
    ['https://edutrack.ng', 'https://www.edutrack.ng'],
  );
  const answer = (origin: string | undefined, url: string) => {
    let result: unknown;
    cors({ headers: { origin }, url, originalUrl: url } as never, (_e, options) => {
      result = options;
    });
    return result;
  };

  it('lets the marketing site call public routes without credentials', () => {
    expect(answer('https://www.edutrack.ng', '/api/public/demo-requests')).toMatchObject({
      origin: 'https://www.edutrack.ng',
      credentials: false,
    });
    expect(answer('https://edutrack.ng', '/api/v1/public/demo-requests')).toMatchObject({
      origin: 'https://edutrack.ng',
      credentials: false,
    });
  });

  it('keeps every other route to the portals, with credentials', () => {
    expect(answer('https://edutrack.ng', '/api/v1/auth/me')).toEqual({
      origin: ['http://localhost:5171'],
      credentials: true,
    });
    expect(answer('http://localhost:5171', '/api/public/demo-requests')).toEqual({
      origin: ['http://localhost:5171'],
      credentials: true,
    });
  });
});
