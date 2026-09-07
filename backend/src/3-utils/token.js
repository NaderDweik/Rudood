// utils/ — pure helpers with no HTTP and no database access.
// Shared crypto/JWT helpers used by controllers, middleware, and models.
// This file: sign/verify access + refresh JWTs, hash refresh tokens for storage.
const crypto = require('crypto')
const jwt = require('jsonwebtoken')

// access token ttl is the time for the token to be valid
const ACCESS_TTL = process.env.JWT_ACCESS_TTL || '15m'
// refresh token ttl is the time for the token to be valid
const REFRESH_TTL_DAYS = Number(process.env.REFRESH_TOKEN_TTL_DAYS || 30)

// require the secret from the environment variables
function requireSecret(name) {
  const value = process.env[name]
  if (!value) throw new Error(`${name} is not set`)
  return value
}

// require the secret from the environment variables
// sign a token for the user
function signAccessToken(user) {
  return jwt.sign({ email: user.email }, requireSecret('JWT_ACCESS_SECRET'), {
    subject: user.id,
    expiresIn: ACCESS_TTL,
  })
}

// verify the token
function verifyAccessToken(token) {
  return jwt.verify(token, requireSecret('JWT_ACCESS_SECRET'))
}


// make a refresh token for the user
function signRefreshToken(user) {
  
  // jti makes each refresh token unique even when issued in the same second,
  // so rotation always produces a distinct hash.
  const token = jwt.sign({ jti: crypto.randomUUID() }, requireSecret('JWT_REFRESH_SECRET'), {
    subject: user.id,
    expiresIn: `${REFRESH_TTL_DAYS}d`,
  })
  const { exp } = jwt.decode(token)
  return { token, expiresAt: new Date(exp * 1000) }
}

// verify the refresh token
function verifyRefreshToken(token) {
  return jwt.verify(token, requireSecret('JWT_REFRESH_SECRET'))
}

// hash the token
function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex')
}

module.exports = {
  signAccessToken,
  verifyAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  hashToken,
}
