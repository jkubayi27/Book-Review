import express from 'express'
import bodyParser from 'body-parser';
import PG from 'pg'

const app = express();
const port = 3000;

const db = new PG.Client({
  user: "postgres",
  host: "localhost",
  database: "booksProject",
  password: "admin",
  port: 5432,
});
db.connect();

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

async function getBooks() {
  try{
    let books = await db.query('SELECT * FROM books')
    return books;
  } catch(err) {
    return(400)
  }
}
app.get('/',async (req,res) => {
    let result = await getBooks()
    let books = result.rows;
    console.log(books)
    res.render('index.ejs',{books : books})
});

app.get('/add-book',(req,res) => {
  res.render('add-book.ejs')
});

async function addBook(title,desc,isbn) {
  const coverImage = "https://covers.openlibrary.org/b/isbn/"+isbn+"-L.jpg"
  try {
    await db.query('INSERT INTO books (title,description,isbn,coverimage) VALUES($1,$2,$3,$4)',[title,desc,isbn,coverImage])
    return(200)
  } catch (err) {
    console.log(err)
    return(400)
  }
}

app.post('/add-book',async (req,res) => {
  const {title,description,isbn} = req.body;
  const result = await addBook(title,description,isbn);
  if (result == 200) {
    console.log("Book added successfully");
    res.redirect('/')
  } else {
    console.log("Failed to add book");
  }
})

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});