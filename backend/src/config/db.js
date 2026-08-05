// config/ — shared infrastructure setup (DB, env-backed clients, etc.).
// This file: Postgres connection pool + thin helpers (query, healthcheck).
// One place for DB access; models call query(), they do not create pools.
const { Pool } = require('pg')

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is not set. Copy .env.example to .env and fill it in.')
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL })

// A pooled client can die out from under us (DB restart, network drop). Surface it
// loudly rather than letting the process limp along with a broken pool.
pool.on('error', (err) => {
  console.error('[db] unexpected idle client error:', err.message)
})

async function query(text, params) {
  return pool.query(text, params)
}

async function healthcheck() {
  const { rows } = await pool.query('SELECT now() AS now')
  return rows[0].now
}

module.exports = { pool, query, healthcheck }
