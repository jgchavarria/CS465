// Module Seven: authentication and protected endpoints (no database required)
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-only-secret';
const test = require('node:test');
const assert = require('node:assert');
const http = require('http');
const jwt = require('jsonwebtoken');
const app = require('../app');
const User = require('mongoose').model('users');

const mock = new User({ name: 'Test Admin', email: 'admin@travlr.test' });
mock.setPassword('mock-password-1');

let server, base;
test.before(async () => {
  server = http.createServer(app);
  await new Promise((r) => server.listen(0, r));
  base = `http://127.0.0.1:${server.address().port}/api`;
  User.findOne = ({ email }) => ({ exec: async () => (email === mock.email ? mock : null) });
});
test.after(() => server.close());

const send = (method, path, body, token) => fetch(base + path, {
  method,
  headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
  body: body && JSON.stringify(body)
});

test('password is stored only as a salted hash', () => {
  assert.ok(mock.salt && mock.hash && !mock.hash.includes('mock-password-1'));
  assert.ok(mock.validPassword('mock-password-1'));
  assert.ok(!mock.validPassword('wrong'));
});

test('login returns a JWT for the right password', async () => {
  const res = await send('POST', '/login', { email: mock.email, password: 'mock-password-1' });
  assert.strictEqual(res.status, 200);
  const payload = jwt.verify((await res.json()).token, process.env.JWT_SECRET);
  assert.strictEqual(payload.email, mock.email);
});

test('login rejects wrong password, missing fields and non-string input', async () => {
  assert.strictEqual((await send('POST', '/login', { email: mock.email, password: 'nope' })).status, 401);
  assert.strictEqual((await send('POST', '/login', { email: mock.email })).status, 400);
  assert.strictEqual((await send('POST', '/login', { email: { $ne: null }, password: 'x' })).status, 400);
});

test('trip changes are refused without a valid token', async () => {
  const expired = jwt.sign({ exp: 1 }, process.env.JWT_SECRET);
  const forged = jwt.sign({ email: mock.email }, 'some-other-secret');
  for (const [method, path] of [['POST', '/trips'], ['PUT', '/trips/GALR210215'], ['DELETE', '/trips/GALR210215']]) {
    for (const token of [undefined, 'garbage', expired, forged]) {
      assert.strictEqual((await send(method, path, undefined, token)).status, 401, `${method} ${token}`);
    }
  }
});

test('a valid token gets past authentication', async () => {
  const res = await send('PUT', '/trips/not-a-code', {}, mock.generateJWT());
  assert.strictEqual(res.status, 400); // reached the controller
});
