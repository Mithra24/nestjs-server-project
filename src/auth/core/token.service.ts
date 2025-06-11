import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import cuid from 'cuid';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Request as ExpressRequest } from 'express';

@Injectable()
export class TokenService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async createToken(userId: string) {
    const authKeyJti = cuid();

    const payload = {
      sub: userId,
      jti: authKeyJti,
      issuedAt: new Date().toISOString(),
    };

    const accessToken = this.jwtService.sign(payload, {});

    return {
      accessToken,
    };
  }

  validateToken(
    token: string,
  ): { userId: string; jti: string; issuedAt: string } {
    try {
      const decoded = this.jwtService.verify(token);
      return {
        userId: decoded.sub,
        jti: decoded.jti,
        issuedAt: decoded.issuedAt,
      };
    } catch (error) {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }

  extractTokenfromRequest(req: ExpressRequest): string {
    let token: string | null = null;

    // Extract Authorization header
    const authHeader = req.headers['authorization'];

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const headerToken = authHeader.split(' ')[1];
      if (
        headerToken &&
        headerToken !== 'null' &&
        headerToken !== 'undefined'
      ) {
        token = headerToken;
      }
    } else {
      throw new UnauthorizedException('No authorization token provided');
    }

    if (!token) {
      throw new BadRequestException('Authorization not found');
    } else {
      return token ?? '';
    }
  }
}
