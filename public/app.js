const movieList = document.querySelector('#movie-list');
const movieForm = document.querySelector('#movie-form');
const genreFilter = document.querySelector('#genre-filter');
const message = document.querySelector('#message');
const movieCount = document.querySelector('#movie-count');

let allMovies = [];

function showMessage(text, isError = true) {
  message.textContent = text;
  message.style.color = isError ? '#a12b2b' : '#237344';
}

function renderMovies(movies) {
  movieList.replaceChildren();
  movieCount.textContent = `${movies.length} movie(s)`;

  if (movies.length === 0) {
    const empty = document.createElement('p');
    empty.textContent = 'No movies found.';
    movieList.append(empty);
    return;
  }

  for (const movie of movies) {
    const card = document.createElement('article');
    card.className = 'movie-card';

    const title = document.createElement('h3');
    title.textContent = movie.title;

    const year = document.createElement('p');
    year.textContent = `Year: ${movie.year}`;

    const genre = document.createElement('p');
    genre.textContent = `Genre: ${movie.genre}`;

    const rating = document.createElement('p');
    rating.textContent = `My rating: ${movie.myRating}/10`;

    const status = document.createElement('span');
    status.className = 'badge';
    status.textContent = movie.watched ? 'Watched' : 'Want to watch';

    card.append(title, year, genre, rating, status);
    movieList.append(card);
  }
}

function updateGenreOptions(movies) {
  const selected = genreFilter.value;
  const genres = [...new Set(movies.map(movie => movie.genre))].sort();

  genreFilter.replaceChildren();

  const allOption = document.createElement('option');
  allOption.value = '';
  allOption.textContent = 'All genres';
  genreFilter.append(allOption);

  for (const genre of genres) {
    const option = document.createElement('option');
    option.value = genre;
    option.textContent = genre;
    genreFilter.append(option);
  }

  genreFilter.value = genres.includes(selected) ? selected : '';
}

async function loadMovies() {
  try {
    const response = await fetch('/api/movies');
    const movies = await response.json();

    if (!response.ok) {
      throw new Error(movies.error || 'Could not load movies');
    }

    allMovies = movies;
    updateGenreOptions(allMovies);
    applyFilter();
  } catch (error) {
    showMessage(error.message);
  }
}

function applyFilter() {
  const selectedGenre = genreFilter.value;
  const filtered = selectedGenre
    ? allMovies.filter(movie => movie.genre.toLowerCase() === selectedGenre.toLowerCase())
    : allMovies;

  renderMovies(filtered);
}

genreFilter.addEventListener('change', applyFilter);

movieForm.addEventListener('submit', async event => {
  event.preventDefault();
  showMessage('');

  const formData = new FormData(movieForm);
  const movie = {
    title: formData.get('title').trim(),
    year: Number(formData.get('year')),
    genre: formData.get('genre').trim(),
    myRating: Number(formData.get('myRating')),
    watched: formData.get('watched') === 'on'
  };

  try {
    const response = await fetch('/api/movies', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(movie)
    });

    const result = await response.json();

    if (!response.ok) {
      showMessage(result.error || 'Could not add movie');
      return;
    }

    movieForm.reset();
    showMessage(`"${result.title}" was added successfully.`, false);
    await loadMovies();
  } catch (error) {
    showMessage(error.message);
  }
});

loadMovies();
