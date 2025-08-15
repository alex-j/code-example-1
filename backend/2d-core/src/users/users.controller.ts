import { Body, Controller, Get, Post } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { User } from './user.entity';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';

@Controller('/users')
export class UsersController {
  // dependency injection
  constructor(private usersService: UsersService) {}

  @ApiOperation({ summary: 'User creation (for admin area)' })
  @ApiResponse({ status: 201, type: User })
  @ApiResponse({ status: 409 })
  @Post()
  create(@Body() userDto: CreateUserDto): Promise<User> {
    const result = this.usersService.createUser(userDto);
    return result;
  }

  @ApiOperation({ summary: 'Get all users (admin area)' })
  @ApiResponse({ status: 200, type: [User] })
  @Get()
  findAll(): Promise<User[]> {
    return this.usersService.findAll();
  }
}
