import { Module } from '@nestjs/common';
import { SubscriptionsController } from './subscriptions.controller';
import { SubscriptionsService } from './subscriptions.service';
import { UserIdService } from 'src/auth/core/user-id.services';
import { TokenService } from 'src/auth/core/token.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { RazorPayService } from 'src/razor-pay/razor-pay.service';
import { WebhookController } from './webhook.controller';
import { RevenueCatService } from 'src/revenue-cat/revenue-cat.service';
import { XsollaService } from './xsolla/xsolla.service';

@Module({
  controllers: [SubscriptionsController, WebhookController],
  providers: [
    SubscriptionsService,
    UserIdService,
    TokenService,
    JwtService,
    ConfigService,
    RazorPayService,
    RevenueCatService,
    XsollaService
  ],
})
export class SubscriptionsModule {}
