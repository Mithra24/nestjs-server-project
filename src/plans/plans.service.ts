import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import {
  CreatePlansDto,
  DeletePlansDto,
  FetchCountryPlansDto,
  FetchPlansDto,
  UpdatePrevPlanDto,
} from './dto/app-plans.dto';
import { config } from 'dotenv';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class PlansService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  async createPlanServices(
    createPlansDto: CreatePlansDto,
    userId: string,
  ): Promise<{
    message: 'success' | 'failure';
  }> {
    const {
      projectId,
      planName,
      price,
      currency,
      trial,
      description,
      isGlobal,
      targetCountry,
    } = createPlansDto;

    if (!planName || !projectId || !price || !currency || !isGlobal) {
      throw new BadRequestException('Plan details are required');
    }

    const samePlans = await this.prisma.appPlans.findMany({
      where: {
        name: planName,
        projectId: projectId,
      },
      select: {
        id: true,
      },
    });

    if (samePlans && samePlans.length > 0) {
      throw new BadRequestException(
        'planName already exists for given projectId',
      );
    }

    const planData = await this.prisma.appPlans.create({
      data: {
        projectId: projectId,
        name: planName,
        price: price,
        description: description,
        currency: currency,
        trialPeriod: trial,
        createdBy: userId,
        isActive: true,
        isGlobal: isGlobal,
        targetCountry: targetCountry,
      },
    });
    if (planData) {
      return {
        message: 'success',
      };
    } else {
      throw new InternalServerErrorException('Something went wrong');
    }
  }

  async deletePlans(
    deletePlansDto: DeletePlansDto,
    userId: string,
  ): Promise<{
    message: ' Successfully Deleted!';
  }> {
    const { planId } = deletePlansDto;

    if (!planId) {
      throw new BadRequestException('project id and plan name are required');
    }

    const checkData = await this.prisma.appPlans.findMany({
      where: {
        id: planId,
        isActive: true,
      },
      select: {
        id: true,
      },
    });

    if (!checkData) {
      throw new BadRequestException('there is no data for this plan');
    }

    const planData = await this.prisma.appPlans.update({
      where: {
        id: planId,
        isActive: true,
      },
      data: {
        isActive: false,
        updatedAt: new Date(),
        updatedBy: userId,
      },
    });

    if (planData) {
      return {
        message: ' Successfully Deleted!',
      };
    } else {
      throw new InternalServerErrorException('Something went wrong');
    }
  }

  async fetchPlans(): Promise<{
    plans: {
      id: string;
      name: string;
      price: number;
      currency: string;
      isGlobal: boolean;
    }[];
  }> {
    const RevenueCatprojectId = this.configService.get<string>(
      'REVENUECAT_PROJECT_ID',
    );

    const project = await this.prisma.projects.findFirst({
      where: {
        revenueCatProjectId: RevenueCatprojectId,
      },
      select: {
        id: true,
      },
    });

    const projectId = project?.id;

    if (!projectId) {
      throw new BadRequestException('RevenueCat Project Id is not fetching');
    }

    const activePlans = await this.prisma.appPlans.findMany({
      where: {
        projectId: projectId,
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        price: true,
        currency: true,
        isGlobal: true,
      },
    });

    if (activePlans) {
      return {
        plans: activePlans,
      };
    } else {
      throw new InternalServerErrorException('something went wrong');
    }
  }

  async fetchCountryPlans(fetchCountryPlansDto: FetchCountryPlansDto): Promise<{
    plans: {
      id: string;
      name: string;
      price: number;
      currency: string;
      isGlobal: boolean;
    }[];
  }> {
    const { projectId, targetCountry } = fetchCountryPlansDto;

    const activePlans = await this.prisma.appPlans.findMany({
      where: {
        projectId: projectId,
        targetCountry: targetCountry,
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        price: true,
        currency: true,
        isGlobal: true,
      },
    });

    if (activePlans) {
      return {
        plans: activePlans,
      };
    } else {
      throw new InternalServerErrorException('something went wrong');
    }
  }

  async updatePreviousPlan(
    updatePrevPlanDto: UpdatePrevPlanDto,
    userId: string,
  ): Promise<{ message: string }> {
    const { planId, planName, price, currency, description, trial } =
      updatePrevPlanDto;

    const existingPlan = await this.prisma.appPlans.findFirst({
      where: {
        id: planId,
        isActive: true,
      },
      select: {
        projectId: true,
        name: true,
        description: true,
        price: true,
        currency: true,
        trialPeriod: true,
      },
    });

    if (!existingPlan) {
      throw new BadRequestException('planId not exists');
    } else if (
      existingPlan &&
      (planName !== existingPlan.name ||
        price !== existingPlan.price ||
        currency !== existingPlan.currency ||
        trial !== existingPlan.trialPeriod ||
        description !== existingPlan.description)
    ) {
      await this.prisma.$transaction(async () => {
        await Promise.all([
          this.prisma.appPlans.update({
            where: {
              id: planId,
              isActive: true,
            },
            data: {
              isActive: false,
              updatedAt: new Date(),
              updatedBy: userId,
            },
          }),
          this.prisma.appPlans.create({
            data: {
              projectId: existingPlan.projectId,
              name: planName ? planName : existingPlan.name,
              price: price ? price : existingPlan.price,
              currency: currency ? currency : existingPlan.currency,
              description: description ? description : existingPlan.description,
              trialPeriod: trial ? trial : existingPlan.trialPeriod,
              isActive: true,
              createdBy: userId,
            },
          }),
        ]);
      });

      return {
        message: 'Update success',
      };
    } else {
      throw new InternalServerErrorException('something went wrong');
    }
  }
}
