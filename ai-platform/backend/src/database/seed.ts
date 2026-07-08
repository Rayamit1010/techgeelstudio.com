import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { pool } from '../config/database';

/**
 * Seeds the initial admin user + their credit wallet.
 * Subscription plans and system settings are seeded by migration 007.
 * Idempotent: safe to run multiple times.
 */
async function seed(): Promise<void> {
  const email = process.env.ADMIN_EMAIL || 'admin@techgeekstudio.com';
  const password = process.env.ADMIN_PASSWORD || 'ChangeMe123!';
  const name = 'Amit Ray';

  const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
  if (existing.rows[0]) {
    console.log(`↷ Admin user ${email} already exists — skipping.`);
    await pool.end();
    return;
  }

  const id = uuidv4();
  const hash = await bcrypt.hash(password, parseInt(process.env.BCRYPT_ROUNDS || '10'));

  await pool.query(
    `INSERT INTO users (id, name, email, password_hash, role, is_verified, is_active)
     VALUES ($1, $2, $3, $4, 'admin', true, true)`,
    [id, name, email, hash]
  );

  await pool.query(
    `INSERT INTO credits (id, user_id, balance, total_purchased, total_used)
     VALUES ($1, $2, 999999, 999999, 0)`,
    [uuidv4(), id]
  );

  console.log(`✓ Created admin user: ${email}`);
  console.log(`  Password: ${password === 'ChangeMe123!' ? 'ChangeMe123!  ← CHANGE THIS IMMEDIATELY' : '(from ADMIN_PASSWORD env)'}`);
  await pool.end();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
