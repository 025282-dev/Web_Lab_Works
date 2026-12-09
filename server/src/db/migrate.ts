import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {pool} from './pool.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const MIGRATIONS_DIR = path.resolve(__dirname, '../../db/migrations');

async function runMigrations(): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      filename TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  const files = (await fs.readdir(MIGRATIONS_DIR))
    .filter((file) => file.endsWith('.sql'))
    .sort();

  for (const file of files) {
    const existing = await pool.query(
      'SELECT 1 FROM schema_migrations WHERE filename = $1',
      [file]
    );

    if (existing.rowCount && existing.rowCount > 0) {
        console.log(`Skipped (already applied): ${file}`);
        continue;
    }

    const sql = await fs.readFile(path.join(MIGRATIONS_DIR, file), 'utf-8');
    const client = await pool.connect();

    try {
        await client.query('BEGIN');
        await client.query(sql);
        await client.query(
            'INSERT INTO schema_migrations (filename) VALUES ($1)',
            [file]
        );
        await client.query('COMMIT');
        console.log(`Applied migration: ${file}`);
        } catch (err) {
        await client.query('ROLLBACK');
        throw err;
    } finally {
        client.release();
    }
  }
}

runMigrations()
    .then(async () => {
        await pool.end();
        console.log('Migrations finished.');
    })
    .catch(async (err) => {
        console.error('Migration failed', err);
        await pool.end();
        process.exit(1);
    });