import express from 'express';
import bodyParser from 'body-parser';
import 'dotenv/config';
import bookRoutes from './routes/books.js';
import session from 'express-session';
import passport from 'passport';
import configurePassport from './config/passport.js';

const app = express();

configurePassport(passport);

app.set('view engine', 'ejs');
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use(
  session({
    secret: 'TOPSECRETWORD',
    resave: false,
    saveUninitialized: true,
    cookie: {
      maxAge: 1000 * 60 * 60
    }
  })
);
app.use(passport.initialize());
app.use(passport.session());
app.use(bookRoutes);

export default app;
