import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
const Razorpay = require('razorpay');
import * as crypto from 'crypto';
import { ConfigService } from '@nestjs/config';
import { CreateOrderDto, VerifyPaymentDto } from './dto/razorpay.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { EnumSubscriptionChannel } from 'generated/prisma';

@Injectable()
export class RazorPayService {
  private razorpay: any;

  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    const razorpay_Key_Id = configService.get<string>('RAZORPAY_KEY_ID');
    const razorpay_Secret_Key = configService.get<string>(
      'RAZORPAY_KEY_SECRET',
    );
    this.razorpay = new Razorpay({
      key_id: razorpay_Key_Id,
      key_secret: razorpay_Secret_Key,
    });
  }

  async createOrder(
    userid: string,
    amount: number,
    currency: string,
    planId: string,
  ): Promise<{
    message: string;
    orderid: string;
    reciept: string;
  }> {
    if (!planId) {
      throw new BadRequestException('plan id is required');
    }
    const respone = await this.razorpay.orders.create({
      amount,
      currency: currency,
      receipt: `recipt_${Date.now()}`,
    });

    if (respone) {
      const checkOrderId =
        await this.prisma.userRazorpaySubscriptionData.findMany({
          where: {
            orderId: respone.id,
          },
          select: {
            id: true,
          },
        });
      if (checkOrderId && checkOrderId.length > 0) {
        throw new InternalServerErrorException(
          'something went wrong please try again',
        );
      }

      await this.prisma.userSubscriptionChannel.create({
        data: {
          subscriptionChannel: EnumSubscriptionChannel.razorPay,
          UserRazorpaySubscriptionData: {
            create: {
              orderId: respone.id,
              currency: currency,
              amount: amount,
            },
          },
          AppPlans: {
            connect: { id: planId },
          },
          User: {
            connect: { id: userid },
          },
        },
      });
      return {
        message: 'success! order id is created',
        orderid: respone.id,
        reciept: respone.receipt,
      };
    } else {
      throw new InternalServerErrorException(
        'something went wrong please try again later',
      );
    }
  }

  async verifyPayment(verifyPaymentDto: VerifyPaymentDto): Promise<{
    message: string;
    status: string;
    method: string;
  }> {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      verifyPaymentDto;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      throw new BadRequestException('All payment fields are required');
    }

    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const razorpaySecretKey =
      this.configService.get<string>('RAZORPAY_KEY_SECRET') || '';
    const expectedSignature = crypto
      .createHmac('sha256', razorpaySecretKey)
      .update(body.toString())
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      throw new BadRequestException('Invalid payment signature');
    }

    const payment = await this.razorpay.payments.fetch(razorpay_payment_id);

    if (payment.status == 'captured') {
      const subscriptionData =
        await this.prisma.userRazorpaySubscriptionData.findFirst({
          where: {
            orderId: razorpay_order_id,
          },
          select: {
            paymentId: true,
            userSubscriptionChannelId: true,
          },
        });

      if (subscriptionData?.paymentId == null) {
        await this.prisma.$transaction(async () => {
          await this.prisma.userSubscriptionChannel.update({
            where: {
              id: subscriptionData?.userSubscriptionChannelId,
            },
            data: {
              isSubscriptionActive: true,
            },
          });
          await this.prisma.userRazorpaySubscriptionData.update({
            where: {
              orderId: razorpay_order_id,
            },
            data: {
              paymentId: subscriptionData?.paymentId,
            },
          });
        });
      }
    } else {
      throw new BadRequestException(
        `Payment is not completed. Status: ${payment.status}`,
      );
    }

    return {
      message: 'Payment verified and completed successfully',
      status: payment.status,
      method: payment.method,
    };
  }
}
