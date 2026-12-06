# Booksharing

A responsive multi-page book-sharing website built with plain HTML, CSS, and JavaScript.

## Pages

- `index.html` — homepage
- `books.html` — searchable and filterable book catalogue
- `add-book.html` — add a book listing
- `login.html` — sign-in interface
- `register.html` — account registration interface

## Run locally

Open `index.html` in a browser, or serve the project directory:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Data and database

The front-end demo stores newly added books in browser `localStorage`; that data is private to the browser and is not shared across visitors. Login and registration forms are presentation-only and do not authenticate users. `database/schema.sql` provides a PostgreSQL starter schema for users, books, and borrow requests, plus sample book records.

A production site needs a trusted backend/API connected to PostgreSQL. Never put database credentials or plaintext passwords in browser JavaScript. Hash passwords server-side using a modern password-hashing algorithm.
