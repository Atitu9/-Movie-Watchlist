import { AppError } from '../errors/AppError.js';

const SORT_FIELDS = ['title', 'year', 'myRating'];
const ORDERS = ['asc', 'desc'];
const MAX_LIMIT = 100;

function isPositiveInteger(value) {
  const onlyDigits = /^\d+$/.test(value);
  return onlyDigits && Number.isSafeInteger(Number(value)) && Number(value) >= 1;
}

export function validateQuery(req, res, next) {
  const { sort, order, page, limit } = req.query;
  const details = [];

  for (const field of ['genre', 'search', 'sort', 'order', 'page', 'limit']) {
    if (Array.isArray(req.query[field])) {
      throw new AppError(400, 'Validation failed', [
        { field, message: `${field} must be used only once` }
      ]);
    }
  }

  if (sort !== undefined && !SORT_FIELDS.includes(sort)) {
    details.push({ field: 'sort', message: `sort must be one of: ${SORT_FIELDS.join(', ')}` });
  }

  if (order !== undefined && !ORDERS.includes(order)) {
    details.push({ field: 'order', message: 'order must be asc or desc' });
  }

  if (page !== undefined && !isPositiveInteger(page)) {
    details.push({ field: 'page', message: 'page must be a whole number from 1' });
  }

  if (limit !== undefined && (!isPositiveInteger(limit) || Number(limit) > MAX_LIMIT)) {
    details.push({ field: 'limit', message: `limit must be a whole number from 1 to ${MAX_LIMIT}` });
  }

  if (details.length > 0) {
    throw new AppError(400, 'Validation failed', details);
  }

  next();
}
