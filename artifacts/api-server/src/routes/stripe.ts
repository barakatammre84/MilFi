import { Router, type IRouter } from 'express';
import { stripeStorage } from '../lib/stripeStorage';
import { stripeService } from '../lib/stripeService';
import { getStripePublishableKey } from '../lib/stripeClient';
import { requireAuth, type AuthenticatedRequest } from '../middlewares/requireAuth';

interface ProductRow {
  product_id: string;
  product_name: string;
  product_description: string | null;
  product_active: boolean;
  price_id: string | null;
  unit_amount: number | null;
  currency: string | null;
  recurring: Record<string, unknown> | null;
  price_active: boolean | null;
}

interface SubscriptionRow {
  id: string;
  status: string;
  customer: string;
}

const router: IRouter = Router();

router.get('/stripe/publishable-key', async (_req, res) => {
  try {
    const key = await getStripePublishableKey();
    res.json({ publishableKey: key });
  } catch {
    res.status(500).json({ error: 'Failed to get publishable key' });
  }
});

router.get('/stripe/subscription', requireAuth, async (req, res) => {
  try {
    const clerkId = (req as AuthenticatedRequest).userId;
    const user = await stripeStorage.getUserByClerkId(clerkId);
    if (!user?.stripeCustomerId) {
      return res.json({ subscription: null, status: user?.subscriptionStatus ?? 'free' });
    }

    const subscription = user.stripeSubscriptionId
      ? await stripeStorage.getSubscription(user.stripeSubscriptionId)
      : null;

    res.json({
      subscription,
      status: user.subscriptionStatus ?? 'free',
    });
  } catch {
    res.status(500).json({ error: 'Failed to get subscription' });
  }
});

router.post('/stripe/create-checkout-session', requireAuth, async (req, res) => {
  try {
    const clerkId = (req as AuthenticatedRequest).userId;
    const user = await stripeStorage.getUserByClerkId(clerkId);
    const { priceId } = req.body;

    if (!priceId || typeof priceId !== 'string') {
      return res.status(400).json({ error: 'priceId is required' });
    }

    const price = await stripeStorage.getPrice(priceId);
    if (!price) {
      return res.status(400).json({ error: 'Invalid price' });
    }

    if (!user) {
      return res.status(400).json({ error: 'User profile required before subscribing' });
    }

    let customerId = user.stripeCustomerId;
    if (!customerId) {
      const customer = await stripeService.createCustomer(
        req.body.email || `${clerkId}@milfi.app`,
        clerkId
      );
      await stripeStorage.updateUserStripeInfo(clerkId, { stripeCustomerId: customer.id });
      customerId = customer.id;
    }

    const domain = process.env.REPLIT_DOMAINS?.split(',')[0] || req.get('host') || '';
    const baseUrl = `https://${domain}`;

    const session = await stripeService.createCheckoutSession(
      customerId,
      priceId,
      `${baseUrl}/success`,
      `${baseUrl}/cancel`
    );

    res.json({ url: session.url });
  } catch {
    res.status(500).json({ error: 'Failed to create checkout session' });
  }
});

router.post('/stripe/portal', requireAuth, async (req, res) => {
  try {
    const clerkId = (req as AuthenticatedRequest).userId;
    const user = await stripeStorage.getUserByClerkId(clerkId);

    if (!user?.stripeCustomerId) {
      return res.status(400).json({ error: 'No Stripe customer found' });
    }

    const domain = process.env.REPLIT_DOMAINS?.split(',')[0] || req.get('host') || '';
    const returnUrl = `https://${domain}/dashboard`;

    const session = await stripeService.createCustomerPortalSession(
      user.stripeCustomerId,
      returnUrl
    );

    res.json({ url: session.url });
  } catch {
    res.status(500).json({ error: 'Failed to create portal session' });
  }
});

router.get('/stripe/products-with-prices', async (_req, res) => {
  try {
    const rows = await stripeStorage.listProductsWithPrices();

    const productsMap = new Map<string, {
      id: string;
      name: string;
      description: string | null;
      active: boolean;
      prices: { id: string; unit_amount: number | null; currency: string | null; recurring: Record<string, unknown> | null; active: boolean | null }[];
    }>();

    for (const row of rows as ProductRow[]) {
      if (!productsMap.has(row.product_id)) {
        productsMap.set(row.product_id, {
          id: row.product_id,
          name: row.product_name,
          description: row.product_description,
          active: row.product_active,
          prices: []
        });
      }
      if (row.price_id) {
        productsMap.get(row.product_id)!.prices.push({
          id: row.price_id,
          unit_amount: row.unit_amount,
          currency: row.currency,
          recurring: row.recurring,
          active: row.price_active,
        });
      }
    }

    res.json({ data: Array.from(productsMap.values()) });
  } catch {
    res.status(500).json({ error: 'Failed to load products' });
  }
});

router.post('/stripe/sync-subscription', requireAuth, async (req, res) => {
  try {
    const clerkId = (req as AuthenticatedRequest).userId;
    const user = await stripeStorage.getUserByClerkId(clerkId);

    if (!user?.stripeCustomerId) {
      return res.json({ status: 'free' });
    }

    const activeSub = await stripeStorage.getActiveSubscriptionForCustomer(user.stripeCustomerId) as SubscriptionRow | null;

    const newStatus = activeSub ? 'pro' : 'free';
    const subId = activeSub ? activeSub.id : null;

    if (user.subscriptionStatus !== newStatus || user.stripeSubscriptionId !== subId) {
      await stripeStorage.updateUserStripeInfo(clerkId, {
        subscriptionStatus: newStatus,
        stripeSubscriptionId: subId,
      });
    }

    res.json({ status: newStatus });
  } catch {
    res.status(500).json({ error: 'Failed to sync subscription' });
  }
});

export default router;
