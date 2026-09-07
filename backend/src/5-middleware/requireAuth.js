// middleware/ — reusable request gates that run before controllers
// (auth, logging, permissions, etc.). Call next() or end the response.


// This file: require a valid Bearer access JWT and set req.user, else 401.
// Before we run the controller, make sure this request
//  has a valid login token. If not, stop. 
// If yes, remember who the user is and continue.



const { verifyAccessToken } = require('../3-utils/token')

module.exports = function requireAuth(req, res, next) {
  const header = req.get('authorization') || '' // this means read the header named authorization 
  const [scheme, token] = header.split(' ')

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({
      error: { code: 'MISSING_TOKEN', message: 'Authorization: Bearer <token> header is required' },
    })
  }

  try {
    const payload = verifyAccessToken(token)
    req.user = { id: payload.sub, email: payload.email }
    return next()
  } catch (err) {
    const expired = err.name === 'TokenExpiredError'
    return res.status(401).json({
      error: {
        code: expired ? 'TOKEN_EXPIRED' : 'INVALID_TOKEN',
        message: expired ? 'Access token has expired' : 'Access token is invalid',
      },
    })
  }
}
