import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';
import { Role } from '../../common/enums/role.enum';
import { ApiProperty } from '@nestjs/swagger';

export class CreateUserDto {
  @ApiProperty({ example: 'Dinusha Nawarathne' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'dinusha@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'password123', minLength: 6 })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty({ enum: Role, default: Role.CUSTOMER, required: false })
  @IsEnum(Role)
  @IsOptional()
  role?: Role;
}