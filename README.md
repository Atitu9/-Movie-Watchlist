# Movie Watchlist

A web application for managing a personal movie watchlist. Users can add, view, edit, delete, search, filter, sort, and track movies they have watched. The application uses **Node.js**, **Express**, and **PostgreSQL**. It also provides a TV series search through the **TVmaze API**.

## Features

- Create, view, update, and delete movies.
- Mark a movie as watched or move it back to the watchlist.
- Browse movies by genre and search by title.
- Sort movies by title, release year, or personal rating.
- Navigate through paginated results and choose the page size.
- View watchlist statistics: total movies, watched movies, movies to watch, and average rating.
- Browse available genres from the database.
- Search for TV series using the TVmaze API.
- Validate request data and handle database errors with appropriate HTTP status codes.

## Tech Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express 5 | HTTP server and REST API |
| PostgreSQL | Relational database |
| node-postgres (pg) | PostgreSQL connection pool and parameterized SQL queries |
| dotenv | Environment variable configuration |
| HTML, CSS, JavaScript | Frontend |
| TVmaze API | External TV series search |

The project uses native SQL queries through `pg`; it does not use an ORM.

## Project Structure

```text
.
├── config/
│   └── db.js                  # PostgreSQL connection pool
├── controllers/               # Request handlers
├── db/
│   ├── schema.sql             # Database tables and constraints
│   └── seed.sql               # Sample genres and movies
├── errors/
│   └── AppError.js            # Application error class
├── middleware/
│   ├── errorHandler.js        # Centralized error handling
│   ├── requestLogger.js       # Request logging
│   ├── validateId.js          # Movie ID validation
│   ├── validateMovie.js       # Movie body validation
│   └── validateQuery.js       # Query parameter validation
├── public/
│   ├── app.js                 # Frontend logic
│   ├── index.html             # Dashboard
│   └── style.css              # Styles
├── repositories/              # SQL queries
├── routes/                    # API route definitions
├── services/                  # Business logic and external API integration
├── .env.example               # Environment variable template
├── app.js                     # Express application setup
├── server.js                  # Server entry point
└── package.json
```

## Requirements

- Node.js 20 or newer
- PostgreSQL
- npm

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Atitu9/-Movie-Watchlist.git
cd -Movie-Watchlist
```

### 2. Create the PostgreSQL database

Create a database named `movie_watchlist` in PostgreSQL (for example, using pgAdmin).

### 3. Create the tables and insert sample data

Open the Query Tool for the `movie_watchlist` database and execute the SQL files in this order:

1. `db/schema.sql` — creates the `genres` and `movies` tables, keys, and constraints.
2. `db/seed.sql` — inserts 12 genres and 20 sample movies.

The `movies.genre_id` column references `genres.id`. The foreign key uses `ON DELETE RESTRICT`, so a genre cannot be deleted while movies still reference it.

### 4. Configure environment variables

Copy `.env.example` to a new file named `.env`:

```bash
cp .env.example .env
```

On Windows PowerShell, you can use:

```powershell
Copy-Item .env.example .env
```

Open `.env` and set the connection string with your local PostgreSQL username, password, host, port, and database name.

Example:

```env
PORT=3000
DATABASE_URL=postgres://postgres:your_password@localhost:5432/movie_watchlist
EXTERNAL_API_URL=https://api.tvmaze.com/search/shows
```

Replace `your_password` with your PostgreSQL password. Do not commit the real `.env` file to GitHub. The repository includes `.env.example` as a template.

### 5. Install dependencies

```bash
npm install
```

### 6. Start the application

Production/start mode:

```bash
npm start
```

Development mode with automatic restart:

```bash
npm run dev
```

### 7. Open the application

Go to:

```text
http://localhost:3000
```

The server prints its local URL and attempts to check the PostgreSQL connection by executing a database time query. If PostgreSQL is unavailable during startup, the server logs the connection error and remains running; database-backed requests will return an error until the database becomes available.

## Database Design

The database contains two related tables:

### `genres`

| Column | Description |
|---|---|
| `id` | Generated primary key |
| `name` | Genre name; required and unique |

### `movies`

| Column | Description |
|---|---|
| `id` | Generated primary key |
| `title` | Movie title; required |
| `year` | Release year; required, minimum value 1888 |
| `my_rating` | Personal rating from 1 to 10 |
| `watched` | Whether the movie has been watched; defaults to false |
| `genre_id` | Required foreign key referencing `genres.id` |

A unique index on `LOWER(title)` and `year` prevents duplicate movie titles for the same year, regardless of letter case. The foreign key uses `ON DELETE RESTRICT` to protect genres that are still used by movies.

## REST API

All endpoints use the `/api` prefix.

### Movies

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/movies` | Get movies with filtering, sorting, and pagination |
| GET | `/api/movies/:id` | Get one movie by ID |
| POST | `/api/movies` | Create a movie |
| PUT | `/api/movies/:id` | Replace a movie's fields |
| PATCH | `/api/movies/:id` | Update selected movie fields |
| DELETE | `/api/movies/:id` | Delete a movie |
| PATCH | `/api/movies/:id/watch` | Mark a movie as watched |
| GET | `/api/movies/stats` | Get watchlist statistics |

### Genres and external search

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/genres` | Get all available genres |
| GET | `/api/external?query=fargo` | Search TV series through TVmaze |

### Movie list query parameters

The `GET /api/movies` endpoint supports:

| Parameter | Description | Example |
|---|---|---|
| `genre` | Filter by genre name | `genre=Drama` |
| `search` | Search movie titles | `search=matrix` |
| `sort` | Sort field: `title`, `year`, or `myRating` | `sort=year` |
| `order` | Sort direction: `asc` or `desc` | `order=desc` |
| `page` | Page number | `page=1` |
| `limit` | Number of movies per page (1–100) | `limit=10` |

Example:

```text
GET /api/movies?genre=Sci-Fi&search=star&sort=year&order=desc&page=1&limit=10
```

### Example request body

Use this JSON body when creating a movie or replacing all its fields:

```json
{
  "title": "Dune",
  "year": 2021,
  "genreId": 11,
  "myRating": 9,
  "watched": false
}
```

For a partial update with `PATCH /api/movies/:id`, send only the fields that should change. For example:

```json
{
  "watched": true
}
```

## Validation and Error Handling

- Invalid or missing input is rejected with **400 Bad Request**.
- A movie that does not exist is returned as **404 Not Found**.
- A duplicate movie title and year is handled as **409 Conflict** (PostgreSQL error code `23505`).
- A foreign key violation is handled as **400 Bad Request** (PostgreSQL error code `23503`).
- An external TVmaze API failure is returned as **502 Bad Gateway**.
- Unexpected server errors are returned as **500 Internal Server Error**.
- Invalid movie IDs are validated before database queries.
- SQL queries use parameterized values (for example, `$1`, `$2`) to reduce the risk of SQL injection.
- SQL statements are kept in repository modules; services contain application logic.

## External API

The application uses the [TVmaze API](https://www.tvmaze.com/api) to search for TV series. The browser sends a request to the application's own backend endpoint, `/api/external`; the backend then calls TVmaze using `fetch()`.

The response is reduced to four fields:

- `title` — series name
- `premiered` — premiere date
- `genres` — series genres
- `rating` — TVmaze average rating

The external API base URL is configured through `EXTERNAL_API_URL` in `.env`.

## Notes

- The PostgreSQL password belongs only in the local `.env` file.
- Do not upload `.env` or the `node_modules` directory to the repository.
- Run `db/schema.sql` before `db/seed.sql` when setting up a fresh database.
