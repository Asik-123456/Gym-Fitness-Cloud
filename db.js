const { Pool } = require('pg');

class DatabaseUnavailableError extends Error {}

const databaseUrl = process.env.DATABASE_URL?.trim();
const connectionErrorCodes = new Set([
  'ECONNREFUSED', 'ECONNRESET', 'ETIMEDOUT', 'EPIPE', 'ENOTFOUND', 'EAI_AGAIN',
  'ENETUNREACH', 'EHOSTUNREACH', '57P01', '57P02', '57P03',
]);
let pool;

async function query(sql, params) {
  if (!databaseUrl) {
    throw new DatabaseUnavailableError();
  }

  let client;
  try {
    if (!pool) {
      pool = new Pool({ connectionString: databaseUrl, connectionTimeoutMillis: 5000 });
      pool.on('error', () => console.error('[database] Idle connection failed'));
    }
    client = await pool.connect();
  } catch {
    throw new DatabaseUnavailableError();
  }

  try {
    const result = await client.query(sql, params);
    client.release();
    return result;
  } catch (error) {
    client.release(error);
    if (connectionErrorCodes.has(error.code) || error.code?.startsWith('08')
      || error.message === 'Connection terminated unexpectedly'
      || error.message === 'Connection terminated') {
      throw new DatabaseUnavailableError();
    }
    throw error;
  }
}

module.exports = { query, DatabaseUnavailableError };
