import { getUncachableStripeClient } from '../lib/stripeClient';

async function createProducts() {
  try {
    const stripe = await getUncachableStripeClient();

    const existingProducts = await stripe.products.search({
      query: "name:'MilFi Pro' AND active:'true'"
    });

    if (existingProducts.data.length > 0) {
      const product = existingProducts.data[0];
      const prices = await stripe.prices.list({ product: product.id, active: true });
      process.stdout.write(`MilFi Pro already exists (${product.id})\n`);
      for (const p of prices.data) {
        const interval = (p.recurring as any)?.interval || 'one-time';
        process.stdout.write(`  Price: $${(p.unit_amount || 0) / 100}/${interval} (${p.id})\n`);
      }
      return;
    }

    const proProduct = await stripe.products.create({
      name: 'MilFi Pro',
      description: 'Unlock LES Decoder, Deployment Savings Optimizer, SCRA Monitor, and Retirement Planner',
    });
    process.stdout.write(`Created product: ${proProduct.name} (${proProduct.id})\n`);

    const monthlyPrice = await stripe.prices.create({
      product: proProduct.id,
      unit_amount: 999,
      currency: 'usd',
      recurring: {
        interval: 'month',
      },
    });
    process.stdout.write(`Created monthly price: $9.99/month (${monthlyPrice.id})\n`);

    const yearlyPrice = await stripe.prices.create({
      product: proProduct.id,
      unit_amount: 9990,
      currency: 'usd',
      recurring: {
        interval: 'year',
      },
    });
    process.stdout.write(`Created yearly price: $99.90/year (${yearlyPrice.id})\n`);

    process.stdout.write('Products and prices created successfully!\n');
  } catch (error: any) {
    process.stderr.write('Error creating products: ' + error.message + '\n');
    process.exit(1);
  }
}

createProducts();
