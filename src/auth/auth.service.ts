import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { randomUUID } from 'node:crypto';
import { StoreService } from '../store/store.service';
import { AccessClaims, RefreshClaims, SafeUser } from '../common/models';
import { LoginDto } from './dto/login.dto';
import { SignupDto } from './dto/signup.dto';

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  tokenType: 'Bearer';
  accessExpiresIn: string;
  refreshExpiresIn: string;
}

@Injectable()
export class AuthService {
  private readonly accessSecret: string;
  private readonly refreshSecret: string;
  private static readonly REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000;

  constructor(private readonly jwt: JwtService, private readonly store: StoreService) {
    this.accessSecret = process.env.JWT_ACCESS_SECRET ?? '';
    this.refreshSecret = process.env.JWT_REFRESH_SECRET ?? '';
    if (
      this.accessSecret.length < 32 ||
      this.refreshSecret.length < 32 ||
      this.accessSecret === this.refreshSecret ||
      this.accessSecret.includes('REPLACE_') ||
      this.refreshSecret.includes('REPLACE_')
    ) {
      throw new Error(
        'Configure DIFFERENT JWT_ACCESS_SECRET and JWT_REFRESH_SECRET values (32+ chars). Run npm run setup:env.',
      );
    }
  }

  async signup(dto: SignupDto): Promise<{ user: SafeUser; tokens: TokenPair }> {
    const user = await this.store.createCustomer(dto.name, dto.email, dto.password);
    const session = await this.store.createSession(user.id);
    const tokens = await this.issueTokens(user.id, session.id);
    return { user, tokens };
  }

  async login(dto: LoginDto): Promise<{ user: SafeUser; tokens: TokenPair }> {
    const user = await this.store.findByEmail(dto.email);
    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      throw new UnauthorizedException('Invalid email or password');
    }
    const session = await this.store.createSession(user.id);
    const tokens = await this.issueTokens(user.id, session.id);
    return { user: this.store.safe(user), tokens };
  }

  async refresh(refreshToken: string): Promise<TokenPair> {
    let claims: RefreshClaims;
    try {
      claims = await this.jwt.verifyAsync<RefreshClaims>(refreshToken, { secret: this.refreshSecret });
    } catch {
      throw new UnauthorizedException('Refresh token is invalid or expired');
    }
    if (
      claims.type !== 'refresh' ||
      !Number.isSafeInteger(claims.sub) ||
      typeof claims.sid !== 'string' ||
      typeof claims.jti !== 'string'
    ) {
      throw new UnauthorizedException('Invalid refresh token claims');
    }
    const session = await this.store.getActiveSession(claims.sid);
    if (!session || session.userId !== claims.sub || !session.refreshTokenHash) {
      throw new UnauthorizedException('Session is expired or revoked');
    }

    const observedHash = session.refreshTokenHash;
    const matches = await bcrypt.compare(refreshToken, observedHash);
    if (!matches || session.refreshTokenHash !== observedHash || session.revoked) {
      await this.store.revokeSession(claims.sid);
      throw new UnauthorizedException('Refresh token reuse detected; session revoked');
    }
    return this.issueTokens(claims.sub, claims.sid);
  }

  async validateAccess(accessToken: string): Promise<{ user: SafeUser; sessionId: string }> {
    let claims: AccessClaims;
    try {
      claims = await this.jwt.verifyAsync<AccessClaims>(accessToken, { secret: this.accessSecret });
    } catch {
      throw new UnauthorizedException('Access token is invalid or expired');
    }
    if (claims.type !== 'access' || !Number.isSafeInteger(claims.sub) || typeof claims.sid !== 'string') {
      throw new UnauthorizedException('Invalid access token claims');
    }
    const session = await this.store.getActiveSession(claims.sid);
    const user = await this.store.findById(claims.sub);
    if (!session || !user || session.userId !== user.id) {
      throw new UnauthorizedException('Session has expired or was revoked');
    }
    return { user: this.store.safe(user), sessionId: session.id };
  }

  async logout(sessionId: string): Promise<{ message: string }> {
    await this.store.revokeSession(sessionId);
    return { message: 'Current session revoked. Both tokens can no longer be used.' };
  }

  private async issueTokens(userId: number, sessionId: string): Promise<TokenPair> {
    const user = await this.store.requireUser(userId);
    const accessPayload: AccessClaims = { sub: user.id, sid: sessionId, role: user.role, type: 'access' };
    const refreshPayload: RefreshClaims = { sub: user.id, sid: sessionId, type: 'refresh', jti: randomUUID() };
    const accessToken = await this.jwt.signAsync(accessPayload, { secret: this.accessSecret, expiresIn: '15m' });
    const refreshToken = await this.jwt.signAsync(refreshPayload, { secret: this.refreshSecret, expiresIn: '7d' });
    const hash = await bcrypt.hash(refreshToken, 10);
    await this.store.saveRefreshToken(sessionId, hash, Date.now() + AuthService.REFRESH_TTL_MS);
    return { accessToken, refreshToken, tokenType: 'Bearer', accessExpiresIn: '15m', refreshExpiresIn: '7d' };
  }
}
