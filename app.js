import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import movieRoutes from './routes/movieRoutes.js';
import genreRoutes from './routes/genreRoutes.js';
import externalRoutes from './routes/externalRoutes.js';
import { requestLogger } from './middleware/requestLogger.js';
import { apiNotFound, errorHandler } from './middleware/errorHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.join(__dirname, 'public');

const app = express();
app.use(requestLogger);
app.use(express.json());
app.use(express.static(PUBLIC_DIR));

app.use('/api/movies', movieRoutes);
app.use('/api/genres', genreRoutes);
app.use('/api/external', externalRoutes);

app.use('/api', apiNotFound);
app.use((req, res) => {
  res.status(404).sendFile('404.html', { root: PUBLIC_DIR });
});
app.use(errorHandler);

export default app;
