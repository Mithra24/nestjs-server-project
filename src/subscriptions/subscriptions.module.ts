import { Module } from '@nestjs/common';
import { SubscriptionsController } from './subscriptions.controller';
import { SubscriptionsService } from './subscriptions.service';
import { UserIdService } from 'src/auth/core/user-id.services';
import { TokenService } from 'src/auth/core/token.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Module({
  controllers: [SubscriptionsController],
  providers: [
    SubscriptionsService,
    UserIdService,
    TokenService,
    JwtService,
    ConfigService,
  ],
})
export class SubscriptionsModule {}
