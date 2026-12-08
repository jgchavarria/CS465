# Travlr Getaways (CS 465)

Customer-facing Express + Handlebars (HBS) site, MVC style.

## Module Three
- `app_server/data/trips.json` – trip data (code, name, length, start, resort, perPerson, image, description)
- `app_server/controllers/travel.js` – reads the JSON and renders the `travel` view (errors go to the Express error handler)
- `app_server/views/travel.hbs` – loops over `trips` with `{{#each}}`; `formatDate` / `formatPrice` helpers live in `app.js`
- `app_server/views/layout.hbs` + `partials/` – shared header/footer, registered synchronously at startup

## Module Four (MongoDB + Mongoose)
- `app_api/models/db.js` (moved here in Module Five) – database access module: Mongoose connection (`MONGODB_URI`, default `mongodb://127.0.0.1:27017/travlr`), connection events, clean shutdown; loaded from `app.js`
- `app_api/models/travlr.js` (moved here in Module Five) – Trip schema with validation (required fields, code format, price >= 0, at least one description paragraph); collection `trips`
- `app_server/data/trips.json` – 6 sample trips
- `npm run seed` – validates and loads trips.json into MongoDB (stores `start` as a real Date)
- `npm run trips` – retrieves the trips from MongoDB as JSON (`node scripts/show-trips.js CODE` for one trip)
- Verify with MongoDB Compass / `mongosh`: database `travlr`, collection `trips` should show 6 documents

## Module Five (REST API – `app_api`)
Database access now lives in its own top-level app, `app_api`, mounted at `/api` (Express routes are case-insensitive, so `/API` works too). The website is just another client of the API (separation of concerns).
- `app_api/routes/index.js` – `GET /api/trips` (all trips) and `GET /api/trips/:tripCode` (one trip, e.g. `/api/trips/GALR210215`)
- `app_api/controllers/trips.js` – Mongoose `find()` queries; JSON responses with status codes:
  - `200` trips found · `400` badly formed trip code · `404` no trips / unknown code / unknown API route · `500` database error
- `app_server/controllers/travel.js` – the travel page now `fetch`es `/api/trips` and renders the result (shows the API's message if no trips come back)
- `postman/travlr-api.postman_collection.json` – import into Postman and run (needs MongoDB running, `npm run seed`, `npm start`)

## Module Six (Angular admin SPA – `app_admin`)
- `app_api` now has full CRUD: `GET /api/trips`, `GET /api/trips/:tripCode`, `POST /api/trips` (201), `PUT /api/trips/:tripCode` (200), `DELETE /api/trips/:tripCode` (204); `400` invalid data, `404` unknown trip, `409` duplicate code
- CORS on `/api` allows the SPA at `http://localhost:4200` (override with `ADMIN_ORIGIN`)
- `app_admin/src/app/` – `trip-listing`, `trip-card`, `add-trip`, `edit-trip`, shared `trip-form`, `services/trip-data.service.ts`, `models/trip.ts`; API address is set in `config.ts`
- Trip images are file names from `public/images`

## Module Seven (authentication)
- `POST /api/register` and `POST /api/login` return a JWT (1 hour). `POST`, `PUT` and `DELETE` on trips need `Authorization: Bearer <token>`, otherwise `401`. `GET` stays public
- Users: `app_api/models/user.js` (salted PBKDF2 hash); Passport local strategy and token check in `app_api/config/`
- Admin SPA: login form, `AuthenticationService`, HTTP interceptor, route guard; Add/Edit/Delete show only when logged in
- Setup: copy `.env.example` to `.env` and set `JWT_SECRET`
- Registration is open so the first admin can be created; set `ALLOW_REGISTRATION=false` afterwards

## Run
Terminal 1 (MongoDB running):
```
npm install
npm run seed     # first time only; replaces all trips
npm start        # http://localhost:3000
npm test         # page, schema, API and auth tests (no database needed)
```
Terminal 2:
```
cd app_admin
npm install
npm start        # http://localhost:4200
```
