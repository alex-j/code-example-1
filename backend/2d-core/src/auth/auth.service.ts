import { BadRequestException, Injectable } from '@nestjs/common';
import { RegisterDto } from './dtos/register.dto';
import { UsersService } from 'src/users/users.service';

import { CreateUserDto } from 'src/users/dto/create-user.dto';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { LoginDto } from './dtos/login.dto';
import { RegSource, User } from 'src/users/user.entity';
import {
  JwtPayload,
  TokensForReponse,
  UserAndTokensForResponse,
} from './types';
import { Profile } from 'passport-google-oauth20';

import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async register({
    email,
    password,
    firstName,
    lastName,
  }: RegisterDto): Promise<UserAndTokensForResponse> {
    const hashedPassword = await this.hashPassword(password);

    const createUserDto: CreateUserDto = {
      email,
      firstName,
      lastName,
      verified: false,
      password: hashedPassword,
      regSource: RegSource.LOCAL,
    };

    // password will be hashed in usersService
    const createdUser = await this.usersService.createUser(createUserDto);

    const id = createdUser.id;

    const tokens = await this.generateJWTTokensById(id);

    return {
      tokens,
      user: {
        email: createdUser.email,
        firstName: createdUser.firstName,
        lastName: createdUser.lastName,
      },
    };
  }

  async googleAuth(profile: Profile): Promise<UserAndTokensForResponse> {
    const email = profile._json.email;

    if (!email) {
      throw new BadRequestException('No email was sent by Google');
    }

    const userByEmail = await this.usersService.findByEmail(email);

    if (userByEmail) {
      const tokens = await this.generateJWTTokensById(userByEmail.id);
      return {
        tokens,
        user: {
          firstName: userByEmail.firstName,
          lastName: userByEmail.lastName,
          email: userByEmail.email,
        },
      };
    }

    const createUserDto: CreateUserDto = {
      email,
      password: '',
      verified: profile._json.email_verified,
      regSource: RegSource.GOOGLE,
      firstName: profile._json.given_name,
      lastName: profile._json.family_name,
      googleImageLink: profile._json.picture,
    };

    // password will be hashed in usersService
    const createdUser = await this.usersService.createUser(createUserDto);

    const id = createdUser.id;

    const tokens = await this.generateJWTTokensById(id);

    return {
      tokens,
      user: {
        email: createdUser.email,
        firstName: createdUser.firstName,
        lastName: createdUser.lastName,
      },
    };
  }

  private async comparePasswords(
    incomingRawPassword: string,
    hashedPassword: string,
  ): Promise<boolean> {
    return await bcrypt.compare(incomingRawPassword, hashedPassword);
  }

  private async hashPassword(passwordRaw: string): Promise<string> {
    const saltOrRounds = 10;
    const hash = await bcrypt.hash(passwordRaw, saltOrRounds);

    return hash;
  }

  async validateLogin({ email, password }: LoginDto): Promise<User | null> {
    const userByEmail = await this.usersService.findByEmail(email);

    if (!userByEmail) {
      return null;
    }

    const passwordIsValid = await this.comparePasswords(
      password,
      userByEmail['password'],
    );

    if (!passwordIsValid) {
      return null;
    }

    return userByEmail;
  }

  async generateJWTTokensById(id: number): Promise<TokensForReponse> {
    const jwtPayload: JwtPayload = {
      id,
    };

    const accessToken = await this.jwtService.signAsync(jwtPayload, {
      secret: this.configService.getOrThrow('JWT_ACCESS_SECRET'),
      expiresIn: this.configService.getOrThrow('JWT_ACCESS_TTL'),
    });

    const refreshToken = await this.jwtService.signAsync(jwtPayload, {
      secret: this.configService.getOrThrow('JWT_REFRESH_SECRET'),
      expiresIn: this.configService.getOrThrow('JWT_REFRESH_TTL'),
    });

    return {
      access: {
        token: accessToken,
        ttl: this.configService.getOrThrow('JWT_ACCESS_TTL'),
      },
      refresh: {
        token: refreshToken,
        ttl: this.configService.getOrThrow('JWT_REFRESH_TTL'),
      },
    };
  }
}
