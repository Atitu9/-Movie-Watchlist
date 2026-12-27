import { pool } from '../config/db.js';

export async function findAll(genre = '', search = '') {
  const { rows } = await pool.query(
    `SELECT m.id, m.title, m.year, m.my_rating AS "myRating", m.watched,
            m.genre_id AS "genreId", g.name AS genre
     FROM movies m
     JOIN genres g ON g.id = m.genre_id
     WHERE ($1 = '' OR LOWER(g.name) = LOWER($1))
       AND ($2 = '' OR POSITION(LOWER($2) IN LOWER(m.title)) > 0)
     ORDER BY m.id`,
    [genre, search]
  );
  return rows;
}

export async function findById(id) {
  const { rows } = await pool.query(
    `SELECT m.id, m.title, m.year, m.my_rating AS "myRating", m.watched,
            m.genre_id AS "genreId", g.name AS genre
     FROM movies m
     JOIN genres g ON g.id = m.genre_id
     WHERE m.id = $1`,
    [id]
  );
  return rows[0] ?? null;
}

export async function create(movie) {
  const { rows } = await pool.query(
    `INSERT INTO movies (title, year, my_rating, watched, genre_id)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id`,
    [movie.title, movie.year, movie.myRating, movie.watched, movie.genreId]
  );
  return await findById(rows[0].id);
}

export async function update(id, movie) {
  const { rowCount } = await pool.query(
    `UPDATE movies
     SET title = $1, year = $2, my_rating = $3, watched = $4, genre_id = $5
     WHERE id = $6`,
    [movie.title, movie.year, movie.myRating, movie.watched, movie.genreId, id]
  );

  if (rowCount === 0) {
    return null;
  }
  return await findById(id);
}

export async function remove(id) {
  const { rowCount } = await pool.query('DELETE FROM movies WHERE id = $1', [id]);
  return rowCount > 0;
}
