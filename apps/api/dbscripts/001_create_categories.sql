-- Business categories shown on the web app. Safe to re-run.
CREATE TABLE IF NOT EXISTS categories (
  category_id   INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  category_name VARCHAR(100) NOT NULL UNIQUE
);
