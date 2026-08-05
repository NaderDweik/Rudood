// models/ — database access for one table/domain. SQL only; no Express req/res.
// Controllers call these functions; models never know about HTTP.
// This file: users table (create / findById / findByEmail / findByEmailWithPassword).
const db = require('../config/db')

// Never select password_hash here — only findByEmailWithPassword may expose it.
const PUBLIC_COLUMNS = 'id, email, name, created_at, updated_at'

async function create({ email, passwordHash, name }) {
  const { rows } = await db.query(
    `INSERT INTO users (email, password_hash, name)
     VALUES ($1, $2, $3)
     RETURNING ${PUBLIC_COLUMNS}`,
    [email, passwordHash, name ?? null],
  )
  return rows[0]
}

async function findById(id) {
  const { rows } = await db.query(`SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = $1`, [id])
  return rows[0] ?? null
}

async function findByEmail(email) {
  const { rows } = await db.query(`SELECT ${PUBLIC_COLUMNS} FROM users WHERE email = $1`, [email])
  return rows[0] ?? null
}

async function findByEmailWithPassword(email) {
  const { rows } = await db.query(
    `SELECT ${PUBLIC_COLUMNS}, password_hash FROM users WHERE email = $1`,
    [email],
  )
  return rows[0] ?? null
}

module.exports = { create, findById, findByEmail, findByEmailWithPassword }
