import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { Request } from 'express';
import { UserIdService } from 'src/auth/core/user-id.services';
import { PrismaService } from 'src/prisma/prisma.service';
import { RazorPayService } from 'src/razor-pay/razor-pay.service';

@Injectable()
export class SubscriptionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly userIdService: UserIdService,
    private readonly razorPayServices: RazorPayService,
  ) {}

  async createSubscription(createSubscriptionDto: any): Promise<any> {
    await this.razorPayServices.createOrder(createSubscriptionDto);

    return {
      message: 'Subscription created successfully',
      data: createSubscriptionDto,
    };
  }

  async verifySubscription(createSubscriptionDto: any): Promise<any> {
    await this.razorPayServices.verifyPayment(createSubscriptionDto);
    
    return {
      message: 'Subscription created successfully',
      data: createSubscriptionDto,
    };
  }

  async fetchSubscriptions(request: Request): Promise<any> {
    if (!request) {
      throw new InternalServerErrorException(
        'Something went wrong while fetching subscriptions',
      );
    }
    const userId = await this.userIdService.extractUserId(request);
  }
}
