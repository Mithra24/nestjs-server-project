import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import {
  CreatePlansDto,
  DeletePlansDto,
  FetchPlansDto,
  UpdatePrevPlanDto,
} from './dto/app-plans.dto';

@Injectable()
export class PlansService {
  constructor(private readonly prisma: PrismaService) {}

  async createPlanServices(
    createPlansDto: CreatePlansDto,
    userId: string,
  ): Promise<{
    message: 'success' | 'failure';
  }> {
    const { projectId, planName, price, currency, trial, description } =
      createPlansDto;

    if (!planName || !projectId || !price || !currency) {
      throw new BadRequestException('Plan name and ProjectId are required');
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
      throw new BadRequestException('there is no data');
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

  async fetchPlans(fetchPlansDto: FetchPlansDto): Promise<{
    plans: {
      id: string;
      name: string;
      price: number;
      currency: string;
    }[];
  }> {
    const { projectId } = fetchPlansDto;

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
  ): Promise<{ message: 'Update success' }> {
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
      return {
        message: 'Update success',
      };
    }
  }
}
