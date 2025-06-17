import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-jwt';
import { Request } from 'express';
import { TokenService } from '../core/token.service';

export interface PostValidationData {
  sub: string;
  issuedAt: Date;
  iat: number;
  exp: number;
}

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

  async validate(req: Request): Promise<any> {
    const validatedData: PostValidationData =
      req as unknown as PostValidationData;

    // Return user object that will be attached to request.user
    return {
      userId: validatedData.sub,
    };
  }
}
