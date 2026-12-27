import { randomUUID } from 'node:crypto';
import { appendFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const LOG_DIR = path.join(__dirname, '../logs');
const LOG_FILE = path.join(LOG_DIR, 'requests.log');

export function requestLogger(req, res, next) {
  const startTime = Date.now();

  req.requestId = randomUUID();

  res.on('finish', async () => {
    const duration = Date.now() - startTime;
    const line =
      `[${new Date().toISOString()}] ${req.requestId} ` +
      `${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`;

    console.log(line);

    try {
      await mkdir(LOG_DIR, { recursive: true });
      await appendFile(LOG_FILE, line + '\n', 'utf-8');
    } catch (error) {
      console.error('Could not write request log:', error);
    }
  });

  next();
}
