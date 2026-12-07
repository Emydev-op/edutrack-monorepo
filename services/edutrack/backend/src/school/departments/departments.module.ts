import { Module } from '@nestjs/common';
import { AcademicsModule } from '../academics/academics.module.js';
import { SchoolAuditService } from '../shared/school-audit.service.js';
import { DepartmentsController } from './departments.controller.js';
import { DepartmentsService } from './departments.service.js';

/** School Admin › Subjects › Departments: `/v1/academics/departments` (departments and HODs). */
@Module({
  imports: [AcademicsModule],
  controllers: [DepartmentsController],
  providers: [DepartmentsService, SchoolAuditService],
})
export class DepartmentsModule {}
