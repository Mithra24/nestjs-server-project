import {
  Body,
  Controller,
  Get,
  Headers,
  Patch,
  Post,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
import { SubscriptionsService } from './subscriptions.service';
import { Request } from 'express';
import { RazorPayService } from 'src/razor-pay/razor-pay.service';
import { UserIdService } from 'src/auth/core/user-id.services';
import {
  CreateSubscriptionDto,
  CreateXsollaTokenDto,
  VerifyRazorpayPaymentDto,
} from './dto/subscriptions.dto';
import { XsollaService } from './xsolla/xsolla.service';

@Controller('subscriptions')
export class SubscriptionsController {
  constructor(
    private readonly subscriptionsService: SubscriptionsService,
    private readonly useridservices: UserIdService,
    private readonly xsollaService:XsollaService
  ) {}

  @Post('create')
  async createSubscription(
    @Req() req: Request,
    @Body() createSubscriptionDto: CreateSubscriptionDto,
  ) {
    const user = await this.useridservices.extractUserId(req);

    if (user) {
      return this.subscriptionsService.createSubscription(
        user,
        createSubscriptionDto,
      );
    } else {
      throw new UnauthorizedException('user does not exists');
    }
  }

  @Patch('verify')
  async verifySubscription(@Body() verifyRazorpayPaymentDto: VerifyRazorpayPaymentDto) {
    return this.subscriptionsService.verifySubscription(verifyRazorpayPaymentDto);
  }

  @Get('fetch')
  async fetchSubscriptionStatus(@Req() req: Request) {
    // Logic to list subscriptions
    return this.subscriptionsService.fetchSubscriptions(req);
  }

  @Post('create-order')
  async fetchFromRevenuecat(@Body() productIdentifier: string) {
    this.subscriptionsService.fetchFromRevenueCat(productIdentifier);
  }

  @Post('generate-token')
  async xsollaTokenGeneration(@Body() createXsollaTokenDto:CreateXsollaTokenDto){
    return this.xsollaService.generateToken(createXsollaTokenDto);
  }

  @Get('saved-accounts')
  async xsollaSavedAccounts(@Body() userid:string){
    return this.xsollaService.getXsollaAccounts(userid);
  }

  @Get('xsolla-subscriptions')
  async xsollaSubscription(){
    return this.xsollaService.getSubscriptionsData();
  }
 
}
