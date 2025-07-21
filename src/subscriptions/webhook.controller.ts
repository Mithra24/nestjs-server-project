import {
  BadRequestException,
  Controller,
  Headers,
  HttpCode,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
import { Request, Response } from 'express';
import { SubscriptionsService } from './subscriptions.service';

@Controller('webhook')
export class WebhookController {
  constructor(
    private readonly configService: ConfigService,
    private readonly subscriptionServices: SubscriptionsService,
  ) {}
  private readonly webhookSecret =
    this.configService.get<string>('RAZORPAY_WEBHOOK_SECRET') || '';
  @Post('razorpay')
  async handleWebhook(
    @Headers('x-razorpay-signature') signature: string,
    @Req() req: Request,
  ) {
    const payload = JSON.stringify(req.body);
    console.log(`I received a payload --->`, JSON.stringify(req.body));
    const expectedSignature = crypto
      .createHmac('sha256', this.webhookSecret)
      .update(payload)
      .digest('hex');

    // if (signature !== expectedSignature) {
    //   throw new BadRequestException('the payment signature is invalid');
    // }
    const event = req.body;

    // if (event.event === 'payment.captured') {
    //   const payment = event.payload.payment.entity;
    //   console.log('Payment Captured:', payment);
    //   this.subscriptionServices.storeSubcriptionData(req);
    // }
  }
}
