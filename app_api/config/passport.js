// Passport "local" strategy: check an email + password against the users collection
const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const User = require('mongoose').model('users');

passport.use(new LocalStrategy({ usernameField: 'email' }, async (email, password, done) => {
  try {
    // only plain strings, so a body like {"$ne": null} never reaches the query
    if (typeof email !== 'string' || typeof password !== 'string') {
      return done(null, false);
    }
    const user = await User.findOne({ email: email.trim().toLowerCase() }).exec();
    // same message either way, so callers cannot learn which emails exist
    if (!user || !user.validPassword(password)) {
      return done(null, false, { message: 'Incorrect email or password' });
    }
    return done(null, user);
  } catch (err) {
    return done(err);
  }
}));
