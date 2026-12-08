// REST API routes, mounted at /api in app.js.
//   GET /api/trips            -> all trips
//   GET /api/trips/:tripCode  -> one trip by code (e.g. /api/trips/GALR210215)
//   POST /api/trips             -> add a trip
//   PUT /api/trips/:tripCode    -> update a trip
//   DELETE /api/trips/:tripCode -> delete a trip
//   POST /api/register          -> create an admin user, returns a token
//   POST /api/login             -> returns a token
// POST, PUT and DELETE on trips require a valid token.
const express = require('express');
const router = express.Router();
const tripsController = require('../controllers/trips');
const authController = require('../controllers/authentication');
const authenticateJWT = require('../config/authenticate-jwt');

router.post('/register', authController.register);
router.post('/login', authController.login);

router
  .route('/trips')
  .get(tripsController.tripsList)
  .post(authenticateJWT, tripsController.tripsAddTrip);

router
  .route('/trips/:tripCode')
  .get(tripsController.tripsFindByCode)
  .put(authenticateJWT, tripsController.tripsUpdateTrip)
  .delete(authenticateJWT, tripsController.tripsDeleteTrip);

module.exports = router;
