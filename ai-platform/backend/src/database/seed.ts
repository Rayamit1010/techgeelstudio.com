import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'node:crypto';
import { pool } from '../config/database';

/**
 * Seeds the initial admin user + their credit wallet.
 * Subscription plans and system settings are seeded by migration 007.
 * Idempotent: safe to run multiple times.
 */
async function seed(): Promise<void> {
  const email = process.env.ADMIN_EMAIL?.trim();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !password
    || Buffer.byteLength(password, 'utf8') < 16 || Buffer.byteLength(password, 'utf8') > 72) {
    throw new Error('Set ADMIN_EMAIL and a unique ADMIN_PASSWORD between 16 and 72 UTF-8 bytes before seeding.');
  }
  const name = 'Amit Ray';

  const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
  if (existing.rows[0]) {
    console.log(`↷ Admin user ${email} already exists — skipping.`);
    await pool.end();
    return;
  }

  const id = randomUUID();
  const hash = await bcrypt.hash(password, parseInt(process.env.BCRYPT_ROUNDS || '10'));

  await pool.query(
    `INSERT INTO users (id, name, email, password_hash, role, is_verified, is_active)
     VALUES ($1, $2, $3, $4, 'admin', true, true)`,
    [id, name, email, hash]
  );

  await pool.query(
    `INSERT INTO credits (id, user_id, balance, total_purchased, total_used)
     VALUES ($1, $2, 999999, 999999, 0)`,
    [randomUUID(), id]
  );

  console.log('Created the initial admin user.');
  await pool.end();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
