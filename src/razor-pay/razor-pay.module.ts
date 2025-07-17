import { Module } from '@nestjs/common';
import { RazorPayService } from './razor-pay.service';
import { ConfigService } from '@nestjs/config';
import { SubscriptionsController } from 'src/subscriptions/subscriptions.controller';
import { SubscriptionsService } from 'src/subscriptions/subscriptions.service';
import { UserIdService } from 'src/auth/core/user-id.services';
import { TokenService } from 'src/auth/core/token.service';
import { JwtService } from '@nestjs/jwt';

@Module({
  providers: [
    RazorPayService,
    ConfigService,
    SubscriptionsService,
    UserIdService,
    TokenService,
    JwtService,
  ],
  controllers: [SubscriptionsController],
})
export class RazorPayModule {}
