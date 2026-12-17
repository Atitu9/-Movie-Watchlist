import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, '../data');
const DATA_FILE = path.join(DATA_DIR, 'movies.json');

async function readData() {
  try {
    const content = await readFile(DATA_FILE, 'utf-8');
    const movies = JSON.parse(content);

    if (!Array.isArray(movies)) {
      throw new Error('movies.json must contain a JSON array');
    }

    return movies;
  } catch (error) {
    if (error.code === 'ENOENT') {
      await mkdir(DATA_DIR, { recursive: true });
      await writeFile(DATA_FILE, '[]', 'utf-8');
      return [];
    }
    throw error;
  }
}

async function saveData(movies) {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(DATA_FILE, JSON.stringify(movies, null, 2), 'utf-8');
}

export async function getAll() {
  return await readData();
}

export async function getById(id) {
  const movies = await readData();
  return movies.find(movie => String(movie.id) === String(id));
}

export async function create(movie) {
  const movies = await readData();
  movies.push(movie);
  await saveData(movies);
  return movie;
}
