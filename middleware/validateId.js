import { AppError } from '../errors/AppError.js';

const MAX_ID = 2147483647;

export function validateId(req, res, next) {
  const { id } = req.params;

  if (!/^\d+$/.test(id) || Number(id) > MAX_ID) {
    throw new AppError(400, 'ID must be a whole number');
  }

  next();
}
