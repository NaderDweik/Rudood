# Auth API

Sign-up / sign-in REST API: Node.js + Express + PostgreSQL, using short-lived JWT
access tokens plus rotated refresh tokens stored as SHA-256 hashes.

## Stack

| Concern | Choice |
|---|---|
| Runtime | Node.js, Express 5 (CommonJS) |
| Database | PostgreSQL 16 (local Podman container `auth-postgres`) |
| Passwords | `bcrypt`, cost factor 12 |
| Tokens | `jsonwebtoken` — HS256 |
| Validation | `express-validator` |
| Hardening | `helmet`, `cors`, `express-rate-limit` |

## Setup

```bash
cp .env.example .env
```

Fill in the two secrets — they must be different from each other:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Apply the schema (idempotent, safe to re-run):

```bash
podman exec -i auth-postgres psql -U youruser -d auth_api_db < schema.sql
```

Run it:

```bash
npm run dev     # nodemon
npm start       # plain node
```

The server refuses to boot if `DATABASE_URL`, `JWT_ACCESS_SECRET`, or
`JWT_REFRESH_SECRET` is missing, or if the two secrets are identical.

`GET /health` reports API and database status.

## Endpoints

| Method | Path | Auth | Success |
|---|---|---|---|
| POST | `/auth/signup` | — | `201` `{ user, accessToken }` + refresh cookie |
| POST | `/auth/login` | — | `200` `{ user, accessToken }` + refresh cookie |
| POST | `/auth/refresh` | `httpOnly` refresh cookie | `200` `{ user, accessToken }` + rotated cookie |
| POST | `/auth/logout` | `httpOnly` refresh cookie | `204` and clears cookie |
| GET | `/auth/me` | `Bearer <accessToken>` | `200` `{ user }` |

Errors are uniform:

```json
{ "error": { "code": "INVALID_CREDENTIALS", "message": "Invalid email or password" } }
```

`422` responses add a `details` array of `{ field, message }`.

| Code | Status | Meaning |
|---|---|---|
| `VALIDATION_ERROR` | 422 | Body failed validation |
| `EMAIL_TAKEN` | 409 | Email already registered |
| `INVALID_CREDENTIALS` | 401 | Wrong email or password |
| `MISSING_TOKEN` / `INVALID_TOKEN` / `TOKEN_EXPIRED` | 401 | Access token problem |
| `INVALID_REFRESH_TOKEN` | 401 | Refresh token unknown, revoked, or expired |
| `RATE_LIMITED` | 429 | Too many credential attempts |

## Token model

Access tokens are stateless and short-lived (`JWT_ACCESS_TTL`, default 15m) — they
are never stored server-side.

Refresh tokens are long-lived (`REFRESH_TOKEN_TTL_DAYS`, default 30) and **are**
tracked, but only as a SHA-256 hash, so a database leak yields nothing usable.
The raw token is sent only as an `httpOnly`, `SameSite=Lax` cookie; frontend
JavaScript cannot read it. Every call to `/auth/refresh` rotates the cookie: the
presented token is revoked before a new one is issued.

## Frontend integration

```js
const API = 'http://localhost:4000'

async function signup({ email, password, name }) {
  const res = await fetch(`${API}/auth/signup`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, name }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error.message)
  return data // { user, accessToken }; refresh token is an httpOnly cookie
}

async function login({ email, password }) {
  const res = await fetch(`${API}/auth/login`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error.message)
  return data
}

async function me(accessToken) {
  const res = await fetch(`${API}/auth/me`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error.message)
  return data.user
}

async function refresh() {
  const res = await fetch(`${API}/auth/refresh`, {
    method: 'POST',
    credentials: 'include',
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error.message)
  return data // { user, accessToken }; cookie was rotated automatically
}

async function logout() {
  await fetch(`${API}/auth/logout`, {
    method: 'POST',
    credentials: 'include',
  })
}
```

Add the frontend's dev origin to `CORS_ORIGIN` (comma-separated for several).

## Before this leaves local dev

- Postgres still uses the placeholder credentials `youruser` / `yourpassword`.
  Recreate the container with real values and update `DATABASE_URL`.
- No automated tests yet — the flows above have only been verified manually.
- Expired rows accumulate in `refresh_tokens`; `refreshTokenModel.deleteExpired()`
  exists but nothing schedules it yet.
