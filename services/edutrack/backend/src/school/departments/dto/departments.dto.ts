import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { trim } from '../../../platform/shared/params.js';

const upper = ({ value }: { value: unknown }) =>
  Array.isArray(value)
    ? value.map((v) => (typeof v === 'string' ? v.trim().toUpperCase() : v))
    : value;

/** What add and edit share: the department's subjects and its HOD. */
class DepartmentFieldsDto {
  @ApiPropertyOptional({
    type: [String],
    example: ['MTH', 'PHY', 'CHE', 'BIO'],
    description:
      'Subject codes in the department (the full list: subjects left out leave it). A subject ' +
      'belongs to one department, so one already in another department moves here.',
  })
  @IsOptional()
  @Transform(upper)
  @MaxLength(5, { each: true })
  @IsString({ each: true, message: 'Choose subjects by code.' })
  @ArrayMaxSize(200)
  @IsArray({ message: 'Choose subjects by code.' })
  subjectCodes?: string[];

  @ApiPropertyOptional({
    type: String,
    nullable: true,
    description:
      'Staff id of the head of department: an active staff member who teaches one of its ' +
      'subjects this session or belongs to the department. Null leaves the post vacant.',
  })
  @IsOptional()
  @IsString({ message: 'Choose the HOD from the department’s teachers.' })
  hodStaffId?: string | null;
}

/** Edit a department: every field optional; what's sent replaces what's there. */
export class DepartmentUpdateDto extends DepartmentFieldsDto {
  @ApiPropertyOptional({ example: 'Science', description: 'Unique in the school (any case).' })
  @IsOptional()
  @Transform(trim)
  @MaxLength(80, { message: 'Keep the department name under 80 characters.' })
  @IsString({ message: 'Name the department.' })
  @IsNotEmpty({ message: 'Name the department.' })
  name?: string;
}

/** Add a department. */
export class DepartmentInputDto extends DepartmentFieldsDto {
  @ApiProperty({ example: 'Science', description: 'Unique in the school (any case).' })
  @Transform(trim)
  @MaxLength(80, { message: 'Keep the department name under 80 characters.' })
  @IsString({ message: 'Name the department.' })
  @IsNotEmpty({ message: 'Name the department.' })
  name!: string;
}
