import express from 'express'
import bodyParser from 'body-parser';
import 'dotenv/config'
import bookRoutes from './routes/books.js';

const app = express();
const port = 3000;

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use(bookRoutes);

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});