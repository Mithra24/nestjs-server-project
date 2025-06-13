import { Controller, Post, Body, Headers, RawBodyRequest, Req } from '@nestjs/common';
import { StripeService } from './stripe.service';
import Stripe from 'stripe';

@Controller('stripe/webhook')
export class WebhookController {
  constructor(private readonly stripeService: StripeService) {}
// Common webhook events you should handle
private readonly webhookEvents = [
  'customer.subscription.created',
  'customer.subscription.updated', 
  'customer.subscription.deleted',
  'invoice.payment_succeeded',
  'invoice.payment_failed',
  'invoice.upcoming',
  'customer.subscription.trial_will_end',
  'payment_method.attached',
  'customer.updated'
];
  @Post()
  async handleWebhook(
    @Req() req: RawBodyRequest<Request>,
    @Headers('stripe-signature') signature: string,
  ) {
    try {
      if (!req.rawBody) {
        throw new Error('Missing rawBody in request');
      }
      const event = this.stripeService.constructWebhookEvent(
        req.rawBody,
        signature,
      );

      switch (event.type) {
        case 'customer.subscription.created':
          await this.handleSubscriptionCreated(event.data.object as Stripe.Subscription);
          break;
        case 'invoice.payment_succeeded':
          await this.handlePaymentSucceeded(event.data.object as Stripe.Invoice);
          break;
        case 'invoice.payment_failed':
          await this.handlePaymentFailed(event.data.object as Stripe.Invoice);
          break;
        case 'customer.subscription.deleted':
          await this.handleSubscriptionCanceled(event.data.object as Stripe.Subscription);
          break;
        default:
          console.log(`Unhandled event type: ${event.type}`);
      }

      return { received: true };
    } catch (error) {
      console.error('Webhook error:', error);
      return { error: error.message };
    }
  }

  private async handleSubscriptionCreated(subscription: Stripe.Subscription) {
    // Update your database with subscription details
    console.log('Subscription created:', subscription.id);
  }

  private async handlePaymentSucceeded(invoice: Stripe.Invoice) {
    // Update subscription status, extend access period
    if ('subscription' in invoice && invoice.subscription) {
      console.log('Payment succeeded for subscription:', invoice.subscription);
    } else {
      console.log('Payment succeeded for invoice:', invoice.id);
    }
  }

  private async handlePaymentFailed(invoice: Stripe.Invoice) {
    // Notify customer, implement retry logic, or suspend access
    const subscriptionId = (invoice as any).subscription ?? invoice.id;
    console.log('Payment failed for:', subscriptionId);
  }

  private async handleSubscriptionCanceled(subscription: Stripe.Subscription) {
    // Revoke access, send confirmation email
    console.log('Subscription canceled:', subscription.id);
  }
}