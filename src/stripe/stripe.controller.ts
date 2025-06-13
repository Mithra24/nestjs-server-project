import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  Delete,
  Put,
} from '@nestjs/common';
import { StripeService } from './stripe.service';

interface CreateSubscriptionDto {
  customerEmail: string;
  customerName?: string;
  productName: string;
  productDescription?: string;
  amount: number;
  currency: 'usd' | 'inr' | 'eur';
  interval: 'month' | 'year' | 'week' | 'day';
  paymentMethodId?: string;
}

interface CreateCustomerDto {
  email: string;
  name?: string;
}

interface CreateProductDto {
  name: string;
  description?: string;
}

interface CreatePriceDto {
  productId: string;
  amount: number;
  currency: 'usd' | 'inr' | 'eur';
  interval: 'month' | 'year' | 'week' | 'day';
}

@Controller('stripe')
export class StripeController {
  constructor(private readonly stripeService: StripeService) {}

  @Post('customers')
  async createCustomer(@Body() createCustomerDto: CreateCustomerDto) {
    try {
      const customer = await this.stripeService.createCustomer(
        createCustomerDto.email,
        createCustomerDto.name,
      );
      return {
        success: true,
        data: customer,
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  @Post('products')
  async createProduct(@Body() createProductDto: CreateProductDto) {
    try {
      const product = await this.stripeService.createProduct(
        createProductDto.name,
        createProductDto.description,
      );
      return {
        success: true,
        data: product,
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  @Post('prices')
  async createPrice(@Body() createPriceDto: CreatePriceDto) {
    try {
      const price = await this.stripeService.createPrice(
        createPriceDto.productId,
        createPriceDto.amount,
        createPriceDto.currency,
        createPriceDto.interval,
      );
      return {
        success: true,
        data: price,
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  @Post('subscriptions')
  async createSubscription(
    @Body() createSubscriptionDto: CreateSubscriptionDto,
  ) {
    try {
      // Create customer
      const customer = await this.stripeService.createCustomer(
        createSubscriptionDto.customerEmail,
        createSubscriptionDto.customerName,
      );

      // Create product
      const product = await this.stripeService.createProduct(
        createSubscriptionDto.productName,
        createSubscriptionDto.productDescription,
      );

      // Create price
      const price = await this.stripeService.createPrice(
        product.id,
        createSubscriptionDto.amount,
        createSubscriptionDto.currency,
        createSubscriptionDto.interval,
      );

      // Create subscription
      const subscription = await this.stripeService.createSubscription(
        customer.id,
        price.id,
        createSubscriptionDto.paymentMethodId,
      );

      return {
        success: true,
        data: {
          subscription,
          customer,
          product,
          price,
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  @Get('subscriptions/:id')
  async getSubscription(@Param('id') subscriptionId: string) {
    try {
      const subscription =
        await this.stripeService.retrieveSubscription(subscriptionId);
      return {
        success: true,
        data: subscription,
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  @Delete('subscriptions/:id')
  async cancelSubscription(@Param('id') subscriptionId: string) {
    try {
      const subscription =
        await this.stripeService.cancelSubscription(subscriptionId);
      return {
        success: true,
        data: subscription,
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  @Put('subscriptions/:id')
  async updateSubscription(
    @Param('id') subscriptionId: string,
    @Body() updates: any,
  ) {
    try {
      const subscription = await this.stripeService.updateSubscription(
        subscriptionId,
        updates,
      );
      return {
        success: true,
        data: subscription,
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }
}
