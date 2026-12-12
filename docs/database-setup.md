# MySQL backend setup

The PHP backend is in `api/books.php`, and the PDO connection is configured in `config/database.php`. The connection uses the configured database host, name, and username (`localhost` and `2026-27_s22231078` by default). The password is deliberately not stored in this repository.

## Configure the server

1. Deploy this project to PHP hosting with the PDO MySQL extension enabled. GitHub Pages and `python -m http.server` cannot run PHP.
2. Set `BOOKSHARING_DB_PASSWORD` in the hosting provider's environment settings to the database password. Optionally set `BOOKSHARING_DB_HOST`, `BOOKSHARING_DB_NAME`, and `BOOKSHARING_DB_USER` if the host supplies different values.
3. Ensure the MySQL database contains a `books` table with `id`, `title`, `author`, and `category` columns. The API allows categories `Fiction`, `Non-fiction`, and `Biography`.
4. Serve the entire site from that same PHP host. The catalogue and add-book page use `api/books.php` as their only data source, so opening the files locally or hosting them on GitHub Pages will not share book data. Visit `api/books.php` on the PHP host to retrieve books. Send a JSON `POST` to the same URL with `title`, `author`, and `category` to add one.

Example browser request:

```js
const response = await fetch('api/books.php', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    title: 'The Little Prince',
    author: 'Antoine de Saint-Exupéry',
    category: 'Fiction'
  })
});
const result = await response.json();
```

Do not put database credentials in browser JavaScript or commit them to GitHub.
