// The travel page now gets its trips from the REST API (/api/trips) instead of
// reading trips.json or querying MongoDB directly - the website is just another
// client of the API (separation of concerns).

// Build the API URL from the incoming request so it works on any host/port.
// Set API_BASE_URL (e.g. http://localhost:3000/api) to point somewhere else.
const apiBase = (req) => process.env.API_BASE_URL || `${req.protocol}://${req.get('host')}/api`;

const renderTravel = (res, trips, message) =>
  res.render('travel', {
    title: 'Travel - Travlr Getaways',
    page: 'travel',
    trips,
    message
  });

/* GET travel view - fetch trips from the API and hand them to the view */
const travelList = async (req, res) => {
  let trips = [];
  let message;

  try {
    const response = await fetch(`${apiBase(req)}/trips`, {
      method: 'GET',
      headers: { Accept: 'application/json' }
    });
    const body = await response.json();

    if (!response.ok) {
      message = body.message || `API error (${response.status})`;
    } else if (!Array.isArray(body) || body.length === 0) {
      message = 'No trips exist in our database!';
    } else {
      trips = body;
    }
  } catch (err) {
    message = 'Unable to load trips right now: ' + err.message;
  }

  renderTravel(res, trips, message);
};

module.exports = { travelList };
