// User schema/model for admin accounts. Collection name: "users".
// Passwords are never stored: only a random salt and a PBKDF2 hash.
const crypto = require('crypto');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');

const userSchema = new mongoose.Schema({
  email: { type: String, required: [true, 'Email is required'], unique: true, trim: true, lowercase: true,
           match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email address'] },
  name:  { type: String, required: [true, 'Name is required'], trim: true },
  hash:  String,
  salt:  String
});

const hashPassword = (password, salt) => crypto.pbkdf2Sync(password, salt, 210000, 64, 'sha512');

userSchema.methods.setPassword = function (password) {
  this.salt = crypto.randomBytes(16).toString('hex');
  this.hash = hashPassword(password, this.salt).toString('hex');
};

userSchema.methods.validPassword = function (password) {
  return crypto.timingSafeEqual(Buffer.from(this.hash, 'hex'), hashPassword(password, this.salt));
};

// Signed token the admin SPA sends back on every protected request
userSchema.methods.generateJWT = function () {
  return jwt.sign(
    { _id: this._id, email: this.email, name: this.name },
    process.env.JWT_SECRET,
    { algorithm: 'HS256', expiresIn: '1h' }
  );
};

module.exports = mongoose.model('users', userSchema);
