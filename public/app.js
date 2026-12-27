const movieList = document.querySelector('#movie-list');
const movieCount = document.querySelector('#movie-count');
const message = document.querySelector('#message');

const searchForm = document.querySelector('#search-form');
const searchInput = document.querySelector('#search');
const genreFilter = document.querySelector('#genre-filter');
const sortSelect = document.querySelector('#sort');
const orderSelect = document.querySelector('#order');
const limitSelect = document.querySelector('#limit');

const prevButton = document.querySelector('#prev-page');
const nextButton = document.querySelector('#next-page');
const pageInfo = document.querySelector('#page-info');

const movieForm = document.querySelector('#movie-form');
const formTitle = document.querySelector('#form-title');
const formMessage = document.querySelector('#form-message');
const saveButton = document.querySelector('#save-button');
const cancelButton = document.querySelector('#cancel-button');

const externalForm = document.querySelector('#external-form');
const externalQuery = document.querySelector('#external-query');
const externalMessage = document.querySelector('#external-message');
const externalList = document.querySelector('#external-list');

const detailsDialog = document.querySelector('#details');

let currentPage = 1;
let editingId = null;

async function sendRequest(url, method = 'GET', body) {
  const options = { method };

  if (body) {
    options.headers = { 'Content-Type': 'application/json' };
    options.body = JSON.stringify(body);
  }

  const response = await fetch(url, options);

  if (response.status === 204) {
    return null;
  }

  const result = await response.json();

  if (!response.ok) {
    let text = result.message || result.error;
    if (result.details) {
      text = result.details.map((detail) => detail.message).join('. ');
    }
    throw new Error(text);
  }

  return result;
}

function showMessage(element, text, isError) {
  element.textContent = text;
  element.style.color = isError ? '#a12b2b' : '#237344';
}

function createElement(tag, text, className = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  return element;
}

function createButton(text, onClick, className = '') {
  const button = createElement('button', text, className);
  button.type = 'button';
  button.addEventListener('click', onClick);
  return button;
}

async function loadGenres() {
  try {
    const genres = await sendRequest('/api/genres');

    for (const genre of genres) {
      genreFilter.append(new Option(genre.name, genre.name));
      movieForm.elements.genreId.append(new Option(genre.name, genre.id));
    }
  } catch (error) {
    showMessage(formMessage, `Could not load genres: ${error.message}`, true);
  }
}

async function loadMovies() {
  movieCount.textContent = 'Loading movies...';

  const params = new URLSearchParams({
    sort: sortSelect.value,
    order: orderSelect.value,
    page: currentPage,
    limit: limitSelect.value
  });
  if (searchInput.value.trim()) params.set('search', searchInput.value.trim());
  if (genreFilter.value) params.set('genre', genreFilter.value);

  try {
    const { data, pagination } = await sendRequest(`/api/movies?${params}`);

    if (data.length === 0 && currentPage > 1) {
      currentPage = Math.max(pagination.totalPages, 1);
      await loadMovies();
      return;
    }

    renderMovies(data);
    renderPagination(pagination);
  } catch (error) {
    movieCount.textContent = '';
    showMessage(message, `Could not load movies: ${error.message}`, true);
  }
}

async function loadStats() {
  try {
    const stats = await sendRequest('/api/movies/stats');
    document.querySelector('#stat-total').textContent = stats.total;
    document.querySelector('#stat-watched').textContent = stats.watched;
    document.querySelector('#stat-to-watch').textContent = stats.toWatch;
    document.querySelector('#stat-rating').textContent = stats.averageRating;
  } catch (error) {
    showMessage(message, `Could not load statistics: ${error.message}`, true);
  }
}

async function refreshPage() {
  await loadMovies();
  await loadStats();
}

function renderMovies(movies) {
  movieList.replaceChildren();

  if (movies.length === 0) {
    movieList.append(createElement('p', 'No movies found.'));
    return;
  }

  for (const movie of movies) {
    const card = createElement('article', '', 'movie-card');

    const buttons = createElement('div', '', 'card-buttons');
    buttons.append(
      createButton('Details', () => showDetails(movie.id)),
      createButton('Edit', () => startEditing(movie.id))
    );
    if (movie.watched) {
      buttons.append(createButton('Mark as unwatched', () => markToWatch(movie)));
    } else {
      buttons.append(createButton('Mark as watched', () => markWatched(movie)));
    }
    buttons.append(createButton('Delete', () => deleteMovie(movie), 'delete'));

    card.append(
      createElement('h3', movie.title),
      createElement('p', `Year: ${movie.year}`),
      createElement('p', `Genre: ${movie.genre}`),
      createElement('p', `My rating: ${movie.myRating}/10`),
      createElement('span', movie.watched ? 'Watched' : 'Want to watch', 'badge'),
      buttons
    );
    movieList.append(card);
  }
}

function renderPagination({ page, totalItems, totalPages }) {
  movieCount.textContent = `${totalItems} movie(s) found`;
  pageInfo.textContent = totalPages > 0 ? `Page ${page} of ${totalPages}` : '';
  prevButton.disabled = page <= 1;
  nextButton.disabled = page >= totalPages;
}


