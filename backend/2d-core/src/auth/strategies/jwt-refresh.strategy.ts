import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-jwt';
import { UsersService } from 'src/users/users.service';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import { JwtPayload } from '../types';
import { JwtSignOptions } from '@nestjs/jwt';

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(
  Strategy,
  'jwt-refresh',
) {
  constructor(
    private readonly usersService: UsersService,
    private readonly configService: ConfigService,
  ) {
    super({
      secretOrKey: configService.getOrThrow('JWT_REFRESH_SECRET'),
      jwtFromRequest: (req: Request) => {
        return String(req.cookies['refresh']);
      },
      ignoreExpiration: false,
    });
  }

  public async validate({ id }: JwtPayload & JwtSignOptions) {
    const user = await this.usersService.findOne(id);

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return user;
  }
}
