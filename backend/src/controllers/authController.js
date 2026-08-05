// controllers/ — HTTP use cases for a feature.
// Read body/cookies/headers, call models + utils, shape the response / errors.
// No raw SQL and no route wiring here.
// This file: signup, login, refresh rotation, logout, me.
const crypto = require('crypto')
const bcrypt = require('bcrypt')
const { validationResult } = require('express-validator')
const userModel = require('../models/userModel')
const refreshTokenModel = require('../models/refreshTokenModel')
const { signAccessToken, signRefreshToken, verifyRefreshToken } = require('../utils/token')

const BCRYPT_ROUNDS = 12
const PG_UNIQUE_VIOLATION = '23505'
const REFRESH_COOKIE = 'rudood_refresh'

// A real hash of a throwaway secret. Comparing against it on unknown-email logins
// costs the same as a genuine wrong-password check, so response timing doesn't
// reveal whether the account exists. A malformed placeholder would return early.
const DUMMY_HASH = bcrypt.hashSync(crypto.randomUUID(), BCRYPT_ROUNDS)

function httpError(status, code, message) {
  const err = new Error(message)
  err.status = status
  err.code = code
  return err
}

function rejectInvalid(req) {
  const result = validationResult(req)
  if (result.isEmpty()) return null
  const err = httpError(422, 'VALIDATION_ERROR', 'Request validation failed')
  err.details = result.array().map(({ path, msg }) => ({ field: path, message: msg }))
  return err
}

function refreshCookieOptions(expiresAt) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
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
