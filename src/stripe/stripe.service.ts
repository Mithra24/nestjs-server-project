import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';

@Injectable()
export class StripeService {
  private static stripe: Stripe;
  private static webhookSecret: string;
  private readonly logger = new Logger(StripeService.name);

  constructor(private readonly configService: ConfigService) {
    const stripeSecretKey = this.configService.get<string>('STRIPE_SECRET_KEY');

    if (!stripeSecretKey) {
      this.logger.error(
        '⛔️ STRIPE_SECRET_KEY is not defined in the environment variables.',
      );
      throw new Error('STRIPE_SECRET_KEY is not defined');
    }

    const webhookSecret = this.configService.get<string>(
      'STRIPE_WEBHOOK_SECRET',
    );
    if (!webhookSecret) {
      this.logger.warn(
        '⚠️ STRIPE_WEBHOOK_SECRET is not defined in the environment variables. Webhooks will not be functional.',
      );
    } else {
      StripeService.webhookSecret = webhookSecret;
    }

    StripeService.stripe = new Stripe(stripeSecretKey);

    this.logger.log('✅ Stripe service initialized successfully.');
  }

  async createCustomer(email: string, name?: string): Promise<Stripe.Customer> {
    return await StripeService.stripe.customers.create({
      email,
      name,
    });
  }

  async createProduct(
    name: string,
    description?: string,
  ): Promise<Stripe.Product> {
    return await StripeService.stripe.products.create({
      name,
      description,
    });
  }

  async createPrice(
    productId: string,
    amount: number,
    currency: 'usd' | 'inr' | 'eur',
    interval: 'month' | 'year' | 'week' | 'day',
  ): Promise<Stripe.Price> {
    return await StripeService.stripe.prices.create({
      product: productId,
      unit_amount: amount,
      currency,
      recurring: {
        interval,
      },
    });
  }

  async createSubscription(
    customerId: string,
    priceId: string,
    paymentMethodId?: string,
    billingCycleAnchor?: number,
  ): Promise<Stripe.Subscription> {
    const subscriptionData: Stripe.SubscriptionCreateParams = {
      customer: customerId,
      items: [{ price: priceId }],
      payment_behavior: 'default_incomplete',
      billing_cycle_anchor: billingCycleAnchor,
      payment_settings: { save_default_payment_method: 'on_subscription' },
      expand: ['latest_invoice.payment_intent'],
    };

    if (paymentMethodId) {
      subscriptionData.default_payment_method = paymentMethodId;
    }

    return await StripeService.stripe.subscriptions.create(subscriptionData);
  }

  async retrieveSubscription(
    subscriptionId: string,
  ): Promise<Stripe.Subscription> {
    return await StripeService.stripe.subscriptions.retrieve(subscriptionId);
  }

  async cancelSubscription(
    subscriptionId: string,
  ): Promise<Stripe.Subscription> {
    return await StripeService.stripe.subscriptions.cancel(subscriptionId);
  }

  async updateSubscription(
    subscriptionId: string,
    updates: Stripe.SubscriptionUpdateParams,
  ): Promise<Stripe.Subscription> {
    return await StripeService.stripe.subscriptions.update(
      subscriptionId,
      updates,
    );
  }

  async createPaymentMethod(
    type: 'card',
    cardDetails: {
      number: string;
      exp_month: number;
      exp_year: number;
      cvc: string;
    },
  ): Promise<Stripe.PaymentMethod> {
    return await StripeService.stripe.paymentMethods.create({
      type,
      card: cardDetails,
    });
  }

  async attachPaymentMethodToCustomer(
    paymentMethodId: string,
    customerId: string,
  ): Promise<Stripe.PaymentMethod> {
    return await StripeService.stripe.paymentMethods.attach(paymentMethodId, {
      customer: customerId,
    });
  }

  constructWebhookEvent(payload: Buffer, signature: string): Stripe.Event {
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
    return StripeService.stripe.webhooks.constructEvent(
      payload,
      signature,
      StripeService.webhookSecret,
    );
  }
}
