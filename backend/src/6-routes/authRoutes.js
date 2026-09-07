// routes/ — URL map only: path, method, validators, middleware, controller.
// No business logic or SQL here — just "what URLs exist and who handles them".
// This file: /auth/signup, /login, /refresh, /logout, /me.
const express = require('express')
const rateLimit = require('express-rate-limit')
const { body } = require('express-validator')
const controller = require('../4-controllers/authController')
const requireAuth = require('../5-middleware/requireAuth')

const router = express.Router()

// Credential endpoints get a tighter budget than the rest of the API.
const credentialLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: { code: 'RATE_LIMITED', message: 'Too many attempts, try again later' } },
})

const emailRule = body('email')
  .isEmail()
  .withMessage('Must be a valid email address')
  .bail()
  .isLength({ max: 255 })
  .withMessage('Email must be 255 characters or fewer')

router.post(
  '/signup',
  credentialLimiter,
  emailRule,
  body('password')
    .isString()
    .withMessage('Password is required')
    .bail()
    .isLength({ min: 8, max: 128 })
    .withMessage('Password must be between 8 and 128 characters'),
  body('name').optional({ values: 'falsy' }).isLength({ max: 255 }),
  controller.signup,
)

router.post(
  '/login',
  credentialLimiter,
  emailRule,
  body('password').isString().withMessage('Password is required').bail().notEmpty(),
  controller.login,
)

router.post('/refresh', controller.refresh)
router.post('/logout', controller.logout)
router.get('/me', requireAuth, controller.me)

module.exports = router
