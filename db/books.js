import db from './connection.js';
import bcrypt from 'bcrypt';

const saltRounds = 10;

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

export async function registerUser(username,email,password) {
  const existingUsers = await db.query(
    'SELECT 1 FROM users WHERE email = $1 OR username = $2',
    [email, username]
  );

  if (existingUsers.rows.length > 0) {
    return 'Username or email already in use';
  }

  const hash = await bcrypt.hash(password, saltRounds);
  await db.query(
    'INSERT INTO users (username,email,password) VALUES ($1,$2,$3)',
    [username, email, hash]
  );

  return 'User created successfully';
}
