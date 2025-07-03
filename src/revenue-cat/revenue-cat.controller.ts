import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Patch,
  Post,
  Req,
} from '@nestjs/common';
import { RevenueCatService } from './revenue-cat.service';
import {
  CreateRevenueCatDto,
  DeleteRevenueCatDto,
  GetSubscriptionIdDto,
  ListOfProjectsDto,
} from './dto/revenue-cat.dto';
import { Request } from 'express';
import { UserIdService } from 'src/auth/core/user-id.services';

@Controller('revenue-cat')
export class RevenueCatController {
  constructor(
    private readonly revenueCatServices: RevenueCatService,
    private readonly userIdServices: UserIdService,
  ) {}

  @Post('create')
  async createRevenuecatUser(
    @Req() req: Request,
    @Body() CreateRevenueCatDto: CreateRevenueCatDto,
  ) {
    const userId = await this.userIdServices.extractUserId(req);
    if (userId) {
      return this.revenueCatServices.createRevenueCatUser(
        CreateRevenueCatDto,
        userId,
      );
    } else {
      throw new BadRequestException('something went wrong');
    }
  }

  @Delete('delete')
  async deleteRevenueCatUser(
    @Req() req: Request,
    @Body() deleteRevenueCatDto: DeleteRevenueCatDto,
  ) {
    return this.revenueCatServices.deleteRevenueCatUser(deleteRevenueCatDto);
  }

  // @Get('subscriptions')
  // getSubscriptions(@Body() appUserId: string) {
  //   return this.revenueCatServices.getSubscriptions(appUserId);
  // }

  @Get('projects')
  getAllProjects(@Body() listOfProjectsDto: ListOfProjectsDto) {
    return;
  }

  @Get('subscription')
  async getSubscriptionId(
    @Req() req: Request,
    @Body() getSubscriptionIdDto: GetSubscriptionIdDto,
  ) {
    const userId = this.userIdServices.extractUserId(req);
    if (userId) {
      return this.revenueCatServices.getCustomerSubscriptionId(
        getSubscriptionIdDto,
        userId,
      );
    } else {
      throw new BadRequestException('something wennt wrong');
    }
  }
}
