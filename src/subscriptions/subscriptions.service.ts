import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { Request } from 'express';
import { UserIdService } from 'src/auth/core/user-id.services';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class SubscriptionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly userIdService: UserIdService,
  ) {}

  async createSubscription(createSubscriptionDto: any): Promise<any> {
    // Logic to create a subscription
    // This is a placeholder implementation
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
