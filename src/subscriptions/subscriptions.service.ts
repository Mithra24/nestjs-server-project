import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import { UserIdService } from 'src/auth/core/user-id.services';
import { PrismaService } from 'src/prisma/prisma.service';
import { RazorPayService } from 'src/razor-pay/razor-pay.service';
import { RevenueCatService } from 'src/revenue-cat/revenue-cat.service';
import { CreateSubscriptionDto } from './dto/subscriptions.dto';

@Injectable()
export class SubscriptionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly userIdService: UserIdService,
    private readonly razorPayServices: RazorPayService,
    private readonly configServices: ConfigService,
    private readonly revenuecatService: RevenueCatService,
  ) {}

  async createSubscription(
    userid: string,
    createSubscriptionDto: CreateSubscriptionDto,
  ): Promise<any> {
    const { amount, currency, planId } = createSubscriptionDto;
    if (!amount || !currency) {
      throw new BadRequestException('amount and currency are required');
    }

    const razorPayOrder = await this.razorPayServices.createOrder(
      userid,
      amount,
      currency,
      planId,
    );

    if(razorPayOrder){
      return razorPayOrder;
    }
  }

  async verifySubscription(createSubscriptionDto: any): Promise<any> {
    const validate = await this.razorPayServices.verifyPayment(
      createSubscriptionDto,
    );

    if (validate) {
      return {
        message: 'Subscription created successfully',
        data: validate,
      };
    } else {
      throw new BadRequestException('the payment is not valid');
    }
  }

  async fetchSubscriptions(request: Request): Promise<any> {
    if (!request) {
      throw new InternalServerErrorException(
        'Something went wrong while fetching subscriptions',
      );
    }
    const userId = await this.userIdService.extractUserId(request);
  }

  async storeSubcriptionData(req: Request): Promise<{ message: string }> {
    const payment = req.body.payload.payment.entity;

    const userSubscription =
      await this.prisma.userRazorpaySubscriptionData.findFirst({
        where: {
          orderId: payment.order_id,
        },
        select: {
          id: true,
          userSubscriptionChannelId: true,
        },
      });

    if (!userSubscription) {
      throw new BadRequestException('order id does not exists');
    }

    const subscriptionTransaction = await this.prisma.$transaction(async () => {
      const trannsactionn = await Promise.all([
        this.prisma.userRazorpaySubscriptionData.update({
          where: {
            id: userSubscription?.id,
          },
          data: {
            paymentId: payment.id,
            paymentStatus: payment.status,
            paymentMethod: payment.method,
            customerMail: payment.email,
            customerContact: payment.contact,
          },
        }),
        this.prisma.userSubscriptionChannel.update({
          where: {
            id: userSubscription?.userSubscriptionChannelId,
          },
          data: {
            isSubscriptionActive: true,
          },
        }),
      ]);
      if (trannsactionn) {
        return true;
      } else {
        return false;
      }
    });

    if (subscriptionTransaction) {
      return {
        message: 'Payment details successfully Updated in the DataBase',
      };
    } else {
      throw new InternalServerErrorException('something went wrong');
    }
  }

  async fetchFromRevenueCat(productIdentifier: string): Promise<any> {
    const order =
      this.revenuecatService.getProductPriceAndCurrency(productIdentifier);

    return order;
  }
}
