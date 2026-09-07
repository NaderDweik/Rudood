// config/ — shared infrastructure setup (DB, env-backed clients, etc.).
// This file: Postgres connection pool + thin helpers (query, healthcheck).
// One place for DB access; models call query(), they do not create pools.

// basically connecting my app to postgres database

// why does this exist ?
// Without config/db.js	With it
// Every model opens its own connection ->  -> One shared pool

//Connection settings copied everywhere -> One place to change them

// Hard to know if DB is up -> One healthcheck()



// the pool is used to keep the connection to the database alive
// pg is offical node library for postgres, require: oad the package so we can use it 
const { Pool } = require('pg')

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is not set. Copy .env.example to .env and fill it in.')
}

// create a new pool instance, using the url from the environment variable
const pool = new Pool({ connectionString: process.env.DATABASE_URL })

// A pooled client can die out from under us (DB restart, network drop). Surface it
// loudly rather than letting the process limp along with a broken pool.
pool.on('error', (err) => {
  console.error('[db] unexpected idle client error:', err.message)
})


// small wrapper around the pool.query method, so we can use anywhere, the text is
//  the sql string and the params is the values for $1, $2, $3, etc.
// we use params to prevent SQL injection, 
// if we use text directly, it will be executed as is,
//  so if someone injects a sql command, it will be executed

async function query(text, params) {
  return pool.query(text, params)
}



// this is a healthcheck function, it will check if the database is connected
async function healthcheck() {
  const { rows } = await pool.query('SELECT now() AS now')
  return rows[0].now
}


// other files can use this module to get the pool, query the database, and check if the database is connected
module.exports = { pool, query, healthcheck }
