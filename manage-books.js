(() => {
  const endpoint = 'api/books.php';
  const list = document.querySelector('#manageBooksGrid');
  const status = document.querySelector('#manageBooksStatus');
  if (!list || !status) return;

  const escapeHTML = value => {
    const node = document.createElement('span');
    node.textContent = String(value ?? '');
    return node.innerHTML;
  };

  async function loadBooks() {
    status.textContent = 'Loading books…';
    try {
      const response = await fetch(endpoint, { headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error('The database API could not be reached.');
      const books = await response.json();
      if (!Array.isArray(books)) throw new Error('The API returned an unexpected response.');

      status.textContent = books.length ? '' : 'There are no books in the database yet.';
      list.innerHTML = books.map(book => `
        <article class="book-card" style="padding:1.25rem">
          <span class="book-category">${escapeHTML(book.category)}</span>
          <h3>${escapeHTML(book.title)}</h3>
          <p class="book-author">by ${escapeHTML(book.author)}</p>
          <button type="button" class="delete-button" data-book-id="${Number(book.id)}" style="border:1px solid #b42318;color:#b42318;background:#fff;border-radius:999px;padding:.55rem .85rem;font-weight:700;cursor:pointer">Delete</button>
        </article>`).join('');
    } catch (error) {
      status.textContent = `${error.message} Make sure this site is running on PHP hosting with the database configured.`;
      list.replaceChildren();
    }
  }

  list.addEventListener('click', async event => {
    const button = event.target.closest('[data-book-id]');
    if (!button) return;
    const id = Number(button.dataset.bookId);
    if (!Number.isInteger(id) || id < 1) return;
    const title = button.closest('.book-card')?.querySelector('h3')?.textContent || 'this book';
    if (!window.confirm(`Delete “${title}” permanently?`)) return;

    button.disabled = true;
    button.textContent = 'Deleting…';
    try {
      const response = await fetch(`${endpoint}?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Accept: 'application/json' }
      });
      if (!response.ok) {
        let message = 'Delete failed.';
        try {
          const result = await response.json();
          if (result.error) message = result.error;
        } catch {}
        throw new Error(message);
      }
      await loadBooks();
    } catch (error) {
      button.disabled = false;
      button.textContent = 'Delete';
      status.textContent = error.message;
    }
  });

  loadBooks();
})();
