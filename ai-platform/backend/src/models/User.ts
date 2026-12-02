import bcrypt from 'bcryptjs';
import { randomUUID } from 'node:crypto';
import { query } from '../config/database';
import { User } from '../types';

interface CreateUserData {
  name: string;
  email: string;
  password?: string;
  google_id?: string;
  avatar_url?: string;
  is_verified?: boolean;
}

export class UserModel {
  static async findById(id: string): Promise<User | null> {
    const { rows } = await query<User>('SELECT * FROM users WHERE id = $1', [id]);
    return rows[0] || null;
  }

  static async findByEmail(email: string): Promise<User | null> {
    const { rows } = await query<User>('SELECT * FROM users WHERE email = $1', [email]);
    return rows[0] || null;
  }

  static async findByGoogleId(googleId: string): Promise<User | null> {
    const { rows } = await query<User>('SELECT * FROM users WHERE google_id = $1', [googleId]);
    return rows[0] || null;
  }

  static async create(data: CreateUserData): Promise<User> {
    const id = randomUUID();
    const password_hash = data.password
      ? await bcrypt.hash(data.password, parseInt(process.env.BCRYPT_ROUNDS || '10'))
      : null;

    const { rows } = await query<User>(
      `INSERT INTO users (id, name, email, password_hash, google_id, avatar_url, is_verified, role, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'user', true)
       RETURNING *`,
      [id, data.name, data.email, password_hash, data.google_id || null, data.avatar_url || null, data.is_verified || false]
    );

    // Initialize credits for new user (100 free credits)
    await query(
      `INSERT INTO credits (id, user_id, balance, total_purchased, total_used)
       VALUES ($1, $2, 100, 100, 0)`,
      [randomUUID(), id]
    );

    return rows[0];
  }

  static async update(id: string, data: Partial<User>): Promise<User | null> {
    const allowedFields = ['name', 'avatar_url', 'is_verified', 'is_active', 'stripe_customer_id'];
    const updates: string[] = [];
    const values: unknown[] = [];
    let paramCount = 1;

    for (const [key, value] of Object.entries(data)) {
      if (allowedFields.includes(key)) {
        updates.push(`${key} = $${paramCount}`);
        values.push(value);
        paramCount++;
      }
    }

    if (!updates.length) return null;
    updates.push('updated_at = NOW()');
    values.push(id);

    const { rows } = await query<User>(
      `UPDATE users SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING *`,
      values
    );
    return rows[0] || null;
  }

  static async comparePassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  static async updatePassword(id: string, newPassword: string): Promise<void> {
    const hash = await bcrypt.hash(newPassword, parseInt(process.env.BCRYPT_ROUNDS || '10'));
    await query('UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2', [hash, id]);
  }
}
