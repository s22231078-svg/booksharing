(() => {
  const endpoint = new URL('api/books.php', document.baseURI).toString();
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
      if (!response.ok) {
        let reason = `The API returned HTTP ${response.status}.`;
        try {
          const result = await response.json();
          if (result.error) reason = result.error;
        } catch {}
        throw new Error(reason);
      }

      const books = await response.json();
      if (!Array.isArray(books)) throw new Error('The API returned an unexpected response.');

      status.textContent = books.length ? '' : 'There are no books in the database yet.';
      list.innerHTML = books.map(book => {
        const id = Number(book.id);
        if (!Number.isInteger(id) || id < 1) return '';
        return `
          <article class="book-card manage-book-card">
            <div class="book-info">
              <span class="category">${escapeHTML(book.category)}</span>
              <h3>${escapeHTML(book.title)}</h3>
              <p class="book-author">by ${escapeHTML(book.author)}</p>
              <button type="button" class="button button-outline delete-button" data-book-id="${id}">Delete</button>
            </div>
          </article>`;
      }).join('');
    } catch (error) {
      const connectionHelp = error instanceof TypeError
        ? 'Cannot reach the API. This page must be served by PHP hosting (not GitHub Pages or a static web server), with api/books.php available at this site.'
        : `${error.message} Check the PHP database password setting and the books table on your host.`;
      status.textContent = connectionHelp;
      list.replaceChildren();
    }
  }

  list.addEventListener('click', async event => {
    const button = event.target.closest('[data-book-id]');
    if (!button) return;
    const id = Number(button.dataset.bookId);
    if (!Number.isInteger(id) || id < 1) return;

    const title = button.closest('.manage-book-card')?.querySelector('h3')?.textContent || 'this book';
    if (!window.confirm(`Delete “${title}” permanently?`)) return;

    button.disabled = true;
    button.textContent = 'Deleting…';
    try {
      const response = await fetch(`${endpoint}?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Accept: 'application/json' }
      });
      if (!response.ok) {
        let message = `Delete failed (HTTP ${response.status}).`;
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
      status.textContent = error instanceof TypeError
        ? 'Cannot reach the API to delete this book. Check PHP hosting and the API URL.'
        : error.message;
    }
  });

  loadBooks();
})();
