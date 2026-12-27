import { jest } from '@jest/globals';
import bcrypt from 'bcrypt';

const testUser = {
  username: 'reader',
  email: 'reader@example.com',
  password: await bcrypt.hash('correct-password', 10)
};

const testBook = {
  id: 42,
  title: 'Test Book',
  description: 'A book used by the authentication tests.',
  isbn: '1234567890',
  coverimage: 'https://example.com/cover.jpg'
};

const dbQuery = jest.fn(async (query, values = []) => {
  if (query.startsWith('SELECT username, email, password FROM users')) {
    return {
      rows: values[0] === testUser.email ? [testUser] : []
    };
  }

  if (query.startsWith('SELECT username, email FROM users')) {
    return {
      rows: values[0] === testUser.email
        ? [{ username: testUser.username, email: testUser.email }]
        : []
    };
  }

  if (query === 'SELECT * FROM books') {
    return { rows: [testBook] };
  }

  if (query.startsWith('SELECT * FROM books WHERE id = $1')) {
    return { rows: String(values[0]) === String(testBook.id) ? [testBook] : [] };
  }

  if (query.startsWith('INSERT INTO books')) {
    return { rows: [] };
  }

  throw new Error(`Unexpected database query: ${query}`);
});

jest.unstable_mockModule('../db/connection.js', () => ({
  default: { query: dbQuery }
}));

const request = (await import('supertest')).default;
const { default: app } = await import('../app.js');

describe('authentication and protected pages', () => {
  beforeEach(() => {
    dbQuery.mockClear();
  });

  test.each(['/login', '/register'])('%s is available without a session', async (path) => {
    const response = await request(app).get(path);

    expect(response.status).toBe(200);
  });

  test.each([
    ['get', '/'],
    ['get', '/books/42'],
    ['get', '/add-book'],
    ['post', '/add-book']
  ])('redirects unauthenticated %s %s requests to login', async (method, path) => {
    const response = await request(app)[method](path);

    expect(response.status).toBe(302);
    expect(response.headers.location).toBe('/login');
  });

  test('rejects invalid login credentials', async () => {
    const response = await request(app)
      .post('/login')
      .type('form')
      .send({ email: testUser.email, password: 'wrong-password' });

    expect(response.status).toBe(302);
    expect(response.headers.location).toBe('/login');
  });

  test('creates a session and serves protected pages after successful login', async () => {
    const agent = request.agent(app);
    const loginResponse = await agent
      .post('/login')
      .type('form')
      .send({ email: testUser.email, password: 'correct-password' });

    expect(loginResponse.status).toBe(302);
    expect(loginResponse.headers.location).toBe('/');
    expect(loginResponse.headers['set-cookie']).toBeDefined();

    const libraryResponse = await agent.get('/');
    expect(libraryResponse.status).toBe(200);
    expect(libraryResponse.text).toContain(testBook.title);

    const bookResponse = await agent.get(`/books/${testBook.id}`);
    expect(bookResponse.status).toBe(200);
    expect(bookResponse.text).toContain(testBook.title);

    const addBookResponse = await agent.get('/add-book');
    expect(addBookResponse.status).toBe(200);

    const createBookResponse = await agent
      .post('/add-book')
      .type('form')
      .send({
        title: 'New Book',
        description: 'A newly added book.',
        isbn: '9876543210'
      });
    expect(createBookResponse.status).toBe(302);
    expect(createBookResponse.headers.location).toBe('/');
  });

  test('ends the session on logout and redirects to login', async () => {
    const agent = request.agent(app);
    await agent
      .post('/login')
      .type('form')
      .send({ email: testUser.email, password: 'correct-password' });

    const logoutResponse = await agent.get('/logout');

    expect(logoutResponse.status).toBe(302);
    expect(logoutResponse.headers.location).toBe('/login');

    const protectedResponse = await agent.get('/');
    expect(protectedResponse.status).toBe(302);
    expect(protectedResponse.headers.location).toBe('/login');
  });

  test('returns 404 for a missing book when authenticated', async () => {
    const agent = request.agent(app);
    await agent
      .post('/login')
      .type('form')
      .send({ email: testUser.email, password: 'correct-password' });

    const response = await agent.get('/books/999');

    expect(response.status).toBe(404);
  });
});
