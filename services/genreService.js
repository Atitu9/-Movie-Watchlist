import * as genreRepository from '../repositories/genreRepository.js';

export async function getGenres() {
  return await genreRepository.findAll();
}
