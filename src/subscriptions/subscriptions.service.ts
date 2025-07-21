import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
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

  async createSubscription(
    userid: string,
    createSubscriptionDto: any,
  ): Promise<any> {
    const razorpayorder = await this.razorPayServices.createOrder(
      userid,
      createSubscriptionDto,
    );

    if (razorpayorder) {
      return {
        message: 'Subscription created successfully',
        data: razorpayorder,
      };
    } else {
      throw new BadRequestException('hell no');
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
    console.log(payment);

    const updateRazorpay =
      await this.prisma.userRazorpaySubscriptionData.update({
        where: {
          orderId: payment.order_id,
        },
        data: {
          paymentId: payment.id,
          paymentStatus: payment.status,
          paymentMethod: payment.method,
          customerMail: payment.email,
          customerContact: payment.contact,
        },
      });
    if (updateRazorpay) {
      return {
        message: 'Payment details successfully Updated in the DataBase',
      };
    } else {
      throw new InternalServerErrorException('something went wrong');
    }
  }
}
