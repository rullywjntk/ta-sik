import {
  IsBoolean,
  IsDateString,
  IsEmail,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';
import { Role } from '../../entities/user.entity';

export class CreateEmployeeDto {
  @IsString() @IsNotEmpty() nik: string;
  @IsString() @IsNotEmpty() name: string;
  @IsOptional() @IsEmail() email?: string;
  @IsOptional() @IsString() phoneNumber?: string;
  @IsOptional() @IsDateString() joinDate?: string;
  @IsOptional() @IsInt() departmentId?: number;
  @IsOptional() @IsInt() positionId?: number;

  @IsOptional() @IsString() @IsNotEmpty() username?: string;
  @IsOptional() @IsString() @IsNotEmpty() @MinLength(6) password?: string;
  @IsOptional() @IsEnum(Role) role?: Role;
}

export class SetActiveDto {
  @IsBoolean() active: boolean;
}
