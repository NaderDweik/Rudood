// models/ — database access for one table/domain. SQL only; no Express req/res.
// This file: refresh_tokens table (store / findActive / revoke / cleanup).
// Only the SHA-256 hash of a refresh token is persisted, so a database leak
// does not hand out usable tokens.
const db = require('../1-config/db')
const { hashToken } = require('../3-utils/token')

async function store({ userId, token, expiresAt }) {
  const { rows } = await db.query(
    `INSERT INTO refresh_tokens (user_id, token_hash, expires_at)
     VALUES ($1, $2, $3)
     RETURNING id, user_id, expires_at, revoked, created_at`,
    [userId, hashToken(token), expiresAt],
  )
  return rows[0]
}

async function findActive(token) {
  const { rows } = await db.query(
    `SELECT id, user_id, expires_at, revoked, created_at
       FROM refresh_tokens
      WHERE token_hash = $1
        AND revoked = false
        AND expires_at > now()`,
    [hashToken(token)],
  )
  return rows[0] ?? null
}

async function revoke(token) {
  const { rowCount } = await db.query(
    `UPDATE refresh_tokens SET revoked = true WHERE token_hash = $1 AND revoked = false`,
    [hashToken(token)],
  )
  return rowCount > 0
}

async function revokeAllForUser(userId) {
  const { rowCount } = await db.query(
    `UPDATE refresh_tokens SET revoked = true WHERE user_id = $1 AND revoked = false`,
    [userId],
  )
  return rowCount
}

async function deleteExpired() {
  const { rowCount } = await db.query(`DELETE FROM refresh_tokens WHERE expires_at <= now()`)
  return rowCount
}

module.exports = { store, findActive, revoke, revokeAllForUser, deleteExpired }
