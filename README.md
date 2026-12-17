# Seitkapar Magzhan
# IT-2501
## Movie Watchlist
This is my project for the Node.js assignment. It is a simple website where you can see movies and add new ones

### Requirements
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

### Project structure
* server.js - starts the server
* storage.js - works with movie data
* router.js - handles requests
* logger.js - saves request information
* movies.json - stores movies
* public - contains the website files
