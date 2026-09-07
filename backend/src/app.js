// Express application setup (exportable for tests without opening a port).
// Wires global middleware (helmet, CORS, JSON, cookies, rate limit), mounts
// route modules, and installs 404 + error handlers.
const express = require('express')
const helmet = require('helmet')
const cors = require('cors')
const cookieParser = require('cookie-parser')
const rateLimit = require('express-rate-limit')
const authRoutes = require('./6-routes/authRoutes')
const db = require('./1-config/db')

const app = express()

app.set('trust proxy', 1)
app.use(helmet())

const allowedOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean)

app.use(
  cors({
    origin: allowedOrigins.length ? allowedOrigins : true,
    credentials: true,
  }),
)

app.use(express.json({ limit: '10kb' }))
app.use(cookieParser())

app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
  }),
)

app.get('/health', async (_req, res) => {
  try {
    await db.healthcheck()
    return res.json({ status: 'ok', database: 'up' })
  } catch (err) {
    return res.status(503).json({ status: 'degraded', database: 'down', message: err.message })
  }
})

app.use('/auth', authRoutes)

app.use((_req, res) => {
  res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Route not found' } })
})

app.use((err, _req, res, _next) => {
  const status = err.status || 500
  if (status >= 500) console.error('[error]', err)

  res.status(status).json({
    error: {
      code: err.code || 'INTERNAL_ERROR',
      message: status >= 500 ? 'Something went wrong' : err.message,
      ...(err.details ? { details: err.details } : {}),
    },
  })
})

module.exports = app
