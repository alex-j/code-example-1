import { ApiProperty } from '@nestjs/swagger';
import { RegSource } from '../user.entity';

export class CreateUserDto {
  @ApiProperty({ example: 'Jane', description: 'First name', required: false })
  firstName?: string;

  @ApiProperty({ example: 'Ui', description: 'Last name', required: false })
  lastName?: string;

  @ApiProperty({ example: 'admin@example.com', description: 'Unique email' })
  email: string;

  @ApiProperty({ required: false })
  verified?: boolean;

  @ApiProperty({ example: 'qwerty123', description: 'Hashed password' })
  password: string;

  @ApiProperty({ enum: RegSource, required: false })
  regSource?: RegSource;

  @ApiProperty({ required: false })
  googleImageLink?: string;
}
