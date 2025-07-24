import {
  BadGatewayException,
  BadRequestException,
  Injectable,
} from '@nestjs/common';
import { SubscriptionDto } from './dto/promotions.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { isSubscription } from 'rxjs/internal/Subscription';

@Injectable()
export class PromotionsService {
  constructor(private readonly prisma: PrismaService) {}

  async createUserSubscription(subscriptionDto: SubscriptionDto) {
    const { email, amount, currency, planId } = subscriptionDto;

    if (!email || !amount || !currency || !planId) {
      throw new BadRequestException('the details are required');
    }

    const existsUser = await this.prisma.user.findFirst({
      where: {
        email: email,
      },
      select: {
        id: true,
      },
    });

    if (existsUser) {
        const checkSubscription = await this.prisma.userSubscriptionChannel.findFirst({     // checking whether the user has a subscription or not
            where:{
                userId:existsUser.id
            },
            select:{
                isSubscriptionActive:true
            }
        })
        if(checkSubscription?.isSubscriptionActive){
            throw new BadRequestException('user has a subscription');
        }

        else{
            // make subscription and connect it to the existing user
        }
      
    } else {
      console.log(`user not subscribed`);

      // create a user and connnect subscription to the user
    }
  }
}
