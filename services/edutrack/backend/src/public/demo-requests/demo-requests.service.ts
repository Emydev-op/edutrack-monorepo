import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { DemoRequestCreated } from '@edutrack/shared';
import type { ClientInfo } from '../../auth/auth-context.js';
import { Clock } from '../../common/clock/clock.js';
import type { Env } from '../../config/env.validation.js';
import { NotificationsService } from '../../notifications/notifications.service.js';
import { displayPhone, formatLong } from '../../platform/shared/format.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { CreateDemoRequestDto } from './demo-request.dto.js';

/**
 * What a honeypot hit is answered with: the usual 201 shape, so a bot can't tell it was caught.
 * Nothing is stored under this id.
 */
export const HONEYPOT_ID = '0193b0a4-0000-7000-8000-000000000000';

/** Browsers send long user agents; the lead only needs enough to recognise the device. */
const USER_AGENT_MAX = 500;

/**
 * "Book a demo" requests from the marketing website: stored as leads for the back office and
 * emailed to EduTrack support (SUPPORT_EMAIL). The person who asked gets no email.
 */
@Injectable()
export class DemoRequestsService {
  private readonly logger = new Logger(DemoRequestsService.name);
  private readonly supportEmail: string;

  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
    private readonly clock: Clock,
    config: ConfigService<Env, true>,
  ) {
    this.supportEmail = config.get('SUPPORT_EMAIL', { infer: true });
  }

  async create(dto: CreateDemoRequestDto, client: ClientInfo): Promise<DemoRequestCreated> {
    if (dto.website?.trim()) {
      this.logger.warn({ msg: 'Demo request honeypot filled; ignored', ip: client.ip });
      return { id: HONEYPOT_ID };
    }

    const request = await this.prisma.demoRequest.create({
      data: {
        name: dto.name,
        role: dto.role,
        schoolName: dto.schoolName,
        phone: dto.phone,
        email: dto.email ?? null,
        students: dto.students ?? null,
        campuses: dto.campuses ?? null,
        state: dto.state ?? null,
        sections: dto.sections ?? null,
        message: dto.message ?? null,
        foundingSchool: dto.foundingSchool ?? false,
        ip: client.ip ?? null,
        userAgent: client.userAgent?.slice(0, USER_AGENT_MAX) ?? null,
        createdAt: this.clock.now(),
      },
    });

    // The lead is stored; a queue hiccup must not make the person submit it twice.
    try {
      await this.notifications.email(this.supportEmail, 'demo-request', {
        id: request.id,
        name: request.name,
        role: request.role,
        schoolName: request.schoolName,
        phone: displayPhone(request.phone),
        email: request.email,
        students: request.students,
        campuses: request.campuses,
        state: request.state,
        sections: request.sections,
        message: request.message,
        foundingSchool: request.foundingSchool,
        submittedAt: formatLong(request.createdAt),
        ip: request.ip,
        userAgent: request.userAgent,
      });
    } catch (error) {
      this.logger.error({
        msg: 'Demo request stored but its email could not be queued',
        demoRequestId: request.id,
        error: error instanceof Error ? error.message : String(error),
      });
    }

    return { id: request.id };
  }
}
