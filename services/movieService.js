import * as movieRepository from '../repositories/movieRepository.js';
import { AppError } from '../errors/AppError.js';

export async function getMovies(query) {
  const genre = query.genre || '';
  const search = (query.search || '').trim();
  const sort = query.sort || 'title';
  const order = query.order || 'asc';
  const page = Number(query.page || 1);
  const limit = Number(query.limit || 10);

  const movies = await movieRepository.findAll(genre, search);

  movies.sort((a, b) => {
    const result = sort === 'title' ? a.title.localeCompare(b.title) : a[sort] - b[sort];
    return order === 'desc' ? -result : result;
  });

  const totalItems = movies.length;
  const totalPages = Math.ceil(totalItems / limit);
  const start = (page - 1) * limit;
  const data = movies.slice(start, start + limit);

  return { data, pagination: { page, limit, totalItems, totalPages } };
}

export async function getStats() {
  const movies = await movieRepository.findAll();
  const watched = movies.filter((movie) => movie.watched).length;

  let ratingSum = 0;
  for (const movie of movies) {
    ratingSum += movie.myRating;
  }
  const average = movies.length > 0 ? ratingSum / movies.length : 0;

  return {
    total: movies.length,
    watched,
    toWatch: movies.length - watched,
    averageRating: Number(average.toFixed(1))
  };
}

export async function getMovie(id) {
  const movie = await movieRepository.findById(id);

  if (!movie) {
    throw notFound(id);
  }

  return movie;
}

export async function createMovie(data) {
  return await movieRepository.create({ ...data, title: data.title.trim() });
}

export async function replaceMovie(id, data) {
  const movie = await movieRepository.update(id, { ...data, title: data.title.trim() });

  if (!movie) {
    throw notFound(id);
  }

  return movie;
}

export async function updateMovie(id, data) {
  const oldMovie = await getMovie(id);
  return await replaceMovie(id, { ...oldMovie, ...data });
}

export async function watchMovie(id) {
  const movie = await getMovie(id);

  if (movie.watched) {
    throw new AppError(409, `"${movie.title}" is already marked as watched`);
  }

  return await replaceMovie(id, { ...movie, watched: true });
}

export async function deleteMovie(id) {
  const deleted = await movieRepository.remove(id);

  if (!deleted) {
    throw notFound(id);
  }
}

function notFound(id) {
  return new AppError(404, `Movie with ID ${id} does not exist`);
}
