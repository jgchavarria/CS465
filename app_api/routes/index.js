// REST API routes, mounted at /api in app.js.
//   GET /api/trips            -> all trips
//   GET /api/trips/:tripCode  -> one trip by code (e.g. /api/trips/GALR210215)
const express = require('express');
const router = express.Router();
const tripsController = require('../controllers/trips');

router
  .route('/trips')
  .get(tripsController.tripsList);

router
  .route('/trips/:tripCode')
  .get(tripsController.tripsFindByCode);

module.exports = router;
