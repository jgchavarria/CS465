# Travlr Getaways

A full stack travel booking application built for CS 465: Full Stack Development at Southern New Hampshire University. It has a customer-facing website built with Express and Handlebars, a REST API backed by MongoDB, and a secured Angular single-page application (SPA) for administrators.

**Author:** Jorge Chavarria

## Tech Stack

- **Customer site:** Node.js, Express, Handlebars, HTML, CSS
- **Admin SPA:** Angular 20, TypeScript, Bootstrap
- **API:** Express REST API
- **Database:** MongoDB with Mongoose
- **Security:** Passport, JSON Web Tokens (JWT), salted PBKDF2 password hashing
- **Testing:** Postman and automated tests run with `npm test`

## Project Structure

| Folder | Purpose |
| --- | --- |
| `app_server/` | Routes, controllers, and Handlebars views for the customer site |
| `app_api/` | REST API, Mongoose models, and authentication |
| `app_admin/` | Angular admin SPA |
| `public/` | Static assets such as images and stylesheets |
| `postman/` | Postman collection for testing the API |
| `scripts/` | Database seed and utility scripts |
| `test/` | Automated tests |

## API Endpoints

| Method | Endpoint | Purpose | Token required |
| --- | --- | --- | --- |
| GET | `/api/trips` | List all trips | No |
| GET | `/api/trips/:tripCode` | Get one trip | No |
| POST | `/api/trips` | Add a trip | Yes |
| PUT | `/api/trips/:tripCode` | Update a trip | Yes |
| DELETE | `/api/trips/:tripCode` | Delete a trip | Yes |
| POST | `/api/register` | Create a user and return a JWT | No |
| POST | `/api/login` | Log in and return a JWT | No |

## Running the Project

You will need Node.js and a running MongoDB instance.

1. Copy `.env.example` to `.env` and set `JWT_SECRET`.
2. Start the customer site and API:
   ```
   npm install
   npm run seed     # first time only; replaces all trips
   npm start        # http://localhost:3000
   ```
3. In a second terminal, start the admin SPA:
   ```
   cd app_admin
   npm install
   npm start        # http://localhost:4200
   ```
4. Run the automated tests from the project root with `npm test`.

Registration is open so the first admin account can be created. Set `ALLOW_REGISTRATION=false` afterward.

---

# Journal Reflection

## Architecture

**Compare and contrast the types of frontend development you used in your full stack project, including Express HTML, JavaScript, and the single-page application (SPA).**

I used three approaches to the frontend, and each one built on the limits of the last. I started with Express serving static HTML. It was simple and fast to set up, but every piece of content was hardcoded, so changing a trip meant editing a file. I then used JavaScript on the server with Handlebars templates, which let me separate the layout from the data and generate pages by looping over trips, first from a JSON file and later from the database through my API. This works well for the customer site, where the server can return a finished page.

For the admin side, I built an SPA in Angular with TypeScript. Unlike the Express site, which renders a new page on the server for each request, the SPA loads once in the browser, handles its own routing, and exchanges JSON with the API to update the view. That makes it a better fit for an interactive dashboard where an administrator is constantly adding, editing, and deleting records. The tradeoff is more complexity, including services, client-side state, route guards, CORS, and a separate build process.

**Why did the backend use a NoSQL MongoDB database?**

MongoDB stores data as flexible, JSON-like documents, which matches how the rest of the application already works. A trip is a natural document with a code, name, dates, resort, price, image, and description, and it doesn't need to be split across several tables and joined back together. Since the stack is JavaScript and TypeScript from end to end, data can move from the database to the API to the frontend with very little translation. I also used Mongoose so I could keep that flexibility while still enforcing a schema and validation, such as required fields, a trip code format, and a price that can't be negative.

## Functionality

**How is JSON different from JavaScript and how does JSON tie together the frontend and backend development pieces?**

JavaScript is a programming language, while JSON (JavaScript Object Notation) is a text format for representing data. JavaScript can contain functions, logic, and comments. JSON cannot. It is limited to objects, arrays, strings, numbers, booleans, and null, and its keys must be in double quotes. JSON ties this project together by acting as the shared language between its parts. The API returns trips as JSON, the Express site fetches that JSON to render the travel page, and the Angular SPA sends and receives JSON for every create, read, update, and delete operation. Neither frontend needs to know how MongoDB works. They only need to know the shape of the JSON.

**Provide instances in the full stack process when you refactored code to improve functionality and efficiencies, and name the benefits that come from reusable user interface (UI) components.**

I refactored at several points. I converted static HTML into Handlebars templates with a shared layout and partials, so the header and footer live in one place. I replaced hardcoded trip content with data from a JSON file, then replaced the file with MongoDB. I later moved all database access into its own `app_api` application, which made the customer website just another client of the API and let the Angular app reuse the same endpoints. In the SPA, I kept HTTP calls in a trip data service, shared one trip form between the add and edit screens, and used an HTTP interceptor to attach the JWT to requests so I didn't have to repeat that logic.

Reusable UI components like the trip card and trip form reduce duplicated code, keep the interface consistent, and make the application easier to test and maintain. A fix or design change can be made once and show up everywhere the component is used.

## Testing

**Explain your understanding of methods, endpoints, and security in a full stack application.**

An endpoint is a URL that exposes a resource, and the HTTP method describes what the client wants to do with it. In this project, GET retrieves trips, POST creates one, PUT updates one, and DELETE removes one. The same path can behave very differently depending on the method, so each combination has to be tested on its own. That includes the failure cases: I expect a 400 for invalid data, a 404 for a trip that doesn't exist, and a 409 for a duplicate trip code, in addition to the 200, 201, and 204 responses for successful requests. I used Postman to test the API directly, automated tests to catch regressions, and the browser to confirm the full flow worked from the UI to the database.

Security adds another layer to all of this. Once I protected the write endpoints with JWT authentication, a valid request was no longer enough. It also needed a valid token, so I had to log in first, pass the token in the Authorization header, and confirm that requests without one were rejected with a 401. It also taught me that hiding a button or guarding a route in Angular only improves the user experience. Anyone can call an API directly, so the real protection has to be enforced on the server.

## Reflection

**How has this course helped you in reaching your professional goals? What skills have you learned, developed, or mastered in this course to help you become a more marketable candidate in your career field?**

My goal is to move into a career in tech, and I also run Studio Frontera, a freelance web design business. This course helps with both. Before, it was easy to think of a website as the pages people see. Now I understand how to build what is behind those pages: the server, the API, the database, and the authentication that controls who can change the data. That expands what I can speak to in an interview and what I can realistically offer a client.

The skills I developed most were designing REST APIs, modeling data in MongoDB with Mongoose, building an Angular SPA, implementing JWT authentication, testing with Postman, and managing work with Git branches. I wouldn't say I have mastered all of them, but I have used each one in a working application and I know how they fit together. Having a complete project that I can show an employer, along with the history of how it evolved module by module, makes me a more marketable candidate than a list of technologies on a resume would.
