const API_URL = 'api/books.php';
const palette = ['#315a73', '#b87552', '#2a9d8f', '#c19a55'];

function escapeHTML(value) {
  const node = document.createElement('span');
  node.textContent = String(value ?? '');
  return node.innerHTML;
}

function showToast(message) {
  const toast = document.querySelector('#toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('show'), 2800);
}

async function getBooks() {
  const response = await fetch(API_URL, { headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error(`Could not load books (HTTP ${response.status}).`);
  const books = await response.json();
  if (!Array.isArray(books)) throw new Error('The books API returned an unexpected response.');
  return books.map((book, index) => ({
    ...book,
    description: book.description || 'A shared book in the community catalogue.',
    owner: book.owner || 'Community',
    color: palette[index % palette.length]
  }));
}

async function deleteBook(id) {
  const response = await fetch(`${API_URL}?id=${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Accept: 'application/json' }
  });

  if (response.status === 204) return;

  let message = 'Could not delete the book.';
  try {
    const result = await response.json();
    if (result.error) message = result.error;
  } catch {}
  throw new Error(message);
}

// Catalog page: database search, category filters, and delete buttons.
const grid = document.querySelector('#bookGrid');
if (grid) {
  let books = [];
  let activeCategory = 'All';
  const search = document.querySelector('#searchInput');
  const empty = document.querySelector('#emptyState');
  const status = document.querySelector('#catalogStatus');

  function renderBooks() {
    const term = search ? search.value.trim().toLowerCase() : '';
    const shown = books.filter(book =>
      (activeCategory === 'All' || book.category === activeCategory) &&
      (!term || `${book.title} ${book.author}`.toLowerCase().includes(term))
    );

    grid.innerHTML = shown.map(book => {
      const numericId = Number(book.id);
      const deleteButton = Number.isInteger(numericId) && numericId > 0
        ? `<button class="delete-button" type="button" data-delete-id="${numericId}" style="border:1px solid #b42318;color:#b42318;background:#fff;border-radius:999px;padding:.55rem .85rem;font-weight:700;cursor:pointer;margin-left:.5rem">Delete</button>`
        : '';

      return `<article class="book-card">
        <div class="book-cover"><div class="mini-book" style="background:${escapeHTML(book.color || palette[0])}"><small>BOOKSHARING</small><strong>${escapeHTML(book.title)}</strong></div></div>
        <div class="book-details">
          <span class="book-category">${escapeHTML(book.category)}</span>
          <h2>${escapeHTML(book.title)}</h2>
          <p class="book-author">by ${escapeHTML(book.author)}</p>
          <p>${escapeHTML(book.description)}</p>
          <div class="book-actions">
            <button class="borrow-button" type="button" data-title="${escapeHTML(book.title)}">Borrow</button>
            ${deleteButton}
          </div>
        </div>
      </article>`;
    }).join('');

    if (empty) empty.hidden = shown.length > 0;
  }

  if (search) search.addEventListener('input', renderBooks);

  const filters = document.querySelector('#filters');
  if (filters) filters.addEventListener('click', event => {
    const button = event.target.closest('.filter');
    if (!button) return;
    document.querySelectorAll('.filter').forEach(item => item.classList.toggle('active', item === button));
    activeCategory = button.dataset.category;
    renderBooks();
  });

  grid.addEventListener('click', async event => {
    const borrow = event.target.closest('.borrow-button');
    if (borrow) {
      showToast(`Sign in to request “${borrow.dataset.title}”.`);
      return;
    }

    const remove = event.target.closest('[data-delete-id]');
    if (!remove) return;

    const book = books.find(item => Number(item.id) === Number(remove.dataset.deleteId));
    if (!book || !window.confirm(`Delete “${book.title}” permanently?`)) return;

    remove.disabled = true;
    remove.textContent = 'Deleting…';
    try {
      await deleteBook(remove.dataset.deleteId);
      books = books.filter(item => Number(item.id) !== Number(remove.dataset.deleteId));
      renderBooks();
      showToast(`Deleted “${book.title}”.`);
    } catch (error) {
      remove.disabled = false;
      remove.textContent = 'Delete';
      showToast(error.message);
    }
  });

  getBooks().then(databaseBooks => {
    books = databaseBooks;
    if (status) status.textContent = '';
    renderBooks();
  }).catch(error => {
    books = [];
    if (status) status.textContent = error instanceof TypeError
      ? 'Cannot reach the shared catalogue. Open this site on PHP hosting with its database configured.'
      : error.message;
    if (empty) empty.hidden = false;
    if (empty) empty.textContent = 'Books are unavailable right now. Please try again later.';
  });
}

// Add-book page: books must be saved to the shared database.
const bookForm = document.querySelector('#bookForm');
if (bookForm) bookForm.addEventListener('submit', async event => {
  event.preventDefault();
  const submitButton = bookForm.querySelector('[type="submit"]');
  const data = new FormData(bookForm);
  const title = data.get('title').trim();
  const author = data.get('author').trim();
  const category = data.get('category');

  if (submitButton) submitButton.disabled = true;
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ title, author, category })
    });

    if (!response.ok) {
      let message = `Could not add the book (HTTP ${response.status}).`;
      try {
        const result = await response.json();
        if (result.error) message = result.error;
      } catch {}
      throw new Error(message);
    }
    bookForm.reset();
    showToast('Book added to the shared database.');
    setTimeout(() => { window.location.href = 'books.html'; }, 800);
  } catch (error) {
    showToast(error instanceof TypeError
      ? 'Cannot reach the shared catalogue. Check that this site is running on PHP hosting with its database configured.'
      : error.message);
  } finally {
    if (submitButton) submitButton.disabled = false;
  }
});

// Auth forms are visual demos only.
const authForm = document.querySelector('#authForm');
if (authForm) authForm.addEventListener('submit', event => {
  event.preventDefault();
  showToast(authForm.dataset.auth === 'register'
    ? 'Demo complete — connect a secure backend to create accounts.'
    : 'Demo only — connect a secure backend to sign in.');
});

const menuToggle = document.querySelector('.menu-toggle');
if (menuToggle) menuToggle.addEventListener('click', () => {
  const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!expanded));
  document.querySelector('.main-nav').classList.toggle('nav-open', !expanded);
});

const currentPage = document.body.dataset.page;
document.querySelectorAll('.nav-link').forEach(link => {
  if ((currentPage === 'home' && link.href.endsWith('index.html')) ||
      (currentPage === 'books' && link.href.endsWith('books.html')) ||
      (currentPage === 'add-book' && link.href.endsWith('add-book.html'))) {
    link.classList.add('active');
  }
});
