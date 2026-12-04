// REST API routes, mounted at /api in app.js.
//   GET /api/trips            -> all trips
//   GET /api/trips/:tripCode  -> one trip by code (e.g. /api/trips/GALR210215)
//   POST /api/trips             -> add a trip
//   PUT /api/trips/:tripCode    -> update a trip
//   DELETE /api/trips/:tripCode -> delete a trip
const express = require('express');
const router = express.Router();
const tripsController = require('../controllers/trips');

router
  .route('/trips')
  .get(tripsController.tripsList)
  .post(tripsController.tripsAddTrip);

router
  .route('/trips/:tripCode')
  .get(tripsController.tripsFindByCode)
  .put(tripsController.tripsUpdateTrip)
  .delete(tripsController.tripsDeleteTrip);

module.exports = router;
