import express from 'express';
import * as movieController from '../controllers/movieController.js';
import { validateFullMovie, validatePartialMovie } from '../middleware/validateMovie.js';
import { validateQuery } from '../middleware/validateQuery.js';
import { validateId } from '../middleware/validateId.js';
import { methodNotAllowed } from '../middleware/errorHandler.js';

const router = express.Router();

router.route('/')
  .get(validateQuery, movieController.getMovies)
  .post(validateFullMovie, movieController.createMovie)
  .all(methodNotAllowed('GET, POST'));

router.route('/stats')
  .get(movieController.getStats)
  .all(methodNotAllowed('GET'));

router.route('/:id')
  .get(validateId, movieController.getMovie)
  .put(validateId, validateFullMovie, movieController.replaceMovie)
  .patch(validateId, validatePartialMovie, movieController.updateMovie)
  .delete(validateId, movieController.deleteMovie)
  .all(methodNotAllowed('GET, PUT, PATCH, DELETE'));

router.route('/:id/watch')
  .patch(validateId, movieController.watchMovie)
  .all(methodNotAllowed('PATCH'));

export default router;
