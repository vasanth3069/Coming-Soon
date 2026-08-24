const { neon } = require('@neondatabase/serverless');

let sql = null;
let ready = null;

function getClient() {
  if (!sql) {
    if (!process.env.DATABASE_URL) {
      throw new Error('DATABASE_URL is not set in environment variables.');
    }
    sql = neon(process.env.DATABASE_URL);
  }
  return sql;
}

// Creates the table on first use. Safe to call repeatedly (IF NOT EXISTS),
// and the promise is cached so we only issue the DDL once per warm instance.
function ensureSchema() {
  if (!ready) {
    const client = getClient();
    ready = client`
      CREATE TABLE IF NOT EXISTS signups (
        id SERIAL PRIMARY KEY,
        email TEXT NOT NULL UNIQUE,
        portfolio TEXT DEFAULT '',
        roles JSONB DEFAULT '[]'::jsonb,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
    `;
  }
  return ready;
}

module.exports = { getClient, ensureSchema };
