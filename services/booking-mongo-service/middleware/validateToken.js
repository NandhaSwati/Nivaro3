const jwt = require('jsonwebtoken')

// Simple JWT validation middleware suitable for local testing.
// In production, replace with a call to the Authentication microservice.
module.exports = function validateToken(req, res, next) {
  const auth = req.headers.authorization || ''
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : auth
  const secret = process.env.JWT_SECRET || 'change_this_secret'
  if (!token) return res.status(401).json({ error: 'Missing Authorization token' })
  try {
    const payload = jwt.verify(token, secret)
    req.userId = payload.sub || payload.userId || payload.id || null
    req.userRole = payload.role || payload.userRole || 'user'
    next()
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token', details: err.message })
  }
}
