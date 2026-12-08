// Middleware that protects admin endpoints: requires "Authorization: Bearer <token>"
const jwt = require('jsonwebtoken');

const authenticateJWT = (req, res, next) => {
  const [scheme, token] = String(req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Login required' });
  }
  jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] }, (err, payload) => {
    if (err) {
      return res.status(401).json({ message: 'Invalid or expired token' });
    }
    req.auth = payload;
    return next();
  });
};

module.exports = authenticateJWT;
