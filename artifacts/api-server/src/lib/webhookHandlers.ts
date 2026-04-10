import { getStripeSync } from './stripeClient';
import { stripeStorage } from './stripeStorage';
import { logger } from './logger';

interface StripeWebhookEvent {
  type: string;
  data: {
    object: Record<string, unknown>;
  };
}

export class WebhookHandlers {
  static async processWebhook(payload: Buffer, signature: string): Promise<void> {
    if (!Buffer.isBuffer(payload)) {
      throw new Error(
        'STRIPE WEBHOOK ERROR: Payload must be a Buffer. ' +
        'Received type: ' + typeof payload + '. ' +
        'This usually means express.json() parsed the body before reaching this handler. ' +
        'FIX: Ensure webhook route is registered BEFORE app.use(express.json()).'
      );
    }

    const sync = await getStripeSync();
    await sync.processWebhook(payload, signature);

    try {
      const event = JSON.parse(payload.toString());
      await WebhookHandlers.handleSubscriptionEvent(event);
    } catch (err) {
      logger.error({ err }, 'Failed to parse webhook payload for subscription handling');
    }
  }

  private static async handleSubscriptionEvent(event: StripeWebhookEvent): Promise<void> {
    const subscriptionEvents = [
      'customer.subscription.created',
      'customer.subscription.updated',
      'customer.subscription.deleted',
      'invoice.payment_failed',
    ];

    if (!subscriptionEvents.includes(event.type)) {
      return;
    }

    try {
      let customerId: string | undefined;
      let subscriptionId: string | undefined;
      let subscriptionStatus: string | undefined;

      if (event.type === 'invoice.payment_failed') {
        const invoice = event.data.object as Record<string, unknown>;
        const customerField = invoice.customer;
        customerId = typeof customerField === 'string' ? customerField : (customerField as Record<string, string>)?.id;
        const subField = invoice.subscription;
        subscriptionId = typeof subField === 'string' ? subField : (subField as Record<string, string>)?.id;
        subscriptionStatus = 'past_due';
      } else {
        const subscription = event.data.object as Record<string, unknown>;
        const customerField = subscription.customer;
        customerId = typeof customerField === 'string' ? customerField : (customerField as Record<string, string>)?.id;
        subscriptionId = subscription.id as string;

        const stripeStatus = subscription.status as string;
        if (stripeStatus === 'active' || stripeStatus === 'trialing') {
          subscriptionStatus = 'pro';
        } else if (stripeStatus === 'canceled' || stripeStatus === 'unpaid' || stripeStatus === 'incomplete_expired') {
          subscriptionStatus = 'free';
          subscriptionId = undefined;
        } else {
          subscriptionStatus = stripeStatus;
        }
      }

      if (!customerId) {
        return;
      }

      const user = await stripeStorage.getUserByStripeCustomerId(customerId);
      if (!user) {
        logger.warn({ customerId, eventType: event.type }, 'No user found for Stripe customer');
        return;
      }

      await stripeStorage.updateUserStripeInfo(user.clerkId, {
        subscriptionStatus,
        stripeSubscriptionId: subscriptionId ?? null,
      });

      logger.info({
        clerkId: user.clerkId,
        eventType: event.type,
        subscriptionStatus,
      }, 'Updated user subscription status from webhook');
    } catch (err) {
      logger.error({ err, eventType: event.type }, 'Failed to handle subscription event');
    }
  }
}
