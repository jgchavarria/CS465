require('dotenv').config(); // loads JWT_SECRET from .env
if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET is not set. Copy .env.example to .env and set a long random value.');
}

var createError = require('http-errors');
var express = require('express');
var fs = require('fs');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
var passport = require('passport');
var hbs = require('hbs');

var indexRouter = require('./app_server/routes/index');
var usersRouter = require('./app_server/routes/users');
var travelRouter = require('./app_server/routes/travel');

// Database access (Mongoose connection + models) now lives in the API layer
require('./app_api/models/db');
require('./app_api/config/passport');
var apiRouter = require('./app_api/routes/index');

var app = express();

// view engine setup
app.set('views', path.join(__dirname, 'app_server', 'views'));

// register handlebars partials (header and footer) synchronously so they are
// guaranteed to exist before the first request is served
var partialsDir = path.join(__dirname, 'app_server', 'views', 'partials');
fs.readdirSync(partialsDir)
  .filter(function(file) { return path.extname(file) === '.hbs'; })
  .forEach(function(file) {
    hbs.registerPartial(
      path.basename(file, '.hbs'),
      fs.readFileSync(path.join(partialsDir, file), 'utf8')
    );
  });
// helper used by the partials to mark the current nav item
hbs.registerHelper('eq', (a, b) => a === b);
// format an ISO date string from trips.json, e.g. "February 15, 2026"
hbs.registerHelper('formatDate', (iso) => {
  const d = new Date(iso);
  if (isNaN(d)) return iso;
  return d.toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC'
  });
});
// format a price string/number from trips.json as US currency
hbs.registerHelper('formatPrice', (amount) => {
  const n = Number(amount);
  if (isNaN(n)) return amount;
  return n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
});

app.set('view engine', 'hbs');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(passport.initialize());
app.use(express.static(path.join(__dirname, 'public')));

// CORS: let the Angular admin SPA (ng serve, port 4200) call the API.
// Set ADMIN_ORIGIN if the SPA is served from somewhere else.
const adminOrigin = process.env.ADMIN_ORIGIN || 'http://localhost:4200';
app.use('/api', (req, res, next) => {
  res.header('Access-Control-Allow-Origin', adminOrigin);
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/travel', travelRouter);
app.use('/api', apiRouter);   // REST API (Express routing is case-insensitive, so /API works too)

// catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});

// error handler
app.use(function(err, req, res, next) {
  // API callers get JSON with the status code, not an HTML error page
  if (req.originalUrl.toLowerCase().startsWith('/api')) {
    return res.status(err.status || 500).json({ message: err.message });
  }

  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;
