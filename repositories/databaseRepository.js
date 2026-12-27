import { pool } from '../config/db.js';

export async function getDatabaseTime() {
  const { rows } = await pool.query('SELECT NOW()');
  return rows[0].now;
}
