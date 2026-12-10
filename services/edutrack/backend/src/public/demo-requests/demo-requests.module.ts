import { Module } from '@nestjs/common';
import { AuthModule } from '../../auth/auth.module.js';
import { DemoRequestsController } from './demo-requests.controller.js';
import { DemoRequestsService } from './demo-requests.service.js';

/** The marketing website's "Book a demo" form (`POST /api/public/demo-requests`). */
@Module({
  imports: [AuthModule],
  controllers: [DemoRequestsController],
  providers: [DemoRequestsService],
})
export class DemoRequestsModule {}
