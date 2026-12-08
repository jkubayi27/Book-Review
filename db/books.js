import db from './connection.js';

export async function getBooks() {
  const result = await db.query('SELECT * FROM books');
  return result.rows;
}

export async function getBookById(id) {
  const result = await db.query('SELECT * FROM books WHERE id = $1', [id]);
  return result.rows[0];
}

export async function addBook(title, description, isbn) {
  const coverImage = `https://covers.openlibrary.org/b/isbn/${isbn}-L.jpg`;

  await db.query(
    'INSERT INTO books (title,description,isbn,coverimage) VALUES($1,$2,$3,$4)',
    [title, description, isbn, coverImage]
  );
}
