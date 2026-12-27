const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const DATA_FILE = path.join(__dirname, '..', '..', 'data', 'events.json');

const FIELDS = ['title', 'city', 'date', 'capacity'];
const REQUIRED = ['title', 'city', 'date'];

// ---------- validation rules ----------

function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

const rules = {
  title: (v) => (typeof v === 'string' && v.trim() !== '' ? null : 'title must be a non-empty string'),
  city: (v) => (typeof v === 'string' && v.trim() !== '' ? null : 'city must be a non-empty string'),
  date: (v) => (isValidDate(v) ? null : 'date must be a valid date in format YYYY-MM-DD'),
  capacity: (v) => (Number.isInteger(v) && v > 0 ? null : 'capacity must be an integer greater than 0'),
};

// partial = false for POST and PUT, partial = true for PATCH
function validate(body, partial = false) {
  const errors = [];
  for (const field of FIELDS) {
    if (body[field] === undefined) {
      if (!partial && REQUIRED.includes(field)) {
        errors.push(`${field} is required`);
      }
      continue;
    }
    const error = rules[field](body[field]);
    if (error) errors.push(error);
  }
  return errors;
}

// keeps only the fields of the variant; id, createdAt, updatedAt and unknown fields are dropped
function pickFields(body) {
  const result = {};
  for (const field of FIELDS) {
    if (body[field] !== undefined) result[field] = body[field];
  }
  return result;
}

// ---------- file access ----------

async function readAll() {
  try {
    const text = await fs.readFile(DATA_FILE, 'utf-8');
    return JSON.parse(text);
  } catch (err) {
    if (err.code === 'ENOENT') {
      await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
      await fs.writeFile(DATA_FILE, '[]');
      return [];
    }
    throw err;
  }
}

async function writeAll(events) {
  await fs.writeFile(DATA_FILE, JSON.stringify(events, null, 2));
}

// ---------- data operations ----------

async function findAll(city) {
  const events = await readAll();
  if (city === undefined) return events;
  return events.filter(
    (e) => typeof e.city === 'string' && e.city.toLowerCase() === String(city).toLowerCase()
  );
}

async function findById(id) {
  const events = await readAll();
  return events.find((e) => e.id === id) || null;
}

async function create(data) {
  const now = new Date().toISOString();
  const event = {
    id: crypto.randomUUID(),
    ...pickFields(data),
    createdAt: now,
    updatedAt: now,
  };
  const events = await readAll();
  events.push(event);
  await writeAll(events);
  return event;
}

async function replace(id, data) {
  const events = await readAll();
  const index = events.findIndex((e) => e.id === id);
  if (index === -1) return null;

  const old = events[index];
  const event = {
    id: old.id,
    ...pickFields(data),
    createdAt: old.createdAt,
    updatedAt: new Date().toISOString(),
  };
  events[index] = event;
  await writeAll(events);
  return event;
}

async function update(id, data) {
  const events = await readAll();
  const index = events.findIndex((e) => e.id === id);
  if (index === -1) return null;

  const event = {
    ...events[index],
    ...pickFields(data),
    updatedAt: new Date().toISOString(),
  };
  events[index] = event;
  await writeAll(events);
  return event;
}

async function remove(id) {
  const events = await readAll();
  const index = events.findIndex((e) => e.id === id);
  if (index === -1) return false;

  events.splice(index, 1);
  await writeAll(events);
  return true;
}

module.exports = { validate, findAll, findById, create, replace, update, remove };
