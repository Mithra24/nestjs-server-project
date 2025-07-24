import { Body, Controller, Post } from '@nestjs/common';
import { SubscriptionDto } from './dto/promotions.dto';
import { PromotionsService } from './promotions.service';

@Controller('promotions')
export class PromotionsController {
    constructor(private readonly promotionServices:PromotionsService,
    ){}

    @Post('create')
    async promotionalSubscription(@Body() subscriptionDto:SubscriptionDto){
        return this.promotionServices.createUserSubscription(subscriptionDto);
    }

}
