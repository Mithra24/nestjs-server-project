import { Body, Controller, Get, Patch, Post, Req } from '@nestjs/common';
import { SubscriptionsService } from './subscriptions.service';
import { Request } from 'express';

@Controller('subscriptions')
export class SubscriptionsController {
  constructor(private readonly subscriptionsService: SubscriptionsService) {}

  @Post('create')
  async createSubscription(@Body() createSubscriptionDto: any) {
    return this.subscriptionsService.createSubscription(createSubscriptionDto);
  }

  @Patch('create')
  async verifySubscription(@Body() createSubscriptionDto: any) {
    return this.subscriptionsService.verifySubscription(createSubscriptionDto);
  }

  @Get('fetch')
  async fetchSubscriptionStatus(@Req() req: Request) {
    // Logic to list subscriptions
    return this.subscriptionsService.fetchSubscriptions(req);
  }
}
