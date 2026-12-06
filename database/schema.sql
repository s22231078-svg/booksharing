-- Booksharing database schema (PostgreSQL)
-- This schema is a starter for a real backend. GitHub Pages/static HTML cannot
-- connect directly to PostgreSQL; use an application server/API and keep DB credentials private.

CREATE TABLE users (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  username VARCHAR(80) NOT NULL,
  email VARCHAR(254) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE books (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  owner_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
  title VARCHAR(160) NOT NULL,
  author VARCHAR(160) NOT NULL,
  category VARCHAR(40) NOT NULL CHECK (category IN ('Fiction', 'Non-fiction', 'Biography')),
  description TEXT NOT NULL DEFAULT '',
  cover_url TEXT,
  availability VARCHAR(20) NOT NULL DEFAULT 'available'
    CHECK (availability IN ('available', 'requested', 'unavailable')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX books_title_author_search_idx ON books (LOWER(title), LOWER(author));
CREATE INDEX books_category_availability_idx ON books (category, availability);
CREATE INDEX books_owner_id_idx ON books (owner_id);

CREATE TABLE book_requests (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  book_id BIGINT NOT NULL REFERENCES books(id) ON DELETE CASCADE,
  requester_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  message TEXT NOT NULL DEFAULT '',
  status VARCHAR(20) NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'accepted', 'declined', 'cancelled', 'returned')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (book_id, requester_id, status)
);
CREATE INDEX book_requests_requester_idx ON book_requests (requester_id, status);

-- Example catalogue entries. No users/passwords are seeded; connect owner_id after account creation.
INSERT INTO books (title, author, category, description, availability) VALUES
  ('The Little Prince', 'Antoine de Saint-Exupéry', 'Fiction', 'A timeless story of wonder and friendship.', 'available'),
  ('Sapiens', 'Yuval Noah Harari', 'Non-fiction', 'A sweeping history of humankind.', 'available'),
  ('Educated', 'Tara Westover', 'Biography', 'A memoir about family, faith, and learning.', 'available'),
  ('The Creative Act', 'Rick Rubin', 'Non-fiction', 'An invitation to live creatively.', 'available');
