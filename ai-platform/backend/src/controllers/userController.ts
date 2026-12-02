import { Request, Response } from 'express';
import { query } from '../config/database';
import { creditService } from '../services/creditService';

export const userController = {
  async getProfile(req: Request, res: Response): Promise<void> {
    const user = req.user!;
    const balance = await creditService.getBalance(user.id);
    res.json({ ...user, password_hash: undefined, credits: balance });
  },

  async getUsage(req: Request, res: Response): Promise<void> {
    const userId = req.userId!;
    const { rows } = await query(
      `SELECT provider, model, COUNT(*) as calls,
              SUM(total_tokens) as total_tokens,
              SUM(cost_usd) as total_cost
       FROM ai_usage_logs
       WHERE user_id = $1 AND created_at > NOW() - INTERVAL '30 days'
       GROUP BY provider, model
       ORDER BY total_tokens DESC`,
      [userId]
    );
    res.json({ usage: rows });
  },

  async getCredits(req: Request, res: Response): Promise<void> {
    const userId = req.userId!;
    const { rows: credits } = await query(
      'SELECT * FROM credits WHERE user_id = $1',
      [userId]
    );
    const { rows: transactions } = await query(
      'SELECT * FROM transactions WHERE user_id = $1 ORDER BY created_at DESC LIMIT 20',
      [userId]
    );
    res.json({ credits: credits[0], transactions });
  },

  async getActivity(req: Request, res: Response): Promise<void> {
    const { rows } = await query(
      `SELECT action, resource, details, created_at
       FROM audit_logs WHERE user_id = $1
       ORDER BY created_at DESC LIMIT 50`,
      [req.userId]
    );
    res.json({ activity: rows });
  },
};
