import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import {
  DEMO_REQUEST_CAMPUSES,
  DEMO_REQUEST_ROLES,
  DEMO_REQUEST_SECTIONS,
  DEMO_REQUEST_STUDENTS,
  type DemoRequestCampuses,
  type DemoRequestCreated,
  type DemoRequestInput,
  type DemoRequestRole,
  type DemoRequestSections,
  type DemoRequestStudents,
} from '@edutrack/shared';
import { normalizePhone } from '../../auth/identifiers.js';

type Value = { value: unknown };
const trim = ({ value }: Value) => (typeof value === 'string' ? value.trim() : value);
/** Trims, and treats an empty string as left out (optional form fields arrive as ''). */
const optional = ({ value }: Value) => {
  const trimmed = trim({ value });
  return trimmed === '' || trimmed === null ? undefined : trimmed;
};
const optionalEmail = ({ value }: Value) => {
  const trimmed = optional({ value });
  return typeof trimmed === 'string' ? trimmed.toLowerCase() : trimmed;
};
/** `0803 412-7781`, `+234 803 412 7781` → `+2348034127781`; anything else stays as typed. */
const phone = ({ value }: Value) =>
  typeof value === 'string' ? (normalizePhone(value) ?? value.trim()) : value;

const NIGERIAN_MOBILE = /^\+234[789][01]\d{8}$/;
const PHONE_MESSAGE = 'Enter a Nigerian phone number, e.g. 0803 555 0193.';

/** `POST /api/public/demo-requests`: the marketing website's "Book a demo" form. */
export class CreateDemoRequestDto implements DemoRequestInput {
  @ApiProperty({ example: 'Adaeze Okonkwo', minLength: 2, maxLength: 120 })
  @Transform(trim)
  @MaxLength(120, { message: 'Keep your name under 120 characters.' })
  @MinLength(2, { message: 'Enter your name.' })
  @IsString({ message: 'Enter your name.' })
  @IsNotEmpty({ message: 'Enter your name.' })
  name!: string;

  @ApiProperty({ enum: DEMO_REQUEST_ROLES, example: 'Principal / head teacher' })
  @IsIn(DEMO_REQUEST_ROLES, { message: 'Choose your role.' })
  @IsNotEmpty({ message: 'Choose your role.' })
  role!: DemoRequestRole;

  @ApiProperty({ example: 'Greenfield Academy', minLength: 2, maxLength: 160 })
  @Transform(trim)
  @MaxLength(160, { message: 'Keep the school’s name under 160 characters.' })
  @MinLength(2, { message: 'Enter your school’s name.' })
  @IsString({ message: 'Enter your school’s name.' })
  @IsNotEmpty({ message: 'Enter your school’s name.' })
  schoolName!: string;

  @ApiProperty({
    example: '0803 412 7781',
    description:
      'A Nigerian mobile number: `0803 412 7781`, `+234 803 412 7781`, `234-803-412-7781`. ' +
      'Stored as `+2348034127781`.',
  })
  @Transform(phone)
  @Matches(NIGERIAN_MOBILE, { message: PHONE_MESSAGE })
  @IsString({ message: PHONE_MESSAGE })
  @IsNotEmpty({ message: 'Enter your phone number.' })
  phone!: string;

  @ApiPropertyOptional({ example: 'adaeze@greenfield.edu.ng' })
  @IsOptional()
  @Transform(optionalEmail)
  @MaxLength(254, { message: 'Enter a valid email address.' })
  @IsEmail({}, { message: 'Enter a valid email address.' })
  email?: string;

  @ApiPropertyOptional({ enum: DEMO_REQUEST_STUDENTS, example: '200 – 500' })
  @IsOptional()
  @Transform(optional)
  @IsIn(DEMO_REQUEST_STUDENTS, { message: 'Choose how many students you have.' })
  students?: DemoRequestStudents;

  @ApiPropertyOptional({ enum: DEMO_REQUEST_CAMPUSES, example: '1' })
  @IsOptional()
  @Transform(optional)
  @IsIn(DEMO_REQUEST_CAMPUSES, { message: 'Choose how many campuses you have.' })
  campuses?: DemoRequestCampuses;

  @ApiPropertyOptional({ example: 'Lagos', maxLength: 60 })
  @IsOptional()
  @Transform(optional)
  @MaxLength(60, { message: 'Keep the state under 60 characters.' })
  @IsString({ message: 'Enter a state.' })
  state?: string;

  @ApiPropertyOptional({ enum: DEMO_REQUEST_SECTIONS, example: 'Nursery, primary & secondary' })
  @IsOptional()
  @Transform(optional)
  @IsIn(DEMO_REQUEST_SECTIONS, { message: 'Choose the sections your school runs.' })
  sections?: DemoRequestSections;

  @ApiPropertyOptional({
    example: 'We want to move our results off spreadsheets.',
    maxLength: 2000,
  })
  @IsOptional()
  @Transform(optional)
  @MaxLength(2000, { message: 'Keep your message under 2,000 characters.' })
  @IsString({ message: 'Enter a message.' })
  message?: string;

  @ApiPropertyOptional({ default: false, description: 'Interested in the founding-school offer.' })
  @IsOptional()
  @IsBoolean({ message: 'Answer yes or no.' })
  foundingSchool?: boolean = false;

  @ApiPropertyOptional({
    description:
      'Honeypot: a hidden field people leave empty. When filled, the request is answered as ' +
      'usual but nothing is stored or emailed.',
  })
  @IsOptional()
  @MaxLength(2000)
  @IsString()
  website?: string;
}

export class DemoRequestCreatedDto implements DemoRequestCreated {
  @ApiProperty({ example: '0193b0a4-6f1e-7c3a-9d2b-5e8f4a1c2d3e' })
  id!: string;
}
