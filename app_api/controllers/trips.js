// REST API controllers for trips. Each one queries MongoDB through the
// Mongoose "trips" model with find() and replies with JSON plus an HTTP status.
const mongoose = require('mongoose');
const Trip = mongoose.model('trips');

// Trip codes are 4 letters + 6 digits (same rule as the schema), e.g. GALR210215
const TRIP_CODE = /^[A-Z]{4}\d{6}$/;

/* GET /api/trips - list every trip
   200 + array of trips | 404 if the collection is empty | 500 on database error */
const tripsList = async (req, res) => {
  try {
    const trips = await Trip.find({}).sort({ start: 1 }).lean().exec();
    if (!trips || trips.length === 0) {
      return res.status(404).json({ message: 'No trips found' });
    }
    return res.status(200).json(trips);
  } catch (err) {
    return res.status(500).json({ message: 'Error retrieving trips', error: err.message });
  }
};

/* GET /api/trips/:tripCode - one trip by its code
   200 + array with the matching trip | 400 bad code format | 404 not found | 500 on database error */
const tripsFindByCode = async (req, res) => {
  const tripCode = String(req.params.tripCode || '').trim().toUpperCase();
  if (!TRIP_CODE.test(tripCode)) {
    return res.status(400).json({
      message: `Invalid trip code "${req.params.tripCode}" - expected 4 letters + 6 digits (e.g. GALR210215)`
    });
  }

  try {
    const trip = await Trip.find({ code: tripCode }).lean().exec();
    if (!trip || trip.length === 0) {
      return res.status(404).json({ message: `Trip ${tripCode} not found` });
    }
    return res.status(200).json(trip);
  } catch (err) {
    return res.status(500).json({ message: 'Error retrieving trip', error: err.message });
  }
};

module.exports = { tripsList, tripsFindByCode };
