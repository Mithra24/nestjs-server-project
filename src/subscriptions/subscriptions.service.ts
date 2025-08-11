import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import { UserIdService } from 'src/auth/core/user-id.services';
import { PrismaService } from 'src/prisma/prisma.service';
import { RazorPayService } from 'src/razor-pay/razor-pay.service';
import { RevenueCatService } from 'src/revenue-cat/revenue-cat.service';
import {
  CreateSubscriptionDto,
  VerifyRazorpayPaymentDto,
} from './dto/subscriptions.dto';

@Injectable()
export class SubscriptionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly userIdService: UserIdService,
    private readonly razorPayServices: RazorPayService,
    private readonly revenuecatService: RevenueCatService,
  ) {}

  async createSubscription(
    userid: string,
    createSubscriptionDto: CreateSubscriptionDto,
  ): Promise<any> {
    const { planId } = createSubscriptionDto;

    if (!planId) {
      throw new BadRequestException('Plain id is required');
    }

    const fetchAmount = await this.prisma.appPlans.findFirst({
      where: {
        id: planId,
      },
      select: {
        price: true,
        currency: true,
      },
    });

    if (!fetchAmount) {
      throw new BadRequestException('the plan id is invalid');
    } else {
      const razorPayOrder = await this.razorPayServices.createOrder(
        userid,
        Math.ceil(fetchAmount.price * 100),
        fetchAmount?.currency,
        planId,
      );

      if (razorPayOrder) {
        return razorPayOrder;
      } else {
        throw new InternalServerErrorException(
          'razorpay id not created due too some ',
        );
      }
    }
  }

  async verifySubscription(
    verifyRazorpayPaymentDto: VerifyRazorpayPaymentDto,
  ): Promise<any> {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      verifyRazorpayPaymentDto;

    const validate = await this.razorPayServices.verifyPayment(
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    );

    if (validate) {
      return {
        message: 'Payment verified successfully',
        data: validate,
      };
    } else {
      throw new BadRequestException('the payment is not valid');
    }
  }

  async fetchSubscriptions(request: Request): Promise<{subscriptionStatus:boolean}> {
    if (!request) {
      throw new InternalServerErrorException(
        'Something went wrong while fetching subscriptions',
      );
    }
    const userId = await this.userIdService.extractUserId(request);

    const subscriptionStatus =
      await this.prisma.userSubscriptionChannel.findFirst({
        where: {
          userId: userId,
        },
        select: {
          subscriptionChannel: true,
          isSubscriptionActive: true,
        },
      });

    if (subscriptionStatus) {
      return {
        subscriptionStatus: true,
      };
    } else {
      return { subscriptionStatus: false };
    }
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
