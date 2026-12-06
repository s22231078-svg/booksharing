const STORAGE_KEY = 'booksharing-books-v2';
const seedBooks = [
  { id: 'seed-1', title: 'The Little Prince', author: 'Antoine de Saint-Exupéry', category: 'Fiction', description: 'A timeless story of wonder and friendship.', owner: 'Amelia', color: '#315a73' },
  { id: 'seed-2', title: 'Sapiens', author: 'Yuval Noah Harari', category: 'Non-fiction', description: 'A sweeping history of humankind.', owner: 'Jordan', color: '#b87552' },
  { id: 'seed-3', title: 'Educated', author: 'Tara Westover', category: 'Biography', description: 'A memoir about family, faith, and learning.', owner: 'Sam', color: '#2a9d8f' },
  { id: 'seed-4', title: 'The Creative Act', author: 'Rick Rubin', category: 'Non-fiction', description: 'An invitation to live creatively.', owner: 'Morgan', color: '#c19a55' }
];
const palette = ['#315a73', '#b87552', '#2a9d8f', '#c19a55'];
function getBooks() {
  try { const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)); return Array.isArray(saved) ? saved : seedBooks; }
  catch { return seedBooks; }
}
function escapeHTML(value) { const node = document.createElement('span'); node.textContent = String(value ?? ''); return node.innerHTML; }
function showToast(message) {
  const toast = document.querySelector('#toast');
  if (!toast) return;
  toast.textContent = message; toast.classList.add('show'); clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('show'), 2800);
}

// Catalog page: search and category filters.
const grid = document.querySelector('#bookGrid');
if (grid) {
  let books = getBooks();
  let activeCategory = 'All';
  const search = document.querySelector('#searchInput');
  const empty = document.querySelector('#emptyState');
  function renderBooks() {
    const term = search.value.trim().toLowerCase();
    const shown = books.filter(book => (activeCategory === 'All' || book.category === activeCategory) && (!term || `${book.title} ${book.author}`.toLowerCase().includes(term)));
    grid.innerHTML = shown.map(book => `<article class="book-card"><div class="book-cover"><div class="mini-book" style="background:${escapeHTML(book.color || palette[0])}"><small>BOOKSHARING</small><strong>${escapeHTML(book.title)}</strong></div></div><div class="book-info"><h2>${escapeHTML(book.title)}</h2><p>by ${escapeHTML(book.author)}</p>${book.description ? `<p class="book-description">${escapeHTML(book.description)}</p>` : ''}<div class="book-footer"><span class="category">${escapeHTML(book.category)}</span><button class="borrow-button" type="button" data-title="${escapeHTML(book.title)}">Request →</button></div><p class="owner-line">Shared by ${escapeHTML(book.owner || 'A community member')}</p></div></article>`).join('');
    empty.hidden = shown.length > 0;
  }
  search.addEventListener('input', renderBooks);
  document.querySelector('#filters').addEventListener('click', event => {
    const button = event.target.closest('.filter'); if (!button) return;
    document.querySelectorAll('.filter').forEach(item => item.classList.toggle('active', item === button));
    activeCategory = button.dataset.category; renderBooks();
  });
  grid.addEventListener('click', event => { const button = event.target.closest('.borrow-button'); if (button) showToast(`Sign in to request “${button.dataset.title}”.`); });
  renderBooks();
}

// Add-book page: local browser storage demo (not a shared database).
const bookForm = document.querySelector('#bookForm');
if (bookForm) bookForm.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(bookForm);
  const book = { id: `local-${Date.now()}`, title: data.get('title').trim(), author: data.get('author').trim(), category: data.get('category'), description: data.get('description').trim(), owner: data.get('owner').trim() || 'Community member', color: palette[Math.floor(Math.random() * palette.length)] };
  const books = getBooks(); books.unshift(book); localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
  bookForm.reset(); showToast('Book added to this browser’s shelf.');
  setTimeout(() => { window.location.href = 'books.html'; }, 800);
});

// Auth forms are visual demos only. Never store plaintext passwords in browser storage.
const authForm = document.querySelector('#authForm');
if (authForm) authForm.addEventListener('submit', event => {
  event.preventDefault();
  showToast(authForm.dataset.auth === 'register' ? 'Demo complete — connect a secure backend to create accounts.' : 'Demo only — connect a secure backend to sign in.');
});

const menuToggle = document.querySelector('.menu-toggle');
if (menuToggle) menuToggle.addEventListener('click', () => {
  const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!expanded));
  document.querySelector('.main-nav').classList.toggle('nav-open', !expanded);
});

const currentPage = document.body.dataset.page;
document.querySelectorAll('.nav-link').forEach(link => {
  if ((currentPage === 'home' && link.href.endsWith('index.html')) || (currentPage === 'books' && link.href.endsWith('books.html')) || (currentPage === 'add-book' && link.href.endsWith('add-book.html'))) link.classList.add('active');
});
