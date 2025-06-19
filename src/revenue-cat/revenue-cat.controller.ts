import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Patch,
  Post,
  Req,
} from '@nestjs/common';
import { RevenueCatService } from './revenue-cat.service';
import {
  CreateRevenueCatDto,
  DeleteRevenueCatDto,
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
}
