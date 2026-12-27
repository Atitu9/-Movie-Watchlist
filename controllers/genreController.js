import * as genreService from '../services/genreService.js';

export async function getGenres(req, res) {
  const genres = await genreService.getGenres();
  res.status(200).json(genres);
}
