import { ApiProperty } from '@nestjs/swagger';
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum RegSource {
  LOCAL = 'local',
  GOOGLE = 'google',
}

@Entity('users')
export class User {
  @ApiProperty({ example: 1, description: 'Primary ID Autoincrement' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({
    example: 'Jane',
    description: 'First name',
    required: false,
    nullable: true,
  })
  @Column({ nullable: true, default: null })
  firstName: string;

  @ApiProperty({
    example: 'Ui',
    description: 'Last name',
    required: false,
    nullable: true,
  })
  @Column({ nullable: true, default: null })
  lastName: string;

  @ApiProperty({ example: true, description: 'active or not' })
  @Column({ default: true })
  isActive: boolean;

  @ApiProperty({ example: 'admin@example.com', description: 'email' })
  @Column({ unique: true })
  email: string;

  @ApiProperty({ description: 'is email verified' })
  @Column({ default: false })
  emailVerfifed: boolean;

  @ApiProperty({ description: 'image link from google' })
  @Column({ nullable: true, default: null })
  googleImageLink: string;

  @Column({ nullable: true, default: null, enum: RegSource })
  regSource: RegSource;

  @ApiProperty({ description: 'hashed password' })
  @Column()
  password: string;

  @ApiProperty({ readOnly: true, description: 'created at datetime' })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({ readOnly: true, description: 'created at datetime' })
  @UpdateDateColumn()
  updatedAt: Date;
}
