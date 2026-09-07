// Process entry. Loads env, checks secrets, connects to DB
// starts listening, handles shutdown. Not business logic.

// Process entry point (not business logic).
// Loads env, validates required secrets, boots the DB, then starts listening
// and handles graceful shutdown (SIGINT / SIGTERM).
require('dotenv').config()

const REQUIRED_ENV = ['DATABASE_URL', 'JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET']
const missing = REQUIRED_ENV.filter((key) => !process.env[key])

if (missing.length) {
  console.error(`Missing required environment variables: ${missing.join(', ')}`)
  console.error('Copy .env.example to .env and fill it in.')
  process.exit(1)
}

if (process.env.JWT_ACCESS_SECRET === process.env.JWT_REFRESH_SECRET) {
  console.error('JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be different values.')
  process.exit(1)
}

// Required after the env check so config/db.js sees a populated process.env.
const app = require('./app')
const db = require('./1-config/db')

const port = Number(process.env.PORT || 4000)

async function start() {
  try {
    await db.healthcheck()
    console.log('[db] connected')
  } catch (err) {
    console.error('[db] connection failed:', err.message)
    process.exit(1)
  }

  const server = app.listen(port, () => {
    console.log(`[server] listening on http://localhost:${port}`)
  })

  const shutdown = (signal) => async () => {
    console.log(`\n[server] ${signal} received, shutting down`)
    server.close(async () => {
      await db.pool.end()
      process.exit(0)
    })
  }

  process.on('SIGINT', shutdown('SIGINT'))
  process.on('SIGTERM', shutdown('SIGTERM'))
}

start()
