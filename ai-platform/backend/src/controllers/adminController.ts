import { Request, Response } from 'express';
import { query } from '../config/database';

export const adminController = {
  async getDashboard(_req: Request, res: Response): Promise<void> {
    const [users, revenue, apiCalls, activeSubscriptions] = await Promise.all([
      query<{ count: string }>('SELECT COUNT(*) as count FROM users'),
      query<{ total: string }>(`SELECT COALESCE(SUM(amount),0) as total FROM transactions WHERE type='subscription_payment' AND created_at > NOW() - INTERVAL '30 days'`),
      query<{ count: string }>(`SELECT COUNT(*) as count FROM ai_usage_logs WHERE created_at > NOW() - INTERVAL '24 hours'`),
      query<{ count: string }>(`SELECT COUNT(*) as count FROM subscriptions WHERE status='active'`),
    ]);

    res.json({
      stats: {
        totalUsers: users.rows[0].count,
        monthlyRevenue: revenue.rows[0].total,
        apiCallsToday: apiCalls.rows[0].count,
        activeSubscriptions: activeSubscriptions.rows[0].count,
      },
    });
  },

  async listUsers(req: Request, res: Response): Promise<void> {
    const { page = '1', limit = '20', search } = req.query as Record<string, string>;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const { rows } = await query(
      `SELECT u.id, u.name, u.email, u.role, u.is_active, u.is_verified, u.created_at,
              s.status as subscription_status, p.slug as plan_slug
       FROM users u
       LEFT JOIN subscriptions s ON s.user_id = u.id AND s.status='active'
       LEFT JOIN plans p ON p.id = s.plan_id
       ${search ? "WHERE u.name ILIKE $3 OR u.email ILIKE $3" : ""}
       ORDER BY u.created_at DESC LIMIT $1 OFFSET $2`,
      search ? [parseInt(limit), offset, `%${search}%`] : [parseInt(limit), offset]
    );

    res.json({ users: rows });
  },

  async updateUser(req: Request, res: Response): Promise<void> {
    const { id } = req.params;
    const { role, is_active } = req.body;

    await query(
      'UPDATE users SET role = COALESCE($1, role), is_active = COALESCE($2, is_active), updated_at = NOW() WHERE id = $3',
      [role, is_active, id]
    );

    res.json({ message: 'User updated' });
  },

  async getAIUsage(_req: Request, res: Response): Promise<void> {
    const { rows } = await query(
      `SELECT provider, model, COUNT(*) as calls, SUM(total_tokens) as tokens, SUM(cost_usd) as cost
       FROM ai_usage_logs
       WHERE created_at > NOW() - INTERVAL '7 days'
       GROUP BY provider, model
       ORDER BY cost DESC`
    );
    res.json({ usage: rows });
  },

  async getLogs(req: Request, res: Response): Promise<void> {
    const { level = 'error', limit = '100' } = req.query as Record<string, string>;
    const { rows } = await query(
      `SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT $1`,
      [parseInt(limit)]
    );
    res.json({ logs: rows });
  },
};
