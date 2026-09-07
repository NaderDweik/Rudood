// A controller is the function that decides what 
// happens when someone calls an API action like signup or login.

const crypto = require('crypto')
const bcrypt = require('bcrypt')
const { validationResult } = require('express-validator')
const userModel = require('../2-models/userModel')
const refreshTokenModel = require('../2-models/refreshTokenModel')
const { signAccessToken, signRefreshToken, verifyRefreshToken } = require('../3-utils/token')


// three constants
const BCRYPT_ROUNDS = 12 /// the number of rounds to hash the password
const PG_UNIQUE_VIOLATION = '23505' /// postgres unique violation error code, if two ppl having the same email at the same time
const REFRESH_COOKIE = 'rudood_refresh' /// the name of the refresh cookie



// A real hash of a throwaway secret. Comparing against it on unknown-email logins
// costs the same as a genuine wrong-password check, so response timing doesn't
// reveal whether the account exists. A malformed placeholder would return early.
const DUMMY_HASH = bcrypt.hashSync(crypto.randomUUID(), BCRYPT_ROUNDS)

// factory function to create a custom error object, for each error
function httpError(status, code, message) {
  const err = new Error(message)
  err.status = status
  err.code = code
  return err
}


// express validotr, if its isEmpty = true, that means the request is valid
// and isArray = false, that means the request is invalid
// that is a gate, before the request is processed, we check if the request is valid
// if not, we return a 422 error

function rejectInvalid(req) {
  const result = validationResult(req) // validate the request
  if (result.isEmpty()) return null // if the request is valid, we return null
  const err = httpError(422, 'VALIDATION_ERROR', 'Request validation failed') // if the request is invalid, we return a 422 error
  err.details = result.array().map(({ path, msg }) => ({ field: path, message: msg }))
  return err
}


// ths fucntion reutnr one thing, which is the setting 
// the settings are:
// - httpOnly: true, so the cookie is not accessible by JavaScript
// - secure: true, so the cookie is only sent over HTTPS
// - sameSite: 'lax', so the cookie is only sent in cross-site requests if they are same-site
// - path: '/auth', so the cookie is only sent to the /auth endpoint
// - expiresAt: the expiration time of the cookie, if it is provided
// the function returns an object with the settings
function refreshCookieOptions(expiresAt) {
  return {
    httpOnly: true, // js cant read this cookie
    secure: process.env.NODE_ENV === 'production', // 
    sameSite: 'lax',
    path: '/auth',
    ...(expiresAt ? { expires: expiresAt } : {}),
  }
}


function setRefreshCookie(res, token, expiresAt) {
  res.cookie(REFRESH_COOKIE, token, refreshCookieOptions(expiresAt))
}

function clearRefreshCookie(res) {
  res.clearCookie(REFRESH_COOKIE, refreshCookieOptions())
}


async function issueTokens(user) {
  const accessToken = signAccessToken(user)
  const { token: refreshToken, expiresAt } = signRefreshToken(user)
  await refreshTokenModel.store({ userId: user.id, token: refreshToken, expiresAt })
  return { accessToken, refreshToken, expiresAt }
}

async function signup(req, res, next) {
  try {
    const invalid = rejectInvalid(req)
    if (invalid) return next(invalid)

    const email = req.body.email.trim().toLowerCase()
    const { password, name } = req.body

    if (await userModel.findByEmail(email)) {
      return next(httpError(409, 'EMAIL_TAKEN', 'An account with that email already exists'))
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS)
    const user = await userModel.create({ email, passwordHash, name: name?.trim() })
    const { accessToken, refreshToken, expiresAt } = await issueTokens(user)
    setRefreshCookie(res, refreshToken, expiresAt)

    return res.status(201).json({ user, accessToken })
  } catch (err) {
    // Two concurrent signups for the same email can slip past the check above.
    if (err.code === PG_UNIQUE_VIOLATION) {
      return next(httpError(409, 'EMAIL_TAKEN', 'An account with that email already exists'))
    }
    return next(err)
  }
}

async function login(req, res, next) {
  try {
    const invalid = rejectInvalid(req)
    if (invalid) return next(invalid)

    const email = req.body.email.trim().toLowerCase()
    const record = await userModel.findByEmailWithPassword(email)

    // Same response whether the email is unknown or the password is wrong,
    // so the endpoint can't be used to enumerate accounts.
    const invalidCredentials = httpError(401, 'INVALID_CREDENTIALS', 'Invalid email or password')
    if (!record) {
      await bcrypt.compare(req.body.password, DUMMY_HASH)
      return next(invalidCredentials)
    }

    const matches = await bcrypt.compare(req.body.password, record.password_hash)
    if (!matches) return next(invalidCredentials)

    const { password_hash: _ignored, ...user } = record
    const { accessToken, refreshToken, expiresAt } = await issueTokens(user)
    setRefreshCookie(res, refreshToken, expiresAt)

    return res.json({ user, accessToken })
  } catch (err) {
    return next(err)
  }
}

async function refresh(req, res, next) {
  try {
    const refreshToken = req.cookies[REFRESH_COOKIE]
    const expired = httpError(401, 'INVALID_REFRESH_TOKEN', 'Refresh token is invalid or expired')
    if (!refreshToken) return next(expired)

    let payload
    try {
      payload = verifyRefreshToken(refreshToken)
    } catch {
      return next(expired)
    }

    const stored = await refreshTokenModel.findActive(refreshToken)
    if (!stored) return next(expired)

    const user = await userModel.findById(payload.sub)
    if (!user) return next(expired)

    // Rotation: the presented token is burned before a new pair is issued.
    await refreshTokenModel.revoke(refreshToken)
    const { accessToken, refreshToken: nextRefreshToken, expiresAt } = await issueTokens(user)
    setRefreshCookie(res, nextRefreshToken, expiresAt)

    return res.json({ user, accessToken })
  } catch (err) {
    return next(err)
  }
}

async function logout(req, res, next) {
  try {
    // Idempotent: revoking an already-dead token is still a success.
    const refreshToken = req.cookies[REFRESH_COOKIE]
    if (refreshToken) await refreshTokenModel.revoke(refreshToken)
    clearRefreshCookie(res)
    return res.status(204).send()
  } catch (err) {
    return next(err)
  }
}

async function me(req, res, next) {
  try {
    const user = await userModel.findById(req.user.id)
    if (!user) return next(httpError(404, 'USER_NOT_FOUND', 'User no longer exists'))
    return res.json({ user })
  } catch (err) {
    return next(err)
  }
}

module.exports = { signup, login, refresh, logout, me }
