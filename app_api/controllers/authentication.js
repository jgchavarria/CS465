// Register and login. Both reply with { token } on success.
const mongoose = require('mongoose');
const passport = require('passport');
const User = mongoose.model('users');

const text = (value) => (typeof value === 'string' ? value.trim() : '');

/* POST /api/register
   200 + token | 400 missing or invalid data | 403 registration turned off | 409 email taken | 500 */
const register = async (req, res) => {
  if (process.env.ALLOW_REGISTRATION === 'false') {
    return res.status(403).json({ message: 'Registration is turned off' });
  }
  const { name, email, password } = req.body;
  if (!text(name) || !text(email) || !text(password)) {
    return res.status(400).json({ message: 'All fields required' });
  }
  if (password.length < 8) {
    return res.status(400).json({ message: 'Password must be at least 8 characters' });
  }

  try {
    const user = new User({ name: text(name), email: text(email) });
    user.setPassword(password);
    await user.save();
    return res.status(200).json({ token: user.generateJWT() });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'That email is already registered' });
    }
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    return res.status(500).json({ message: 'Error registering user' });
  }
};

/* POST /api/login
   200 + token | 400 missing fields | 401 wrong email or password | 500 */
const login = (req, res, next) => {
  if (!text(req.body.email) || !text(req.body.password)) {
    return res.status(400).json({ message: 'All fields required' });
  }
  return passport.authenticate('local', { session: false }, (err, user, info) => {
    if (err) return next(err);
    if (!user) {
      return res.status(401).json({ message: info?.message || 'Incorrect email or password' });
    }
    return res.status(200).json({ token: user.generateJWT() });
  })(req, res, next);
};

module.exports = { register, login };
