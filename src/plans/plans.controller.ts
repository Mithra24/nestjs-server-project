import {
  Body,
  Controller,
  Delete,
  Get,
  InternalServerErrorException,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import {
  CreatePlansDto,
  DeletePlansDto,
  FetchCountryPlansDto,
  FetchPlansDto,
  UpdatePrevPlanDto,
} from './dto/app-plans.dto';
import { PlansService } from './plans.service';
import { UserIdService } from 'src/auth/core/user-id.services';
import { Request, RequestHandler } from 'express';

@Controller('plans')
export class PlansController {
  constructor(
    private readonly planServices: PlansService,
    private readonly userIdService: UserIdService,
  ) {}

  @Post('create')
  async CreateAppPlans(
    @Req() req: Request,
    @Body() createPlansDto: CreatePlansDto,
  ) {
    const userId = await this.userIdService.extractUserId(req);

    if (userId) {
      return this.planServices.createPlanServices(createPlansDto, userId);
    } else {
      throw new InternalServerErrorException('Something went wrong');
    }
  }

  @Delete('delete')
  async deleteAppPlans(
    @Req() req: Request,
    @Body() deletePlansDto: DeletePlansDto,
  ) {
    const userId = await this.userIdService.extractUserId(req);

    if (userId) {
      return this.planServices.deletePlans(deletePlansDto, userId);
    } else {
      throw new InternalServerErrorException('something went wrong');
    }
  }
  @Get('fetch')
  async fetchAllPlan(@Query() fetchPlansDto: FetchPlansDto) {
    return this.planServices.fetchPlans(fetchPlansDto);
  }

  @Get('fetch-country')
  async fetchCountrySpecificPlan(@Query() fetchCountryPlansDto: FetchCountryPlansDto) {
    return this.planServices.fetchCountryPlans(fetchCountryPlansDto);
  }

  @Post('update')
  async updatePreviousPlan(
    @Req() req: Request,
    @Body() updatePrevPlanDto: UpdatePrevPlanDto,
  ) {
    const userId = await this.userIdService.extractUserId(req);

    if (userId) {
      return this.planServices.updatePreviousPlan(updatePrevPlanDto, userId);
    } else {
      throw new InternalServerErrorException('something went wrong');
    }
  }
}
