import { Request, Response } from 'express';
import { stripeService } from '../services/stripeService';
import { query } from '../config/database';

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

export const billingController = {
  async listPlans(_req: Request, res: Response): Promise<void> {
    const { rows } = await query('SELECT * FROM plans WHERE is_active = true ORDER BY price_monthly');
    res.json({ plans: rows });
  },

  async subscribe(req: Request, res: Response): Promise<void> {
    const { planSlug } = req.body;
    const user = req.user!;

    const url = await stripeService.createCheckoutSession(
      user,
      planSlug,
      `${FRONTEND_URL}/billing?success=true`,
      `${FRONTEND_URL}/billing?canceled=true`
    );

    res.json({ url });
  },

  async portal(req: Request, res: Response): Promise<void> {
    const user = req.user!;
    if (!user.stripe_customer_id) {
      res.status(400).json({ error: 'No billing account found' });
      return;
    }

    const url = await stripeService.createPortalSession(
      user.stripe_customer_id,
      `${FRONTEND_URL}/billing`
    );
    res.json({ url });
  },

  async getSubscription(req: Request, res: Response): Promise<void> {
    const { rows } = await query(
      `SELECT s.*, p.name as plan_name, p.slug as plan_slug, p.price_monthly, p.credits_per_month
       FROM subscriptions s
       JOIN plans p ON p.id = s.plan_id
       WHERE s.user_id = $1 AND s.status = 'active'
       ORDER BY s.created_at DESC LIMIT 1`,
      [req.userId]
    );
    res.json({ subscription: rows[0] || null });
  },

  async webhook(req: Request, res: Response): Promise<void> {
    const signature = req.headers['stripe-signature'] as string;
    try {
      await stripeService.handleWebhook(req.body as Buffer, signature);
      res.json({ received: true });
    } catch (err) {
      res.status(400).json({ error: (err as Error).message });
    }
  },
};
