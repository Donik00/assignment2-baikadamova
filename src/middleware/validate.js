const Event = require('../models/events.model');

// mode 'full' for POST and PUT, 'partial' for PATCH
function validate(mode) {
  return (req, res, next) => {
    const body = req.body;

    if (body === null || typeof body !== 'object' || Array.isArray(body)) {
      return res.status(400).json({
        error: { status: 400, message: 'Request body must be a JSON object' },
      });
    }

    const errors = Event.validate(body, mode === 'partial');
    if (errors.length > 0) {
      return res.status(400).json({
        error: { status: 400, message: 'Validation failed', details: errors },
      });
    }

    next();
  };
}

module.exports = validate;
