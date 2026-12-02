import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { pool } from '../config/database';

/**
 * Simple forward-only migration runner.
 * Applies every *.sql file in migrations/ (alphabetical order) exactly once,
 * tracking applied files in a `_migrations` table.
 */
async function run(): Promise<void> {
  const dir = path.join(__dirname, 'migrations');

  await pool.query(`
    CREATE TABLE IF NOT EXISTS _migrations (
      id SERIAL PRIMARY KEY,
      filename VARCHAR(255) UNIQUE NOT NULL,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  const { rows } = await pool.query<{ filename: string }>('SELECT filename FROM _migrations');
  const applied = new Set(rows.map((r) => r.filename));

  const files = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  let count = 0;
  for (const file of files) {
    if (applied.has(file)) {
      console.log(`↷ skip   ${file} (already applied)`);
      continue;
    }
    const sql = fs.readFileSync(path.join(dir, file), 'utf-8');
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(sql);
      await client.query('INSERT INTO _migrations (filename) VALUES ($1)', [file]);
      await client.query('COMMIT');
      console.log(`✓ apply  ${file}`);
      count++;
    } catch (err) {
      await client.query('ROLLBACK');
      console.error(`✗ FAILED ${file}:`, (err as Error).message);
      throw err;
    } finally {
      client.release();
    }
  }

  console.log(`\nDone. ${count} new migration(s) applied, ${files.length} total.`);
  await pool.end();
}

run().catch((err) => {
  console.error('Migration run failed:', err);
  process.exit(1);
});
