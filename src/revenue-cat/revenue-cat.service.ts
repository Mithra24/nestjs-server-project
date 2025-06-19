import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import {
  CreateRevenueCatDto,
  DeleteRevenueCatDto,
} from './dto/revenue-cat.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { time } from 'console';

@Injectable()
export class RevenueCatService {
  constructor(private readonly prisma: PrismaService) {}

  async createRevenueCatUser(
    createRevenueCatDto: CreateRevenueCatDto,
    userId: string,
  ): Promise<{ message: 'created successfully' }> {
    const { revenueCatUserId, carriesSubscription } = createRevenueCatDto;

    if (!revenueCatUserId) {
      throw new BadRequestException(
        'revenueCatUserId or carriesSubscription is invalid ',
      );
    }

    const revenuecatExistingRecord =
      await this.prisma.userRevenueCatRelationships.findMany({
        where: {
          revenueCatUserId: revenueCatUserId,
          carriesSubscription: carriesSubscription,
        },
        select: {
          id: true,
        },
      });

    if (revenuecatExistingRecord && revenuecatExistingRecord.length > 0) {
      throw new ConflictException('multiple records with same name');
    }

    const newRecord = await this.prisma.userRevenueCatRelationships.create({
      data: {
        userId: userId,
        revenueCatUserId: revenueCatUserId,
        carriesSubscription: carriesSubscription,
        isDeregistered: false,
      },
    });

    if (newRecord) {
      return {
        message: 'created successfully',
      };
    } else {
      throw new InternalServerErrorException('something went wrong');
    }
  }

  async deleteRevenueCatUser(
    deleteRevenueCatDto: DeleteRevenueCatDto,
    
  ): Promise<{ message: 'deleted successfully!' }> {
    const { revenueCatId } = deleteRevenueCatDto;


    if (!revenueCatId) {
      throw new BadRequestException('id is not valid');
    }

    const checkId = await this.prisma.userRevenueCatRelationships.findFirst({
      where: {
        id: revenueCatId,
        isDeregistered:false
      },
      select: {
        revenueCatUserId: true,
      },
    });

    if (!checkId) {
      throw new BadRequestException('id is not exists');
    }
    const deleteData = await this.prisma.userRevenueCatRelationships.update({
      where: {
        id: revenueCatId,
      },
      data: {
        isDeregistered: true,
        updatedAt: new Date(),
      },
    });

    if (deleteData) {
      return {
        message: 'deleted successfully!',
      };
    } else {
      throw new InternalServerErrorException('something went wrong');
    }
  }
}
