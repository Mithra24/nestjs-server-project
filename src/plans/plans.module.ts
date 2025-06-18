import { Module } from '@nestjs/common';
import { PlansService } from './plans.service';
import { PlansController } from './plans.controller';
import { UserIdService } from 'src/auth/core/user-id.services';
import { TokenService } from 'src/auth/core/token.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Module({
  providers: [
    PlansService,
    UserIdService,
    TokenService,
    JwtService,
    ConfigService,
  ],
  controllers: [PlansController],
})
export class PlansModule {}
