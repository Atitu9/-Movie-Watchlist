# Seitkapar Magzhan
# IT-2501
## Movie Watchlist
This is my project for Assignment 3. It is a website where you can view, add, edit and delete movies. The server uses Express and saves the data in PostgreSQL. It also finds TV series with the TVmaze API.

### How to run
You need Node.js 20 or newer and PostgreSQL.
1. Create an empty database movie_watchlist in pgAdmin
2. In pgAdmin open Query Tool for this database, then run db/schema.sql and after it db/seed.sql
3. Copy .env.example to .env and write your PostgreSQL password instead of your_password
4. Run: npm install
5. Run: npm start
6. Open http://localhost:3000

The terminal must show "Database connected" and the current time from the database.

### Project structure
* server.js - starts the server and checks the database connection
* app.js - configures Express, middleware and routes
* config/db.js - one connection pool for all repositories
* db/schema.sql - creates the tables genres and movies
* db/seed.sql - adds 12 genres and 20 movies
* routes - connect methods and paths to controllers
* controllers - read the request and send the response
* services - business logic (sorting, pages, statistics) and the request to TVmaze
* repositories - all SQL queries
* middleware - logging, validation and error handling
* errors - AppError class (an error with an HTTP status)
* public - the website files

### API
| Method | Path | What it does | Status |
|---|---|---|---|
| GET | /api/movies | list of movies | 200, 400 |
| GET | /api/movies/:id | one movie | 200, 400, 404 |
| POST | /api/movies | create a movie | 201, 400, 409 |
| PUT | /api/movies/:id | replace all fields | 200, 400, 404, 409 |
| PATCH | /api/movies/:id | change some fields | 200, 400, 404, 409 |
| DELETE | /api/movies/:id | delete a movie | 204, 400, 404 |
| PATCH | /api/movies/:id/watch | mark as watched | 200, 400, 404, 409 |
| GET | /api/movies/stats | statistics | 200 |
| GET | /api/genres | list of genres | 200 |
| GET | /api/external?query=fargo | TV series from TVmaze | 200, 400, 404, 502 |

If the database is stopped, the server returns 500 and keeps running.

Parameters of GET /api/movies: genre, search, sort (title, year, myRating), order (asc, desc), page, limit (1-100).

Example body for POST and PUT:
{
  "title": "Dune",
  "year": 2021,
  "genreId": 11,
  "myRating": 9,
  "watched": false
}
