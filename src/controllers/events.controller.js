const Event = require('../models/events.model');

function notFound(res) {
  return res.status(404).json({ error: { status: 404, message: 'Event not found' } });
}

async function list(req, res) {
  const events = await Event.findAll(req.query.city);
  res.status(200).json({ count: events.length, data: events });
}

async function getOne(req, res) {
  const event = await Event.findById(req.params.id);
  if (!event) return notFound(res);
  res.status(200).json({ data: event });
}

async function create(req, res) {
  const event = await Event.create(req.body);
  res.set('Location', `/api/events/${event.id}`);
  res.status(201).json({ data: event });
}

async function replace(req, res) {
  const event = await Event.replace(req.params.id, req.body);
  if (!event) return notFound(res);
  res.status(200).json({ data: event });
}

async function update(req, res) {
  const event = await Event.update(req.params.id, req.body);
  if (!event) return notFound(res);
  res.status(200).json({ data: event });
}

async function remove(req, res) {
  const deleted = await Event.remove(req.params.id);
  if (!deleted) return notFound(res);
  res.status(204).end();
}

module.exports = { list, getOne, create, replace, update, remove };
