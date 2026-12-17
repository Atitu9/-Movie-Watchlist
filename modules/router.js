import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getAll, getById, create } from './storage.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.join(__dirname, '../public');

function sendJson(res, statusCode, data, extraHeaders = {}) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    ...extraHeaders
  });
  res.end(JSON.stringify(data));
}

async function readRequestBody(req) {
  let body = '';

  for await (const chunk of req) {
    body += chunk;
    if (body.length > 1_000_000) {
      const error = new Error('Request body is too large');
      error.statusCode = 413;
      throw error;
    }
  }

  return body;
}

function validateMovie(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return 'Request body must be a JSON object';
  }

  if (typeof data.title !== 'string' || data.title.trim() === '') {
    return 'Title is required and must be a non-empty string';
  }

  const currentYear = new Date().getFullYear();
  if (!Number.isInteger(data.year) || data.year < 1888 || data.year > currentYear) {
    return `Year must be a whole number between 1888 and ${currentYear}`;
  }

  if (typeof data.genre !== 'string' || data.genre.trim() === '') {
    return 'Genre is required and must be a non-empty string';
  }

  if (typeof data.myRating !== 'number' || !Number.isFinite(data.myRating) ||
      data.myRating < 1 || data.myRating > 10) {
    return 'myRating must be a number from 1 to 10';
  }

  if (typeof data.watched !== 'boolean') {
    return 'watched must be true or false';
  }

  return null;
}
async function serveStatic(res, filename, contentType) {
  const content = await readFile(path.join(PUBLIC_DIR, filename));
  res.writeHead(200, { 'Content-Type': contentType });
  res.end(content);
}

export async function handleRequest(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const pathname = decodeURIComponent(url.pathname);

  if (req.method === 'GET' && pathname === '/') {
    await serveStatic(res, 'index.html', 'text/html; charset=utf-8');
    return;
  }

  if (req.method === 'GET' && pathname === '/style.css') {
    await serveStatic(res, 'style.css', 'text/css; charset=utf-8');
    return;
  }

  if (req.method === 'GET' && pathname === '/app.js') {
    await serveStatic(res, 'app.js', 'text/javascript; charset=utf-8');
    return;
  }

  if (pathname === '/api/movies' && req.method === 'GET') {
    const genre = url.searchParams.get('genre');
    let movies = await getAll();

    if (genre) {
      movies = movies.filter(movie =>
        String(movie.genre).toLowerCase() === genre.toLowerCase()
      );
    }

    sendJson(res, 200, movies);
    return;
  }

  if (pathname === '/api/movies' && req.method === 'POST') {
    let body;

    try {
      body = await readRequestBody(req);
    } catch (error) {
      sendJson(res, error.statusCode || 400, { error: error.message });
      return;
    }

    let data;
    try {
      data = JSON.parse(body);
    } catch {
      sendJson(res, 400, { error: 'Invalid JSON in request body' });
      return;
    }

    const validationError = validateMovie(data);
    if (validationError) {
      sendJson(res, 400, { error: validationError });
      return;
    }

    const newMovie = {
      id: randomUUID(),
      title: data.title.trim(),
      year: data.year,
      genre: data.genre.trim(),
      myRating: data.myRating,
      watched: data.watched
    };

    await create(newMovie);
    sendJson(res, 201, newMovie);
    return;
  }

  const movieMatch = pathname.match(/^\/api\/movies\/([^/]+)$/);
  if (movieMatch && req.method === 'GET') {
    const id = movieMatch[1];
    const movie = await getById(id);

    if (!movie) {
      sendJson(res, 404, { error: `Movie with id ${id} not found` });
      return;
    }

    sendJson(res, 200, movie);
    return;
  }

  if (pathname === '/api/movies') {
    sendJson(res, 405, { error: 'Method Not Allowed' }, { Allow: 'GET, POST' });
    return;
  }

  if (movieMatch) {
    sendJson(res, 405, { error: 'Method Not Allowed' }, { Allow: 'GET' });
    return;
  }

  if (pathname.startsWith('/api/')) {
    sendJson(res, 404, { error: 'API route not found' });
  } else {
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end('<!DOCTYPE html><html><body><h1>404 - Page Not Found</h1></body></html>');
  }
}
