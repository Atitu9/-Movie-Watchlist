import { AppError } from '../errors/AppError.js';

async function requestShows(query) {
  try {
    const url = `${process.env.EXTERNAL_API_URL}?q=${encodeURIComponent(query)}`;
    const response = await fetch(url, { signal: AbortSignal.timeout(5000) });

    if (!response.ok) {
      throw new Error(`TVmaze returned status ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('External API error:', error.message);
    throw new AppError(502, 'TVmaze is unavailable now. Please try again later');
  }
}

export async function searchShows(query) {
  if (typeof query !== 'string' || query.trim() === '') {
    throw new AppError(400, 'Query is required');
  }

  const results = await requestShows(query.trim());

  if (results.length === 0) {
    throw new AppError(404, `Nothing was found for "${query.trim()}"`);
  }

  return results.map(({ show }) => ({
    title: show.name,
    premiered: show.premiered,
    genres: show.genres,
    rating: show.rating.average
  }));
}
