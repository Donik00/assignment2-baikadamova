# Assignment 2 - Web Application Architecture with Express

The Events API from Assignment 1, rebuilt with Express 5 in an MVC structure with custom middleware. Data is stored in `data/events.json`.

## Student

| | |
|---|---|
| Full name | Sabira Baikadamova |
| Group | SE-2533 |
| Last digit of student ID | 5 |
| Variant | 5 - Events (`/api/events`) |

Fields: `title` (string, required), `city` (string, required), `date` (`YYYY-MM-DD`, required), `capacity` (integer > 0, optional). `id`, `createdAt`, `updatedAt` are set by the server. Filter: `city`.

## How to install and run

Requires Node.js 22 or newer.

```bash
npm install      # installs express
npm start        # runs the server on http://localhost:3000
npm run dev      # runs the server and restarts it on file changes
```

## Endpoints

| Method | Path | Middleware | Success | Errors |
|---|---|---|---|---|
| GET | `/` | - | 200, API info | - |
| GET | `/api/events` | - | 200, list, optional `?city=` | - |
| GET | `/api/events/:id` | - | 200 | 404 |
| POST | `/api/events` | validation | 201 + Location | 400 |
| PUT | `/api/events/:id` | validation (all fields) | 200 | 400, 404 |
| PATCH | `/api/events/:id` | validation (fields sent) | 200 | 400, 404 |
| DELETE | `/api/events/:id` | - | 204 | 404 |

An unsupported method on a known path returns 405 with an `Allow` header. Any other path returns 404.

## Project structure

```
src/
  app.js                         creates the app, registers middleware and routes
  server.js                      reads PORT and starts the app
  routes/events.routes.js        maps method + path to middleware and controller
  controllers/info.controller.js GET / info
  controllers/events.controller.js reads req, calls the model, sends JSON
  models/events.model.js         file access with fs/promises and validation rules
  middleware/requestId.js        request ID and X-Request-Id header
  middleware/logger.js           logs every request
  middleware/validate.js         reusable body validation for POST, PUT, PATCH
  middleware/methodNotAllowed.js 405 with Allow header
  middleware/notFound.js         404 for unknown paths
  middleware/errorHandler.js     centralized error handler
```

## Architecture

A request first goes through the application-level middleware in `app.js`: `requestId` gives it an ID, `logger` starts timing it and `express.json()` parses the body. Then the events router matches the method and path; for POST, PUT and PATCH the `validate` middleware checks the body with the rules from the model and returns 400 if something is wrong. The controller reads `req.params`, `req.query` and `req.body`, calls a model function and sends the JSON response with the right status code. The model is the only layer that reads and writes `data/events.json`. Unknown paths go to `notFound`, and any error, including errors from async code, goes to `errorHandler`, which is registered last.

## What Express replaced

Compared with Assignment 1, where everything was written by hand with the `http` module:

1. Routing: `split('/')` and `if` checks were replaced by `express.Router()` and `router.route()`.
2. Body parsing: reading the request stream in chunks and `JSON.parse` were replaced by `express.json()`.
3. URL parsing: `new URL()` and `searchParams.get()` were replaced by `req.query`, and `parts[2]` by `req.params.id`.
4. Sending responses: `res.writeHead()` + `JSON.stringify()` + `res.end()` were replaced by `res.status().json()`.
5. Error handling: one big `try/catch` around the router was replaced by an error-handling middleware; Express 5 passes errors from async handlers to it automatically.

## Response format

- One record: `{ "data": { ... } }`
- A list: `{ "count": 2, "data": [ ... ] }`
- Validation error: `{ "error": { "status": 400, "message": "Validation failed", "details": ["title is required"] } }`
- Invalid JSON: `{ "error": { "status": 400, "message": "Invalid JSON in request body" } }`
- Server error: `{ "error": { "status": 500, "message": "Internal server error", "requestId": "..." } }`

## AI usage statement

Claude (Anthropic) was used to explain the assignment and Express concepts, and to help write and check the code.
