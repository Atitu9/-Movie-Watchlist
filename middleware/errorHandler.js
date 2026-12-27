import { STATUS_CODES } from 'node:http';
import { AppError } from '../errors/AppError.js';

const DATABASE_ERRORS = {
  23505: { status: 409, message: 'A movie with this title and year already exists' },
  23503: { status: 400, message: 'Selected genre does not exist' }
};

export function apiNotFound(req, res) {
  throw new AppError(404, `Route ${req.method} ${req.originalUrl} does not exist`);
}

export function methodNotAllowed(allowedMethods) {
  return (req, res) => {
    res.set('Allow', allowedMethods);
    throw new AppError(405, `${req.method} is not supported here. Use: ${allowedMethods}`);
  };
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  const requestId = req.requestId;

  if (err.details) {
    return res.status(err.status).json({ error: err.message, details: err.details, requestId });
  }

  const databaseError = DATABASE_ERRORS[err.code];
  if (databaseError) {
    console.error(`Database error ${err.code} (request ${requestId}):`, err.message);
    const { status, message } = databaseError;
    return res.status(status).json({ error: STATUS_CODES[status], message, requestId });
  }

  const status = err.status || 500;
  let message = err.message;

  if (err.type === 'entity.parse.failed') {
    message = 'Invalid JSON in request body';
  }

  if (status === 500) {
    console.error(`Unexpected error (request ${requestId}):`, err);
    message = 'Something went wrong on the server';
  }

  res.status(status).json({ error: STATUS_CODES[status], message, requestId });
}
