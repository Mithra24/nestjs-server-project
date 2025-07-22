import {
  BadRequestException,
  ConflictException,
  HttpException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import {
  CreateRevenueCatDto,
  DeleteRevenueCatDto,
  GetSubscriptionIdDto,
} from './dto/revenue-cat.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import axios from 'axios';
import { ConfigService } from '@nestjs/config';

interface apiData {
  items: [
    {
      auto_renewal_status: string;
      current_period_ends_at: number;
      current_period_starts_at: number;
      product_id: string;
      status: string;
      id: string;
      store: string;
      store_subscription_identifier: string;
      total_revenue_in_usd: {
        commission: number;
        currency: string;
        gross: number;
        proceeds: number;
        tax: number;
      };
    },
  ];
}

@Injectable()
export class RevenueCatService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  private revenuecatApi = this.config.get<string>('REVENUECAT_API_KEY');

  async createRevenueCatUser(
    createRevenueCatDto: CreateRevenueCatDto,
    userId: string,
  ): Promise<{ message: 'created successfully' }> {
    const { revenueCatUserId, carriesSubscription } = createRevenueCatDto;

    if (!revenueCatUserId || !carriesSubscription) {
      throw new BadRequestException(
        'revenueCatUserId or carriesSubscription is invalid ',
      );
    }

    const revenuecatExistingRecord =
      await this.prisma.userRevenueCatRelationships.findMany({
        where: {
          customerId: revenueCatUserId,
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
        customerId: revenueCatUserId,
        carriesSubscription: carriesSubscription,
        isDeregistered: false,
      },
    });

    if (newRecord) {
      return {
        message: `created successfully`,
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
        isDeregistered: false,
      },
      select: {
        customerId: true,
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

  async getCustomerSubscriptionId(
    getSubscriptionIdDto: GetSubscriptionIdDto,
    userId: string,
  ): Promise<{
    isSubscriptionActive: boolean;
    subscriptionSource: string;
    subscriptionValidTill?: Date;
  }> {
    const { appBundleId } = getSubscriptionIdDto;

    if (!appBundleId) {
      throw new BadRequestException('project id and customer id are required ');
    }

    const [project, customer] = await Promise.all([
      this.prisma.projects.findFirst({
        where: {
          bundleId: appBundleId,
        },
        select: {
          revenueCatProjectId: true,
        },
      }),
      this.prisma.userRevenueCatRelationships.findFirst({
        where: {
          userId: userId,
        },
        select: {
          customerId: true,
          id: true,
        },
      }),
    ]);

    if (!project || !customer) {
      throw new InternalServerErrorException(
        'The user is not registered as a revenueCatUser',
      );
    }

    const checkSubscriptionData =
      await this.prisma.userRevenueCatSubscriptionData.findFirst({
        where: {
          userRevenueCatRelationshipId: customer?.id,
          currentPeriodEndsAt: {
            gte: new Date(),
          },
        },
        select: {
          id: true,
          currentPeriodEndsAt: true,
          store: true,
        },
      });

    if (checkSubscriptionData) {
      return {
        isSubscriptionActive: true,
        subscriptionSource: checkSubscriptionData?.store,
        subscriptionValidTill: checkSubscriptionData?.currentPeriodEndsAt,
      };
    } else {
      const url = `https://api.revenuecat.com/v2/projects/${project?.revenueCatProjectId}/customers/${customer.customerId}/subscriptions`;

      try {
        const response = await axios.get(url, {
          headers: {
            Authorization: `Bearer ${this.revenuecatApi}`,
            'Content-Type': 'application/json',
          },
        });

        if (response) {
          this.updateRevenueCatData(response.data, customer.id);
          const Data = response.data.items[0];
          return {
            isSubscriptionActive: Data.status === 'active' ? true : false,
            subscriptionSource: Data.store,
            subscriptionValidTill: Data.current_period_ends_at,
          };
        } else {
          throw new InternalServerErrorException('something went wrong');
        }
      } catch (error) {
        throw new InternalServerErrorException(
          `Status code is ${error.response.status} and message is ${error.response.message}`,
        );
      }
    }
  }

  private async updateRevenueCatData(
    Data: apiData,
    UserRevenueCatRelationshipsId: string,
  ) {
    const apiData = Data.items[0];

    const startingDate = new Date(apiData.current_period_starts_at);
    const endingDate = new Date(apiData.current_period_ends_at);

    const completeSubscriptionData =
      await this.prisma.userRevenueCatSubscriptionData.create({
        data: {
          subscriptionId: apiData.id,
          autoRenewalStatus: apiData.auto_renewal_status,
          productId: apiData.product_id,
          status: apiData.status,
          store: apiData.store,
          storeSubscriptionIdentifier: apiData.store_subscription_identifier,
          currentPeriodEndsAt: endingDate,
          currentPeriodStartsAt: startingDate,
          UserRevenueCatRelationships: {
            connect: { id: UserRevenueCatRelationshipsId },
          },
          UserRevenueCatRevenueData: {
            create: {
              commission: apiData.total_revenue_in_usd.commission,
              currency: apiData.total_revenue_in_usd.currency,
              gross: apiData.total_revenue_in_usd.proceeds,
              proceeds: apiData.total_revenue_in_usd.proceeds,
              tax: apiData.total_revenue_in_usd.tax,
            },
          },
        },
      });

    if (completeSubscriptionData) {
      return {
        message: 'revenuecat subscription data successfully created in db',
      };
    } else {
      throw new InternalServerErrorException('something went wrong');
    }
  }


async getProductPriceAndCurrency(productIdentifie: string):Promise<any> {
  const projectId = this.config.get<string>('REVENUECAT_PROJECT_ID');
  const productIdentifier = this.config.get<string>('REVENUECAT_PRODUCT_ID');
  const apiKey = this.revenuecatApi;

  if (!projectId || !apiKey) {
    throw new Error('Missing RevenueCat project ID or API key');
  }
  console.log(`product identifier is ${productIdentifier}`);
  if (!productIdentifier) {
    throw new Error(`Invalid productIdentifier: ${productIdentifier}`);
  }

  const url = `https://api.revenuecat.com/v2/projects/${projectId}/products/${productIdentifier}`;

  console.log(`🔍 Fetching product:`);
  console.log(`→ URL: ${url}`);
  console.log(`→ Identifier: ${productIdentifier}`);

  try {
    const response = await axios.get(url, {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
    });

    const data = JSON.stringify(response.data, null, 2);

    if(data){
      console.log(`data got from the response is: ${data}`);
      return data;
    }
    // const attr = data?.attributes;

    // if (!attr) {
    //   console.error('⚠️ Response received but missing "attributes":', response.data);
    //   throw new Error(`Product data missing for identifier: ${productIdentifier}`);
    // }

    // return {
    //   identifier: data.id,
    //   storeIdentifier: attr.store_identifier,
    //   name: attr.name || attr.display_name,
    //   price: attr.price,
    //   priceString: attr.price_string,
    //   currency: attr.currency,
    //   duration: attr.duration || 'non-subscription',
    //   trial: attr.trial_duration || null,
    //   store: attr.store,
    // };
    // const data = response.data?.data;
    // if (!data) {
    //   throw new Error(`No product data for identifier: ${productIdentifier}`);
    // }

    // const subscription = data.subscription || {};
    // return {
    //   identifier: data.id,
    //   storeIdentifier: data.store_identifier,
    //   name: data.display_name || 'N/A',
    //   price: data.price || 'N/A', // Only present in some contexts
    //   priceString: data.price_string || 'N/A', // Same as above
    //   currency: data.currency || 'N/A',
    //   duration: subscription.duration || 'non-subscription',
    //   trial: subscription.trial_duration || null,
    //   store: data.store || 'unknown',
    // };
  } catch (err: any) {
    const errorDetails = err.response?.data || err.message || err;
    console.error('❌ Error fetching product from RevenueCat:', errorDetails);

    throw new Error(
      `Failed to fetch product "${productIdentifier}" from RevenueCat: ${JSON.stringify(errorDetails)}`
    );
  }
}

}
