import { Body, Controller, Delete, Get, HttpCode, Param, Post, Put } from '@nestjs/common';
import {
  ApiConflictResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiTags,
  ApiUnprocessableEntityResponse,
} from '@nestjs/swagger';
import { Portals, RequirePermission } from '../../auth/decorators/auth.decorators.js';
import { ResponseMessage } from '../../common/http/api-response.js';
import { SchoolWide } from '../../common/plan/branch-scope.js';
import { RequiresModule } from '../../common/plan/plan-access.js';
import { DepartmentInputDto, DepartmentUpdateDto } from './dto/departments.dto.js';
import { DepartmentsService } from './departments.service.js';

type Saved = { name: string; moved: { name: string; from: string }[] };

/** "Science saved. Mathematics moved from Sciences." */
const savedMessage = (verb: string) => (v: Saved) =>
  `${v.name} ${verb}.` +
  (v.moved.length ? ` ${v.moved.map((m) => `${m.name} moved from ${m.from}`).join('; ')}.` : '');

const HOD_RULE =
  'The HOD must be an active staff member who teaches one of the department’s subjects this ' +
  'session or belongs to the department (HOD_NOT_IN_DEPARTMENT otherwise). A new HOD reviews ' +
  'result sheets and lesson notes submitted from then on; ones already submitted stay with the ' +
  'reviewer they went to.';

/**
 * School Admin › Subjects › Departments. Optional: a school with no departments (most primary
 * schools) sends every sheet straight to the academic office.
 */
@ApiTags('school · academics')
@Portals('SCHOOL_ADMIN')
@SchoolWide()
@Controller('academics/departments')
export class DepartmentsController {
  constructor(private readonly departments: DepartmentsService) {}

  @ResponseMessage('Departments loaded.')
  @RequiresModule('subjects')
  @Get()
  @RequirePermission('academics.view')
  @ApiOperation({
    summary: 'Departments with their subjects, HOD and who can be HOD',
    description:
      'Candidates are active staff teaching one of the department’s subjects in the active ' +
      'session plus its staff members. `unassignedSubjects` lists active subjects in no department.',
  })
  list() {
    return this.departments.list();
  }

  @ResponseMessage(savedMessage('added'))
  @RequiresModule('subjects')
  @Post()
  @RequirePermission('academics.configure')
  @ApiOperation({
    summary: 'Add a department',
    description:
      'Names are unique in the school, ignoring case (409 DEPARTMENT_EXISTS). A subject belongs ' +
      'to one department: listing one that is in another department moves it here (`moved` ' +
      `says which). ${HOD_RULE}`,
  })
  @ApiConflictResponse({ description: 'DEPARTMENT_EXISTS' })
  @ApiUnprocessableEntityResponse({
    description: 'VALIDATION (unknown subject code) · HOD_NOT_IN_DEPARTMENT',
  })
  create(@Body() dto: DepartmentInputDto) {
    return this.departments.create(dto);
  }

  @ResponseMessage(savedMessage('saved'))
  @RequiresModule('subjects')
  @Put(':id')
  @RequirePermission('academics.configure')
  @ApiOperation({
    summary: 'Edit a department (only the fields sent change)',
    description:
      '`subjectCodes` is the full list: subjects left out leave the department. ' + HOD_RULE,
  })
  @ApiNotFoundResponse({ description: 'DEPARTMENT_NOT_FOUND' })
  @ApiConflictResponse({ description: 'DEPARTMENT_EXISTS' })
  @ApiUnprocessableEntityResponse({ description: 'VALIDATION · HOD_NOT_IN_DEPARTMENT' })
  update(@Param('id') id: string, @Body() dto: DepartmentUpdateDto) {
    return this.departments.update(id, dto);
  }

  @ResponseMessage('Department removed.')
  @RequiresModule('subjects')
  @Delete(':id')
  @HttpCode(200)
  @RequirePermission('academics.configure')
  @ApiOperation({
    summary: 'Remove a department',
    description:
      'Refused (409 DEPARTMENT_HAS_STAFF) while staff still belong to it: move them in Staff ' +
      'first. Otherwise its subjects are left with no department (their sheets go straight to ' +
      'the academic office) and it is deleted. Sheets already with its HOD stay with them.',
  })
  @ApiNotFoundResponse({ description: 'DEPARTMENT_NOT_FOUND' })
  @ApiConflictResponse({ description: 'DEPARTMENT_HAS_STAFF' })
  remove(@Param('id') id: string) {
    return this.departments.remove(id);
  }
}
