import * as movieService from '../services/movieService.js';
export async function getMovies(req, res) {
  const result = await movieService.getMovies(req.query);
  res.status(200).json(result);
}

export async function getStats(req, res) {
  const stats = await movieService.getStats();
  res.status(200).json(stats);
}

export async function getMovie(req, res) {
  const movie = await movieService.getMovie(req.params.id);
  res.status(200).json(movie);
}

export async function createMovie(req, res) {
  const movie = await movieService.createMovie(req.body);
  res.status(201).json(movie);
}

export async function replaceMovie(req, res) {
  const movie = await movieService.replaceMovie(req.params.id, req.body);
  res.status(200).json(movie);
}

export async function updateMovie(req, res) {
  const movie = await movieService.updateMovie(req.params.id, req.body);
  res.status(200).json(movie);
}

export async function watchMovie(req, res) {
  const movie = await movieService.watchMovie(req.params.id);
  res.status(200).json(movie);
}

export async function deleteMovie(req, res) {
  await movieService.deleteMovie(req.params.id);
  res.status(204).end();
}
