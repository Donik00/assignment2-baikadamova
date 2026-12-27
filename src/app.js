const express = require('express');
const requestId = require('./middleware/requestId');
const logger = require('./middleware/logger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');
const methodNotAllowed = require('./middleware/methodNotAllowed');
const { getInfo } = require('./controllers/info.controller');
const eventsRouter = require('./routes/events.routes');

const app = express();

// 1. request ID, 2. logger, 3. JSON body parser
app.use(requestId);
app.use(logger);
app.use(express.json());

// 4. info route and resource router
app.route('/').get(getInfo).all(methodNotAllowed('GET'));
app.use('/api/events', eventsRouter);

// 5. unknown paths, 6. error handler (always last)
app.use(notFound);
app.use(errorHandler);

module.exports = app;
