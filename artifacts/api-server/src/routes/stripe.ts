import { Router, type IRouter } from 'express';
import { stripeStorage } from '../lib/stripeStorage';
import { stripeService } from '../lib/stripeService';
import { getStripePublishableKey } from '../lib/stripeClient';
import { requireAuth } from '../middlewares/requireAuth';

const router: IRouter = Router();

router.get('/stripe/publishable-key', async (_req, res) => {
  try {
    const key = await getStripePublishableKey();
    res.json({ publishableKey: key });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to get publishable key' });
  }
});

router.get('/stripe/subscription', requireAuth, async (req, res) => {
  try {
    const clerkId = (req as any).userId as string;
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
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to get subscription' });
  }
});

router.post('/stripe/checkout', requireAuth, async (req, res) => {
  try {
    const clerkId = (req as any).userId as string;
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
      `${baseUrl}/pricing?success=true`,
      `${baseUrl}/pricing?canceled=true`
    );

    res.json({ url: session.url });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to create checkout session' });
  }
});

router.post('/stripe/portal', requireAuth, async (req, res) => {
  try {
    const clerkId = (req as any).userId as string;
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
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to create portal session' });
  }
});

router.get('/stripe/products-with-prices', async (_req, res) => {
  try {
    const rows = await stripeStorage.listProductsWithPrices();

    const productsMap = new Map();
    for (const row of rows as any[]) {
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
        productsMap.get(row.product_id).prices.push({
          id: row.price_id,
          unit_amount: row.unit_amount,
          currency: row.currency,
          recurring: row.recurring,
          active: row.price_active,
        });
      }
    }

    res.json({ data: Array.from(productsMap.values()) });
  } catch (err: any) {
    res.json({ data: [] });
  }
});

router.post('/stripe/sync-subscription', requireAuth, async (req, res) => {
  try {
    const clerkId = (req as any).userId as string;
    const user = await stripeStorage.getUserByClerkId(clerkId);

    if (!user?.stripeCustomerId) {
      return res.json({ status: 'free' });
    }

    const activeSub = await stripeStorage.getActiveSubscriptionForCustomer(user.stripeCustomerId);

    const newStatus = activeSub ? 'pro' : 'free';
    const subId = activeSub ? (activeSub as any).id : null;

    if (user.subscriptionStatus !== newStatus || user.stripeSubscriptionId !== subId) {
      await stripeStorage.updateUserStripeInfo(clerkId, {
        subscriptionStatus: newStatus,
        stripeSubscriptionId: subId,
      });
    }

    res.json({ status: newStatus });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to sync subscription' });
  }
});

export default router;
