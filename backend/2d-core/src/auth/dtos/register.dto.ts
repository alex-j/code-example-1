import { ApiProperty } from '@nestjs/swagger';
import {
  IsDefined,
  IsEmail,
  IsNotEmpty,
  IsString,
  MinLength,
} from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'Alex' })
  @IsString()
  firstName: string;

  @ApiProperty({ example: 'B' })
  @IsString()
  lastName: string;

  @ApiProperty({ example: 'admin@example.com' })
  @IsDefined()
  @IsNotEmpty()
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'qwerty123', minimum: 6 })
  @IsDefined()
  @IsNotEmpty()
  @IsString()
  @MinLength(6)
  password: string;
}
