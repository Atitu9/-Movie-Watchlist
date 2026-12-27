import express from 'express';
import * as externalController from '../controllers/externalController.js';
import { methodNotAllowed } from '../middleware/errorHandler.js';

const router = express.Router();

router.route('/')
  .get(externalController.searchShows)
  .all(methodNotAllowed('GET'));

export default router;
