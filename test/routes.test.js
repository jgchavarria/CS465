// Smoke tests: every route renders, /travel is built from the REST API, and the
// API returns the right JSON + HTTP status codes.
// Run with: npm test   (uses Node's built-in test runner, no extra packages)
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-only-secret'; // keep db.js from connecting during route tests
const test = require('node:test');
const assert = require('node:assert');
const http = require('http');
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');
const app = require('../app');

// --- Stand-in for MongoDB: the tests swap Trip.find() for an in-memory version
// so they run without a database. The real controllers still call find().
const Trip = require('mongoose').model('trips');
const realFind = Trip.find;
let dbMode = 'data'; // 'data' | 'empty' | 'error'
const query = (filter) => {
  const run = async () => {
    if (dbMode === 'error') throw new Error('simulated database failure');
    if (dbMode === 'empty') return [];
    const rows = trips.filter((t) => !filter || !filter.code || t.code === filter.code);
    return JSON.parse(JSON.stringify(rows));
  };
  const q = { sort: () => q, lean: () => q, exec: run, then: (a, b) => run().then(a, b) };
  return q;
};

const trips = JSON.parse(
  fs.readFileSync(path.join(__dirname, '..', 'app_server', 'data', 'trips.json'), 'utf8')
);

let server;
let base;
test.before(async () => {
  server = http.createServer(app);
  await new Promise((r) => server.listen(0, r));
  base = `http://127.0.0.1:${server.address().port}`;
  Trip.find = query;
});
test.beforeEach(() => { dbMode = 'data'; });
test.after(() => { Trip.find = realFind; server.close(); });

const get = (p) =>
  new Promise((resolve, reject) => {
    http.get(base + p, (res) => {
      let body = '';
      res.on('data', (c) => (body += c));
      res.on('end', () => resolve({ status: res.statusCode, type: res.headers['content-type'] || '', body }));
    }).on('error', reject);
  });

for (const p of ['/', '/travel', '/rooms', '/meals', '/news', '/about', '/contact']) {
  test(`GET ${p} renders with shared layout`, async () => {
    const { status, body } = await get(p);
    assert.strictEqual(status, 200);
    assert.match(body, /<div id="header">/);
    assert.match(body, /<div id="footer">/);
  });
}

test('/travel renders one list item per trip in trips.json', async () => {
  const { body } = await get('/travel');
  const count = (body.match(/<li class="trip"/g) || []).length;
  assert.strictEqual(count, trips.length);
});

test('/travel shows each trip\'s JSON fields', async () => {
  const { body } = await get('/travel');
  for (const t of trips) {
    assert.ok(body.includes(`data-code="${t.code}"`), `code ${t.code}`);
    assert.ok(body.includes(`src="/images/${t.image}"`), `image ${t.image}`);
    assert.ok(body.includes(t.resort.replace(/&/g, "&amp;")), `resort ${t.resort}`);
    assert.ok(body.includes(t.length), `length ${t.length}`);
    // names contain curly apostrophes; compare against HBS-escaped output
    assert.ok(body.includes(t.name.replace(/&/g, '&amp;')), `name ${t.name}`);
  }
  assert.match(body, /\$799\.00/);
  assert.match(body, /February 15, 2027/);
});

test('every trip image exists in public/images', () => {
  for (const t of trips) {
    assert.ok(fs.existsSync(path.join(__dirname, '..', 'public', 'images', t.image)), t.image);
  }
});

test('unknown route returns 404', async () => {
  const { status } = await get('/nope');
  assert.strictEqual(status, 404);
});

// --- Module Four: Trip schema validation (no database required) ---

test('every trip in trips.json passes Trip schema validation', async () => {
  for (const t of trips) await new Trip(t).validate();
});

test('Trip schema rejects missing/invalid fields', async () => {
  const err = await new Trip({ code: 'bad', perPerson: -5, description: [] }).validate().catch((e) => e);
  for (const f of ['code', 'name', 'length', 'start', 'resort', 'perPerson', 'image', 'description']) {
    assert.ok(err.errors[f], `expected validation error for ${f}`);
  }
});

// --- Module Five: REST API (app_api) ---
test('GET /api/trips returns 200 and every trip as JSON', async () => {
  const { status, type, body } = await get('/api/trips');
  assert.strictEqual(status, 200);
  assert.match(type, /application\/json/);
  const data = JSON.parse(body);
  assert.ok(Array.isArray(data));
  assert.deepStrictEqual(data.map((t) => t.code).sort(), trips.map((t) => t.code).sort());
});

test('GET /api/trips/:tripCode returns 200 and just that trip', async () => {
  const { status, body } = await get('/api/trips/GALR210215');
  assert.strictEqual(status, 200);
  const data = JSON.parse(body);
  assert.strictEqual(data.length, 1);
  assert.strictEqual(data[0].code, 'GALR210215');
  assert.strictEqual(data[0].name, 'Gale Reef');
});

