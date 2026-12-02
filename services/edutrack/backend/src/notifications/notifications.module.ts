import { BullModule } from '@nestjs/bullmq';
import { Global, Inject, Logger, Module, type OnApplicationShutdown } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Transporter } from 'nodemailer';
import { NodeEnv, type Env } from '../config/env.validation.js';
import { createMailTransport, MAIL_TRANSPORT } from './mail.transport.js';
import { NotificationsProcessor } from './notifications.processor.js';
import { NOTIFICATIONS_QUEUE, NotificationsService } from './notifications.service.js';
import { LogSmsDriver, SMS_DRIVER } from './sms/sms-driver.js';

@Global()
@Module({
  imports: [BullModule.registerQueue({ name: NOTIFICATIONS_QUEUE })],
  providers: [
    NotificationsService,
    NotificationsProcessor,
    {
      provide: MAIL_TRANSPORT,
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => createMailTransport(config),
    },
    {
      provide: SMS_DRIVER,
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => {
        const env = config.get('NODE_ENV', { infer: true });
        if (env === NodeEnv.Production)
          new Logger('SMS').warn(
            'No SMS provider connected (SMS_DRIVER=log): SMS are skipped; resets go by email',
          );
        return new LogSmsDriver(env === NodeEnv.Development);
      },
    },
  ],
  exports: [NotificationsService],
})
export class NotificationsModule implements OnApplicationShutdown {
  constructor(@Inject(MAIL_TRANSPORT) private readonly mail: Transporter) {}

  onApplicationShutdown() {
    this.mail.close();
  }
}
