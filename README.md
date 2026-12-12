# Booksharing

A responsive multi-page book-sharing website built with plain HTML, CSS, and JavaScript.

## Pages

- `index.html` — homepage
- `books.html` — searchable and filterable book catalogue
- `add-book.html` — add a book listing
- `login.html` — sign-in interface
- `register.html` — account registration interface

## Run locally

For a static preview, open `index.html` or serve the project directory:

```bash
python3 -m http.server 8000
```

This static preview cannot load or save shared books. To use the catalogue, configure the PHP/MySQL backend as described below and run the site through PHP hosting.

## Data and database

The book catalogue uses the PHP API in `api/books.php` and a shared MySQL database. Deploy the site to PHP hosting, configure `BOOKSHARING_DB_PASSWORD`, and create the `books` table before adding books; see [MySQL backend setup](docs/database-setup.md). The catalogue does not save books to browser storage, so every computer sees the same database contents. GitHub Pages and a local static server cannot run this backend.

Login and registration forms are presentation-only and do not authenticate users. Never put database credentials or plaintext passwords in browser JavaScript. Hash passwords server-side using a modern password-hashing algorithm.
