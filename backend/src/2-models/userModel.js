// A model is a small file with functions that save or load data from the database.
// Your app needs to do things like:
// save a new user
// find a user by email
// Those actions need to talk to Postgres.
// Instead of writing database code all over the app, we put it in one place: a model file.

// it uses the db module to connect to the database
const db = require('../1-config/db')

// Never select password_hash here — only findByEmailWithPassword may expose it.
const PUBLIC_COLUMNS = 'id, email, name, created_at, updated_at'


// a model to add user to the database
async function create({ email, passwordHash, name }) {
  const { rows } = await db.query(
    `INSERT INTO users (email, password_hash, name)
     VALUES ($1, $2, $3)
     RETURNING ${PUBLIC_COLUMNS}`,
    [email, passwordHash, name ?? null],
  )
  return rows[0]
}

// a model to find a user by id
async function findById(id) {
  const { rows } = await db.query(`SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = $1`, [id])
  return rows[0] ?? null
}

// a model to find a user by email
async function findByEmail(email) {
  const { rows } = await db.query(`SELECT ${PUBLIC_COLUMNS} FROM users WHERE email = $1`, [email])
  return rows[0] ?? null
}

// a model to find a user by email and password
async function findByEmailWithPassword(email) {
  const { rows } = await db.query(
    `SELECT ${PUBLIC_COLUMNS}, password_hash FROM users WHERE email = $1`,
    [email],
  )
  return rows[0] ?? null
}

module.exports = { create, findById, findByEmail, findByEmailWithPassword }
