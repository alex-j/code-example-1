import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dtos/register.dto';
import { ApiOperation, ApiQuery, ApiResponse } from '@nestjs/swagger';
import { CookieOptions, Request, Response } from 'express';
import { LoginDto } from './dtos/login.dto';
import { AuthGuard } from '@nestjs/passport';
import { User } from 'src/users/user.entity';
import { UserAndTokensForResponse, UserForResponse } from './types';
import { Profile } from 'passport-google-oauth20';
import { ConfigService } from '@nestjs/config';
// default export doesn't work
import * as ms from 'ms';
import { UserFromRequest } from './decorators/user.decorator';

const userForResponse: UserForResponse = {
  email: 'admin@example.com',
  firstName: 'Jane',
  lastName: 'J',
};

const userAndTokensForResponse: UserAndTokensForResponse = {
  tokens: {
    access: { token: 'smth', ttl: 'smth' },
    refresh: { token: 'smth', ttl: 'smth' },
  },
  user: userForResponse,
};

const successfullyLoggedApiResponse = {
  status: HttpStatus.OK,
  example: userAndTokensForResponse,
  headers: {
    'Set-cookie': { description: 'cookies named "access" and "refresh"' },
  },
};

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {}

  private getCookieSettings(type: 'access' | 'refresh'): CookieOptions {
    const expires: Date = (() => {
      switch (type) {
        case 'access':
          return new Date(
            Date.now() + ms(this.configService.getOrThrow('JWT_ACCESS_TTL')),
          );
        case 'refresh':
          return new Date(
            Date.now() + ms(this.configService.getOrThrow('JWT_REFRESH_TTL')),
          );
      }
    })();

    return { expires, httpOnly: true };
  }

  @ApiOperation({ summary: 'public registration of new user' })
  @ApiResponse(successfullyLoggedApiResponse)
  @ApiResponse({ status: HttpStatus.CONFLICT })
  @Post('register')
  async register(
    @Body() dto: RegisterDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<UserAndTokensForResponse> {
    const { tokens, user } = await this.authService.register(dto);

    res.cookie('access', tokens.access.token, this.getCookieSettings('access'));
    res.cookie(
      'refresh',
      tokens.refresh.token,
      this.getCookieSettings('refresh'),
    );

    return { tokens, user };
  }

  @Post('login')
  @ApiResponse(successfullyLoggedApiResponse)
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED })
  @UseGuards(AuthGuard('login-local'))
  // user object might be added to request by guard
  async login(
    @Body() dto: LoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
    @UserFromRequest() user: User,
  ): Promise<UserAndTokensForResponse> {
    const tokens = await this.authService.generateJWTTokensById(user.id);

    res.cookie('access', tokens.access.token, this.getCookieSettings('access'));
    res.cookie(
      'refresh',
      tokens.refresh.token,
      this.getCookieSettings('refresh'),
    );

    return {
      tokens,
      user: {
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
      },
    };
  }

  @Get('verify')
  @ApiResponse({ status: HttpStatus.OK, example: userForResponse })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED })
  @UseGuards(AuthGuard('jwt'))
  verify(
    @Req() req: Request,
    @UserFromRequest() user: User,
  ): Pick<UserAndTokensForResponse, 'user'> {
    return {
      user: {
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      },
    };
  }

  @Post('refresh')
  @ApiResponse(successfullyLoggedApiResponse)
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED })
  @UseGuards(AuthGuard('jwt-refresh'))
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
    @UserFromRequest() user: User,
  ): Promise<UserAndTokensForResponse> {
    const tokens = await this.authService.generateJWTTokensById(user.id);

    res.cookie('access', tokens.access.token, this.getCookieSettings('access'));
    res.cookie(
      'refresh',
      tokens.refresh.token,
      this.getCookieSettings('refresh'),
    );

    return {
      tokens,
      user: {
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
      },
    };
  }

  @Post('logout')
  @UseGuards(AuthGuard('jwt-refresh'))
  logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    // add some logging later

    res.clearCookie('access');
    res.clearCookie('refresh');

    return { success: true };
  }

  @Get('google')
  @UseGuards(AuthGuard('google'))
  google() {}

  // TODO exception filter
  @ApiQuery({
    name: 'code',
    required: true,
    description: 'code sent directly by Google',
  })
  @ApiResponse({ status: 500 })
  @ApiResponse({ status: 200, description: '' })
  @Get('google/callback')
  @UseGuards(AuthGuard('google'))
  async googleCallback(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<UserAndTokensForResponse> {
    const user = req.user as Profile;
    const tokensAndUser = await this.authService.googleAuth(user);

    const { tokens } = tokensAndUser;

    res.cookie('access', tokens.access.token, this.getCookieSettings('access'));
    res.cookie(
      'refresh',
      tokens.refresh.token,
      this.getCookieSettings('refresh'),
    );

    return tokensAndUser;
  }
}
