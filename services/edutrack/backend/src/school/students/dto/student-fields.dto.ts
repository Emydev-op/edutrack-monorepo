import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';

const KINDS = ['TEXT', 'NUMBER', 'DATE', 'CHOICE'] as const;

/** One field in `PUT /v1/settings/student-fields`. */
export class StudentFieldInputDto {
  @ApiPropertyOptional({
    example: 'blood_group',
    description:
      'A ready-made field’s key (from `catalog`), or the key of one of the school’s own fields ' +
      'to keep it (its values stay with it). Empty for a new field: the key is made from the label.',
  })
  @IsOptional()
  @IsString()
  @MaxLength(40)
  key?: string;

  @ApiProperty({ example: 'House colour' })
  @IsString()
  @MaxLength(60)
  label!: string;

  @ApiProperty({ enum: KINDS, description: 'Ignored for ready-made fields' })
  @IsIn(KINDS, { message: 'Choose text, number, date or a list of choices.' })
  kind!: (typeof KINDS)[number];

  @ApiPropertyOptional({ example: ['Red', 'Blue', 'Green', 'Yellow'], type: [String] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(50)
  @IsString({ each: true })
  options?: string[];

  @ApiProperty({ description: 'Asked for at admission and in every import row' })
  @IsBoolean()
  required!: boolean;

  @ApiProperty({ description: 'One of EduTrack’s ready-made fields (`key` names it)' })
  @IsBoolean()
  builtIn!: boolean;
}

/** `PUT /v1/settings/student-fields`: the whole list, in order. */
export class SaveStudentFieldsDto {
  @ApiProperty({ type: [StudentFieldInputDto] })
  @IsArray()
  @ArrayMaxSize(20, { message: 'A school can capture up to 20 extra fields.' })
  @ValidateNested({ each: true })
  @Type(() => StudentFieldInputDto)
  fields!: StudentFieldInputDto[];
}

/** `PUT /v1/students/:id/fields`: values by key; empty clears one. */
export class StudentFieldValuesDto {
  @ApiProperty({ example: { blood_group: 'O+', house_colour: 'Blue' } })
  @IsObject()
  values!: Record<string, string | null>;
}
