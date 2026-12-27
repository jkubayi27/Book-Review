import express from 'express';
import passport from 'passport';
import { addBook, getBookById, getBooks,registerUser } from '../db/books.js';

const router = express.Router();

router.get('/login', (req, res) => {
  res.render('login.ejs');
});

router.post('/login',passport.authenticate('local', {
    successRedirect: '/',
    failureRedirect: '/login'
  })
);

router.get('/register', (req, res) => {
  res.render('register.ejs');
});

router.post('/register',async (req,res) => {
  const {username,email,password} = req.body;
  try {
    const response = await registerUser(username,email,password);
    if (response === 'Username or email already in use') {
      return res.status(409).send(response);
    }
    console.log(response);
    return res.redirect('/');
  } catch(err) {
    console.error('Failed to register user:', err);
    return res.sendStatus(500);
  }
});

router.get('/logout', (req, res, next) => {
  req.logout((logoutError) => {
    if (logoutError) {
      return next(logoutError);
    }

    req.session.destroy((sessionError) => {
      if (sessionError) {
        return next(sessionError);
      }

      return res.redirect('/login');
    });
  });
});

router.use((req, res, next) => {
  if (req.isAuthenticated()) {
    return next();
  }
  return res.redirect('/login');
});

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
  try {
    await addBook(title, description, isbn);
    console.log('Book added successfully');
    res.redirect('/');
  } catch (err) {
    console.log(err)
  }
});

export default router;
