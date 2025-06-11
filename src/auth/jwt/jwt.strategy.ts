import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-jwt';
import { Request } from 'express';
import { TokenService } from '../core/token.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: ConfigService,
    private readonly tokenService: TokenService,
  ) {
    super({
      jwtFromRequest: (req: Request) => {
        const token = this.tokenService.extractTokenfromRequest(req);
        return token || null;
      },
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET_KEY'),
    });
  }

  async validate(payload: {
    sub: string;
    jti: string;
  }): Promise<any> {
    // Validate the token using your token service
    const isValidToken = await this.tokenService.validateToken(payload.jti);

    if (!isValidToken) {
      throw new UnauthorizedException('Invalid token');
    }

    // Return user object that will be attached to request.user
    return {
      userId: payload.sub,
      tokenId: payload.jti,
      // Add any other user properties you need
    };
  }
}
