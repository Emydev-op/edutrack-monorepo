import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { JobsOptions, Queue } from 'bullmq';
import { NodeEnv, type Env } from '../config/env.validation.js';
import type { TemplateDataMap, TemplateName } from './templates/templates.js';

export const NOTIFICATIONS_QUEUE = 'notifications';

export type NotificationJob =
  | { channel: 'email'; to: string; template: TemplateName; data: TemplateDataMap[TemplateName] }
  | {
      channel: 'sms';
      to: string;
      template: TemplateName;
      data: TemplateDataMap[TemplateName];
      /** A school's approved sender ID; EduTrack's (SMS_SENDER_ID) when absent. */
      senderId?: string;
    };

export interface SmsOptions {
  /** What the SMS shows as its sender (a school's approved sender ID). */
  senderId?: string;
}

/**
 * Jobs carry links with secrets (reset, invitation), so completed jobs are removed at once and
 * failed ones after a day; the tokens themselves expire well before that matters.
 */
const JOB_OPTIONS: JobsOptions = {
  attempts: 6,
  backoff: { type: 'exponential', delay: 10_000 },
  removeOnComplete: true,
  removeOnFail: { age: 24 * 3600 },
};

/**
 * Queues transactional email and SMS. Request handlers never send synchronously: they enqueue and
 * return; `NotificationsProcessor` delivers with retries and backoff.
 */
@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);
  /**
   * Whether SMS really goes out. In production the only driver so far (`log`) sends nothing, so
   * SMS is skipped (never logged with its links) and screens offer email instead, until an SMS
   * provider is connected.
   */
  readonly smsAvailable: boolean;

  constructor(
    @InjectQueue(NOTIFICATIONS_QUEUE) private readonly queue: Queue<NotificationJob>,
    config: ConfigService<Env, true>,
  ) {
    this.smsAvailable =
      config.get('NODE_ENV', { infer: true }) !== NodeEnv.Production ||
      config.get('SMS_DRIVER', { infer: true }) !== 'log';
  }

  async email<T extends TemplateName>(to: string, template: T, data: TemplateDataMap[T]) {
    await this.queue.add(
      `email:${template}`,
      { channel: 'email', to, template, data },
      JOB_OPTIONS,
    );
  }

  async sms<T extends TemplateName>(
    to: string,
    template: T,
    data: TemplateDataMap[T],
    options: SmsOptions = {},
  ) {
    if (!this.smsAvailable) {
      this.logger.warn({ msg: 'SMS skipped: no SMS provider connected', template });
      return;
    }
    await this.queue.add(
      `sms:${template}`,
      {
        channel: 'sms',
        to,
        template,
        data,
        ...(options.senderId && { senderId: options.senderId }),
      },
      JOB_OPTIONS,
    );
  }
}
