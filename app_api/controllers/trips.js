// REST API controllers for trips. Each one queries or changes MongoDB through the
// Mongoose "trips" model and replies with JSON plus an HTTP status.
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
  const tripCode = readTripCode(req, res);
  if (!tripCode) return;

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

// Fields a client is allowed to write; anything else in the request body is ignored.
const FIELDS = ['code', 'name', 'length', 'start', 'resort', 'perPerson', 'image', 'description'];

const pickTripFields = (body = {}) => {
  const data = {};
  FIELDS.forEach((field) => {
    if (body[field] !== undefined) data[field] = body[field];
  });
  // drop blank paragraphs so an "empty" description fails validation
  if (data.description !== undefined) {
    data.description = [].concat(data.description).filter((p) => String(p ?? '').trim() !== '');
  }
  return data;
};

// Turn a Mongoose/MongoDB write error into the right HTTP status
const sendWriteError = (res, err, action) => {
  if (err.code === 11000) {
    return res.status(409).json({ message: 'A trip with that code already exists' });
  }
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({ message: err.message });
  }
  return res.status(500).json({ message: `Error ${action} trip`, error: err.message });
};

// Read and check the :tripCode parameter; replies 400 and returns null if it is malformed
const readTripCode = (req, res) => {
  const tripCode = String(req.params.tripCode || '').trim().toUpperCase();
  if (!TRIP_CODE.test(tripCode)) {
    res.status(400).json({
      message: `Invalid trip code "${req.params.tripCode}" - expected 4 letters + 6 digits (e.g. GALR210215)`
    });
    return null;
  }
  return tripCode;
};

/* POST /api/trips - add a trip
   201 + new trip | 400 validation error | 409 duplicate code | 500 on database error */
const tripsAddTrip = async (req, res) => {
  try {
    const trip = await Trip.create(pickTripFields(req.body));
    return res.status(201).json(trip);
  } catch (err) {
    return sendWriteError(res, err, 'adding');
  }
};

/* PUT /api/trips/:tripCode - update a trip (the code in the URL identifies it)
   200 + updated trip | 400 bad code or validation error | 404 not found | 409 duplicate code | 500 */
const tripsUpdateTrip = async (req, res) => {
  const tripCode = readTripCode(req, res);
  if (!tripCode) return;

  try {
    const trip = await Trip.findOneAndUpdate(
      { code: tripCode },
      { $set: pickTripFields(req.body) },
      { new: true, runValidators: true }
    ).lean().exec();
    if (!trip) {
      return res.status(404).json({ message: `Trip ${tripCode} not found` });
    }
    return res.status(200).json(trip);
  } catch (err) {
    return sendWriteError(res, err, 'updating');
  }
};

/* DELETE /api/trips/:tripCode - remove a trip
   204 no content | 400 bad code | 404 not found | 500 on database error */
const tripsDeleteTrip = async (req, res) => {
  const tripCode = readTripCode(req, res);
  if (!tripCode) return;

  try {
    const trip = await Trip.findOneAndDelete({ code: tripCode }).lean().exec();
    if (!trip) {
      return res.status(404).json({ message: `Trip ${tripCode} not found` });
    }
    return res.status(204).end();
  } catch (err) {
    return sendWriteError(res, err, 'deleting');
  }
};

module.exports = { tripsList, tripsFindByCode, tripsAddTrip, tripsUpdateTrip, tripsDeleteTrip };
