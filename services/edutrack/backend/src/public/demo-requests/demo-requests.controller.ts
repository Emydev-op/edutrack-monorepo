import { Body, Controller, Post, VERSION_NEUTRAL } from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiOperation,
  ApiTags,
  ApiTooManyRequestsResponse,
  ApiUnprocessableEntityResponse,
} from '@nestjs/swagger';
import type { DemoRequestCreated } from '@edutrack/shared';
import type { ClientInfo } from '../../auth/auth-context.js';
import { Public } from '../../auth/decorators/auth.decorators.js';
import { Client } from '../../common/decorators/request.decorators.js';
import { ResponseMessage } from '../../common/http/api-response.js';
import {
  RateLimitService,
  type RateLimitRule,
} from '../../common/rate-limit/rate-limit.service.js';
import { CreateDemoRequestDto, DemoRequestCreatedDto } from './demo-request.dto.js';
import { DemoRequestsService } from './demo-requests.service.js';

const rule = (name: string, limit: number, windowSeconds: number): RateLimitRule => ({
  name,
  limit,
  windowSeconds,
});
/** Per IP, and per phone number (whatever the IP). */
export const DEMO_REQUEST_RATE_LIMITS = {
  ip: rule('demo-request:ip', 5, 3600),
  phone: rule('demo-request:phone', 3, 24 * 3600),
} as const;

@ApiTags('public · demo requests')
// The marketing website posts to `/api/public/demo-requests`; `/api/v1/…` works too.
@Controller({ path: 'public/demo-requests', version: [VERSION_NEUTRAL, '1'] })
export class DemoRequestsController {
  constructor(
    private readonly demoRequests: DemoRequestsService,
    private readonly rateLimit: RateLimitService,
  ) {}

  @Public()
  @ResponseMessage('Thanks! We’ll be in touch shortly to book your demo.')
  @Post()
  @ApiOperation({
    summary: 'Book a demo (the marketing website’s form)',
    description:
      'No sign-in. Called from edutrack.ng (allowed by `MARKETING_SITE_ORIGINS`, without ' +
      'credentials). Stores the request as a lead (status NEW) and emails every field to ' +
      'EduTrack support (`SUPPORT_EMAIL`); the person who asked gets no email. The choices ' +
      '(role, students, campuses, sections) must be the form’s exact labels, ranges with an en ' +
      'dash (`200 – 500`). `phone` is a Nigerian mobile number in any common format. `website` ' +
      'is a honeypot: when filled, the answer is the same 201 but nothing is stored or sent. ' +
      'Limited to 5 requests an hour per IP and 3 a day per phone number.',
  })
  @ApiCreatedResponse({ type: DemoRequestCreatedDto })
  @ApiUnprocessableEntityResponse({ description: 'VALIDATION (with `fields`)' })
  @ApiTooManyRequestsResponse({ description: 'RATE_LIMITED (with Retry-After)' })
  async create(
    @Body() dto: CreateDemoRequestDto,
    @Client() client: ClientInfo,
  ): Promise<DemoRequestCreated> {
    await this.rateLimit.consume([
      { rule: DEMO_REQUEST_RATE_LIMITS.ip, subject: client.ip ?? 'unknown' },
      { rule: DEMO_REQUEST_RATE_LIMITS.phone, subject: dto.phone },
    ]);
    return this.demoRequests.create(dto, client);
  }
}