async function showDetails(id) {
  try {
    const movie = await sendRequest(`/api/movies/${id}`);
    document.querySelector('#details-title').textContent = movie.title;
    document.querySelector('#details-year').textContent = `Year: ${movie.year}`;
    document.querySelector('#details-genre').textContent = `Genre: ${movie.genre}`;
    document.querySelector('#details-rating').textContent = `My rating: ${movie.myRating}/10`;
    document.querySelector('#details-watched').textContent = movie.watched ? 'Watched' : 'Want to watch';
    document.querySelector('#details-id').textContent = `ID: ${movie.id}`;
    detailsDialog.showModal();
  } catch (error) {
    showMessage(message, error.message, true);
  }
}

async function markWatched(movie) {
  try {
    await sendRequest(`/api/movies/${movie.id}/watch`, 'PATCH');
    showMessage(message, `"${movie.title}" is marked as watched.`, false);
    await refreshPage();
  } catch (error) {
    showMessage(message, error.message, true);
  }
}

async function markToWatch(movie) {
  try {
    await sendRequest(`/api/movies/${movie.id}`, 'PATCH', { watched: false });
    showMessage(message, `"${movie.title}" is back in the "want to watch" list.`, false);
    await refreshPage();
  } catch (error) {
    showMessage(message, error.message, true);
  }
}

async function deleteMovie(movie) {
  if (!confirm(`Delete "${movie.title}"?`)) {
    return;
  }

  try {
    await sendRequest(`/api/movies/${movie.id}`, 'DELETE');
    if (editingId === movie.id) {
      resetForm();
    }
    showMessage(message, `"${movie.title}" was deleted.`, false);
    await refreshPage();
  } catch (error) {
    showMessage(message, error.message, true);
  }
}

async function startEditing(id) {
  try {
    const movie = await sendRequest(`/api/movies/${id}`);

    editingId = id;
    movieForm.elements.title.value = movie.title;
    movieForm.elements.year.value = movie.year;
    movieForm.elements.genreId.value = movie.genreId;
    movieForm.elements.myRating.value = movie.myRating;
    movieForm.elements.watched.checked = movie.watched;

    formTitle.textContent = 'Edit the movie';
    saveButton.textContent = 'Save changes';
    cancelButton.hidden = false;
    formMessage.textContent = '';
    movieForm.scrollIntoView();
  } catch (error) {
    showMessage(message, error.message, true);
  }
}

function resetForm() {
  editingId = null;
  movieForm.reset();
  formTitle.textContent = 'Add a movie';
  saveButton.textContent = 'Add movie';
  cancelButton.hidden = true;
  formMessage.textContent = '';
}

movieForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const movie = {
    title: movieForm.elements.title.value.trim(),
    year: Number(movieForm.elements.year.value),
    genreId: Number(movieForm.elements.genreId.value),
    myRating: Number(movieForm.elements.myRating.value),
    watched: movieForm.elements.watched.checked
  };

  saveButton.disabled = true;

  try {
    let text;
    if (editingId) {
      await sendRequest(`/api/movies/${editingId}`, 'PUT', movie);
      text = `"${movie.title}" was updated.`;
    } else {
      await sendRequest('/api/movies', 'POST', movie);
      text = `"${movie.title}" was added.`;
    }

    resetForm();
    showMessage(formMessage, text, false);
    await refreshPage();
  } catch (error) {
    showMessage(formMessage, error.message, true);
  }

  saveButton.disabled = false;
});

cancelButton.addEventListener('click', resetForm);

function startSearch() {
  currentPage = 1;
  message.textContent = '';
  loadMovies();
}

searchForm.addEventListener('submit', (event) => {
  event.preventDefault();
  startSearch();
});

for (const select of [genreFilter, sortSelect, orderSelect, limitSelect]) {
  select.addEventListener('change', startSearch);
}

prevButton.addEventListener('click', () => {
  currentPage--;
  loadMovies();
});

nextButton.addEventListener('click', () => {
  currentPage++;
  loadMovies();
});

externalForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  externalList.replaceChildren();
  showMessage(externalMessage, 'Loading...', false);

  try {
    const params = new URLSearchParams({ query: externalQuery.value });
    const shows = await sendRequest(`/api/external?${params}`);
    externalMessage.textContent = '';

    for (const show of shows) {
      const card = createElement('article', '', 'movie-card');
      card.append(
        createElement('h3', show.title),
        createElement('p', `Premiered: ${show.premiered || 'unknown'}`),
        createElement('p', `Genres: ${show.genres.join(', ') || 'unknown'}`),
        createElement('p', `Rating: ${show.rating || 'no rating'}`)
      );
      externalList.append(card);
    }
  } catch (error) {
    showMessage(externalMessage, error.message, true);
  }
});

document.querySelector('#details-close').addEventListener('click', () => detailsDialog.close());

loadGenres();
refreshPage();
