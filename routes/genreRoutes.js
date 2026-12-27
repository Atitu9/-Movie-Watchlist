import express from 'express';
import * as genreController from '../controllers/genreController.js';
import { methodNotAllowed } from '../middleware/errorHandler.js';

const router = express.Router();

router.route('/')
  .get(genreController.getGenres)
  .all(methodNotAllowed('GET'));

export default router;
