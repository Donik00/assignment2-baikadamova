function getInfo(req, res) {
  res.status(200).json({
    name: 'Sabira Baikadamova',
    group: 'SE-2533',
    variant: 5,
    resource: 'events',
    endpoints: [
      'GET /',
      'GET /api/events',
      'GET /api/events?city=<value>',
      'GET /api/events/:id',
      'POST /api/events',
      'PUT /api/events/:id',
      'PATCH /api/events/:id',
      'DELETE /api/events/:id',
    ],
  });
}

module.exports = { getInfo };
