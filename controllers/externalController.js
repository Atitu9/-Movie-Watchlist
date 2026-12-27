import * as externalService from '../services/externalService.js';

export async function searchShows(req, res) {
  const shows = await externalService.searchShows(req.query.query);
  res.status(200).json(shows);
}
