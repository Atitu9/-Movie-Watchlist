# Movie Watchlist

This is my project for the Node.js assignment. It is a simple website where you can see movies and add new ones.

## Requirements
You have to download Node.js to run my projest and run it using npm
 start.After that terminal will show localhost server 
1. Open this folder in a terminal
2. Run: npm start
3. Open http://localhost:3000

And uou can also add films for example:
{
  "title": "Joker",
  "year": 2019,
  "genre": "Drama",
  "myRating": 9,
  "watched": false
}

## Project structure
I did as in assignment required
- `server.js` — creates and starts the HTTP server.
- `modules/storage.js` — reads and writes movies.json asynchronously.
- `modules/router.js` — handles routes, request validation and responses.
- `modules/logger.js` — logs every request to terminal and logs/requests.log.
- `data/movies.json` — initial movie records.
- `public/` — frontend files.
