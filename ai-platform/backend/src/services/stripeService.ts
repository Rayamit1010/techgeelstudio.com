import Stripe from 'stripe';
import { query } from '../config/database';
import { User } from '../types';
import { creditService } from './creditService';
import { logger } from '../utils/logger';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2024-06-20' });

const PLAN_CREDITS: Record<string, number> = {
  starter: 1000,
  pro: 5000,
  enterprise: 999999,
};

export const stripeService = {
  async getOrCreateCustomer(user: User): Promise<string> {
    if (user.stripe_customer_id) return user.stripe_customer_id;

    const customer = await stripe.customers.create({
      email: user.email,
      name: user.name,
      metadata: { userId: user.id },
    });

    await query('UPDATE users SET stripe_customer_id = $1 WHERE id = $2', [customer.id, user.id]);
    return customer.id;
  },

  async createCheckoutSession(user: User, planSlug: string, successUrl: string, cancelUrl: string): Promise<string> {
    const priceMap: Record<string, string> = {
      starter: process.env.STRIPE_PRICE_STARTER!,
      pro: process.env.STRIPE_PRICE_PRO!,
      enterprise: process.env.STRIPE_PRICE_ENTERPRISE!,
    };

    const priceId = priceMap[planSlug];
    if (!priceId) throw new Error(`Unknown plan: ${planSlug}`);

    const customerId = await stripeService.getOrCreateCustomer(user);

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: 'subscription',
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: successUrl,
      cancel_url: cancelUrl,
      metadata: { userId: user.id, planSlug },
    });

    return session.url!;
  },

  async createPortalSession(customerId: string, returnUrl: string): Promise<string> {
    const session = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: returnUrl,
    });
    return session.url;
  },

  async handleWebhook(payload: Buffer, signature: string): Promise<void> {
    const event = stripe.webhooks.constructEvent(
      payload,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        const userId = session.metadata?.userId;
        const planSlug = session.metadata?.planSlug;
        if (!userId || !planSlug) break;

        await query(
          `INSERT INTO subscriptions (id, user_id, stripe_subscription_id, status, current_period_start, current_period_end)
           SELECT gen_random_uuid(), $1, $2, 'active', NOW(), NOW() + INTERVAL '30 days'
           ON CONFLICT (user_id) DO UPDATE SET stripe_subscription_id=$2, status='active', updated_at=NOW()`,
          [userId, session.subscription]
        );

        const credits = PLAN_CREDITS[planSlug] || 0;
        await creditService.addCredits(userId, credits, `${planSlug} plan subscription`);
        logger.info('Subscription activated', { userId, planSlug });
        break;
      }

      case 'customer.subscription.deleted': {
        const sub = event.data.object as Stripe.Subscription;
        await query(
          `UPDATE subscriptions SET status='canceled', updated_at=NOW()
           WHERE stripe_subscription_id=$1`,
          [sub.id]
        );
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice;
        await query(
          `UPDATE subscriptions SET status='past_due', updated_at=NOW()
           WHERE stripe_subscription_id=$1`,
          [invoice.subscription]
        );
        break;
      }
    }
  },
};
