import { AppError } from '../errors/AppError.js';

const FIELDS = ['title', 'year', 'genreId', 'myRating', 'watched'];

const MAX_ID = 2147483647;

function checkField(field, value) {
  if (field === 'title') {
    if (typeof value !== 'string') return 'Title must be a string';
    if (value.trim() === '') return 'Title must not be empty';
    if (value.trim().length > 100) return 'Title must not be longer than 100 characters';
  }

  if (field === 'year') {
    const currentYear = new Date().getFullYear();
    if (!Number.isInteger(value)) return 'Year must be a whole number';
    if (value < 1888 || value > currentYear) {
      return `Year must be between 1888 and ${currentYear}`;
    }
  }

  if (field === 'genreId') {
    if (!Number.isInteger(value) || value < 1 || value > MAX_ID) {
      return 'Genre ID must be a whole number from 1';
    }
  }

  if (field === 'myRating') {
    if (typeof value !== 'number') return 'My rating must be a number';
    if (value < 1 || value > 10) return 'My rating must be from 1 to 10';
  }

  if (field === 'watched') {
    if (typeof value !== 'boolean') return 'Watched must be true or false';
  }

  return null;
}

function findErrors(body, allFieldsRequired) {
  const details = [];

  for (const field of Object.keys(body)) {
    if (field === 'id') {
      details.push({ field, message: 'ID is created by the database and cannot be set or changed' });
    } else if (!FIELDS.includes(field)) {
      details.push({ field, message: `Unknown field: ${field}` });
    }
  }

  for (const field of FIELDS) {
    if (body[field] === undefined) {
      if (allFieldsRequired) {
        details.push({ field, message: `${field} is required` });
      }
    } else {
      const message = checkField(field, body[field]);
      if (message) {
        details.push({ field, message });
      }
    }
  }

  return details;
}

function validate(req, allFieldsRequired) {
  const body = req.body;

  if (!body || Array.isArray(body)) {
    throw new AppError(400, 'Request body must be a JSON object');
  }

  if (Object.keys(body).length === 0 && !allFieldsRequired) {
    throw new AppError(400, 'Send at least one field to update');
  }

  const details = findErrors(body, allFieldsRequired);
  if (details.length > 0) {
    throw new AppError(400, 'Validation failed', details);
  }
}

export function validateFullMovie(req, res, next) {
  validate(req, true);
  next();
}

export function validatePartialMovie(req, res, next) {
  validate(req, false);
  next();
}
