import express from 'express';
import { addBook, getBookById, getBooks } from '../db/books.js';

const router = express.Router();

router.get('/', async (req, res) => {
  const books = await getBooks();
  res.render('index.ejs', { books });
});

router.get('/books/:id', async (req, res) => {
  const book = await getBookById(req.params.id);
  if (!book) {
    return res.sendStatus(404);
  }
  res.render('book.ejs', { book });
});

router.get('/add-book', (req, res) => {
  res.render('add-book.ejs');
});

router.post('/add-book', async (req, res) => {
  const { title, description, isbn } = req.body;
  await addBook(title, description, isbn);
  console.log('Book added successfully');
  res.redirect('/');
});

export default router;
