import { randomUUID } from 'node:crypto';
import { query, transaction } from '../config/database';
import { AppError } from '../middleware/errorHandler';

// Credits per token (rough: 1 credit ~ 1000 tokens of GPT-4o-mini)
const CREDITS_PER_TOKEN: Record<string, number> = {
  'gpt-4o': 0.05,
  'gpt-4o-mini': 0.001,
  'claude-sonnet-4-5': 0.015,
  'claude-haiku-4-5-20251001': 0.002,
  'gemini-1.5-flash': 0.001,
  'gemini-1.5-pro': 0.01,
};

export const creditService = {
  async getBalance(userId: string): Promise<number> {
    const { rows } = await query<{ balance: number }>(
      'SELECT balance FROM credits WHERE user_id = $1',
      [userId]
    );
    return rows[0]?.balance || 0;
  },

  async deductCredits(userId: string, amount: number, reason: string): Promise<void> {
    await transaction(async (client) => {
      const { rows } = await client.query(
        'SELECT balance FROM credits WHERE user_id = $1 FOR UPDATE',
        [userId]
      );
      const balance = rows[0]?.balance || 0;
      if (balance < amount) {
        throw new AppError('Insufficient credits', 402, 'INSUFFICIENT_CREDITS');
      }
      await client.query(
        'UPDATE credits SET balance = balance - $1, total_used = total_used + $1 WHERE user_id = $2',
        [amount, userId]
      );
      await client.query(
        `INSERT INTO transactions (id, user_id, type, amount, credits_delta, description)
         VALUES ($1, $2, 'credit_usage', 0, $3, $4)`,
        [randomUUID(), userId, -amount, reason]
      );
    });
  },

  async addCredits(userId: string, amount: number, reason: string): Promise<void> {
    await query(
      'UPDATE credits SET balance = balance + $1, total_purchased = total_purchased + $1 WHERE user_id = $2',
      [amount, userId]
    );
    await query(
      `INSERT INTO transactions (id, user_id, type, amount, credits_delta, description)
       VALUES ($1, $2, 'credit_purchase', 0, $3, $4)`,
      [randomUUID(), userId, amount, reason]
    );
  },

  getCreditsForTokens(model: string, tokens: number): number {
    const rate = CREDITS_PER_TOKEN[model] || 0.005;
    return Math.ceil(tokens * rate);
  },
};