test('trip code lookup is case-insensitive', async () => {
  const { status, body } = await get('/api/trips/galr210215');
  assert.strictEqual(status, 200);
  assert.strictEqual(JSON.parse(body)[0].code, 'GALR210215');
});

test('/API (upper case) reaches the same endpoint', async () => {
  const { status } = await get('/API/trips');
  assert.strictEqual(status, 200);
});

test('unknown trip code returns 404 with a JSON message', async () => {
  const { status, type, body } = await get('/api/trips/ZZZZ999999');
  assert.strictEqual(status, 404);
  assert.match(type, /application\/json/);
  assert.match(JSON.parse(body).message, /not found/);
});

test('badly formed trip code returns 400', async () => {
  const { status, body } = await get('/api/trips/not-a-code');
  assert.strictEqual(status, 400);
  assert.match(JSON.parse(body).message, /Invalid trip code/);
});

test('empty trips collection returns 404', async () => {
  dbMode = 'empty';
  const { status, body } = await get('/api/trips');
  assert.strictEqual(status, 404);
  assert.strictEqual(JSON.parse(body).message, 'No trips found');
});

test('database failure returns 500 with a JSON message', async () => {
  dbMode = 'error';
  for (const p of ['/api/trips', '/api/trips/GALR210215']) {
    const { status, body } = await get(p);
    assert.strictEqual(status, 500, p);
    assert.match(JSON.parse(body).error, /simulated database failure/);
  }
});

test('unknown /api route returns a JSON 404, not the HTML error page', async () => {
  const { status, type } = await get('/api/nope');
  assert.strictEqual(status, 404);
  assert.match(type, /application\/json/);
});

test('/travel shows the API error message when no trips come back', async () => {
  dbMode = 'empty';
  const { status, body } = await get('/travel');
  assert.strictEqual(status, 200);
  assert.match(body, /No trips found/);
  assert.strictEqual((body.match(/<li class="trip"/g) || []).length, 0);
});

// --- Module Six: write endpoints (Mongoose methods swapped out, no database) ---
const send = async (method, p, body) => {
  const res = await fetch(base + p, {
    method,
    headers: {
      Authorization: `Bearer ${jwt.sign({ email: 'admin@travlr.test' }, process.env.JWT_SECRET)}`,
      ...(body && { 'Content-Type': 'application/json' })
    },
    body: body ? JSON.stringify(body) : undefined
  });
  const text = await res.text();
  return { status: res.status, headers: res.headers, body: text ? JSON.parse(text) : null };
};
const chain = (value) => ({ lean: () => ({ exec: async () => value }) });

test('POST /api/trips returns 201 with the new trip', async (t) => {
  t.mock.method(Trip, 'create', async (data) => data);
  const res = await send('POST', '/api/trips', { ...trips[0], extra: 'ignored' });
  assert.strictEqual(res.status, 201);
  assert.strictEqual(res.body.code, trips[0].code);
  assert.strictEqual(res.body.extra, undefined);
});

test('POST maps validation errors to 400 and duplicate codes to 409', async (t) => {
  const create = t.mock.method(Trip, 'create', async (data) => new Trip(data).validate());
  assert.strictEqual((await send('POST', '/api/trips', { code: 'bad' })).status, 400);
  create.mock.mockImplementation(async () => { throw Object.assign(new Error('dup'), { code: 11000 }); });
  assert.strictEqual((await send('POST', '/api/trips', trips[0])).status, 409);
});

test('PUT returns 200 for a known trip and 404 for an unknown one', async (t) => {
  const update = t.mock.method(Trip, 'findOneAndUpdate', (filter, change) => chain({ ...filter, ...change.$set }));
  const ok = await send('PUT', '/api/trips/GALR210215', { name: 'Renamed' });
  assert.strictEqual(ok.status, 200);
  assert.strictEqual(ok.body.name, 'Renamed');
  update.mock.mockImplementation(() => chain(null));
  assert.strictEqual((await send('PUT', '/api/trips/ZZZZ999999', { name: 'x' })).status, 404);
});

test('DELETE returns 204, 404 for unknown, 400 for a bad code', async (t) => {
  const del = t.mock.method(Trip, 'findOneAndDelete', () => chain(trips[0]));
  assert.strictEqual((await send('DELETE', '/api/trips/GALR210215')).status, 204);
  del.mock.mockImplementation(() => chain(null));
  assert.strictEqual((await send('DELETE', '/api/trips/ZZZZ999999')).status, 404);
  assert.strictEqual((await send('DELETE', '/api/trips/nope')).status, 400);
});

test('CORS preflight allows the Angular dev server', async () => {
  const res = await send('OPTIONS', '/api/trips/GALR210215');
  assert.strictEqual(res.status, 204);
  assert.strictEqual(res.headers.get('access-control-allow-origin'), 'http://localhost:4200');
  assert.match(res.headers.get('access-control-allow-methods'), /PUT, DELETE/);
});
