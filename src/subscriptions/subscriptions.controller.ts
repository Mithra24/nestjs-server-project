import { Body, Controller, Get, Post, Req } from '@nestjs/common';
import { SubscriptionsService } from './subscriptions.service';
import { Request } from 'express';

@Controller('subscriptions')
export class SubscriptionsController {
  constructor(private readonly subscriptionsService: SubscriptionsService) {}

  @Post('create')
  async createSubscription(@Body() createSubscriptionDto: any) {
    return this.subscriptionsService.createSubscription(createSubscriptionDto);
  }
  @Get('fetch')
  async fetchSubscriptionStatus(@Req() req: Request) {
    // Logic to list subscriptions
    return this.subscriptionsService.fetchSubscriptions(req);
  }
}
