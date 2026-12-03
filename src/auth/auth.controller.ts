import { Body, Controller, Get, Post, Req } from '@nestjs/common';
import { AuthenticatedRequest } from '../common/http-request';
import { Public } from '../common/public.decorator';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RefreshDto } from './dto/refresh.dto';
import { SignupDto } from './dto/signup.dto';

@Controller()
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @Post(['auth/signup', 'signup'])
  signup(@Body() body: SignupDto) {
    return this.auth.signup(body);
  }

  @Public()
  @Post(['auth/login', 'login'])
  login(@Body() body: LoginDto) {
    return this.auth.login(body);
  }

  @Public()
  @Post('auth/refresh')
  refresh(@Body() body: RefreshDto) {
    return this.auth.refresh(body.refreshToken);
  }

  @Get(['auth/me', 'me'])
  me(@Req() req: AuthenticatedRequest) {
    return req.currentUser;
  }

  @Post(['auth/logout', 'logout'])
  logout(@Req() req: AuthenticatedRequest) {
    return this.auth.logout(req.sessionId!);
  }
}
