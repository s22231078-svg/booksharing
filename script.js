const STORAGE_KEY = 'booksharing-books-v2';
const API_URL = 'api/books.php';
const seedBooks = [
  { id: 'seed-1', title: 'The Little Prince', author: 'Antoine de Saint-Exupéry', category: 'Fiction', description: 'A timeless story of wonder and friendship.', owner: 'Amelia', color: '#315a73' },
  { id: 'seed-2', title: 'Sapiens', author: 'Yuval Noah Harari', category: 'Non-fiction', description: 'A sweeping history of humankind.', owner: 'Jordan', color: '#b87552' },
  { id: 'seed-3', title: 'Educated', author: 'Tara Westover', category: 'Biography', description: 'A memoir about family, faith, and learning.', owner: 'Sam', color: '#2a9d8f' },
  { id: 'seed-4', title: 'The Creative Act', author: 'Rick Rubin', category: 'Non-fiction', description: 'An invitation to live creatively.', owner: 'Morgan', color: '#c19a55' }
];
const palette = ['#315a73', '#b87552', '#2a9d8f', '#c19a55'];

function getLocalBooks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : seedBooks;
  } catch {
    return seedBooks;
  }
}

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
  try {
    const response = await fetch(API_URL, { headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error('Database request failed');
    const books = await response.json();
    if (Array.isArray(books)) {
      return books.map((book, index) => ({
        ...book,
        description: book.description || 'A shared book in the community catalogue.',
        owner: book.owner || 'Community',
        color: palette[index % palette.length]
      }));
    }
  } catch (error) {
    console.warn('Using local fallback:', error);
  }
  return getLocalBooks();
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
    renderBooks();
  });
}

// Add-book page: shared database API when available, with browser fallback.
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

    if (!response.ok) throw new Error('Could not add the book to the database.');
    bookForm.reset();
    showToast('Book added to the shared database.');
  } catch (error) {
    const book = {
      id: `local-${Date.now()}`,
      title,
      author,
      category,
      description: data.get('description')?.trim() || 'A shared book in the community catalogue.',
      owner: data.get('owner')?.trim() || 'Community',
      color: palette[0]
    };
    const books = getLocalBooks();
    books.unshift(book);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
    bookForm.reset();
    showToast(error.message + ' Saved in this browser instead.');
  } finally {
    if (submitButton) submitButton.disabled = false;
    setTimeout(() => { window.location.href = 'books.html'; }, 800);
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
