import { beforeEach, describe, expect, jest, test } from '@jest/globals';
import bcrypt from 'bcrypt';

const dbQuery = jest.fn();

jest.unstable_mockModule('../db/connection.js', () => ({
  default: { query: dbQuery }
}));

const { registerUser } = await import('../db/books.js');

describe('registerUser', () => {
  beforeEach(() => {
    dbQuery.mockReset();
  });

  test('checks for duplicates, hashes the password, and inserts the user', async () => {
    dbQuery
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [] });

    await expect(
      registerUser('reader', 'reader@example.com', 'password123')
    ).resolves.toBe('User created successfully');

    expect(dbQuery).toHaveBeenNthCalledWith(
      1,
      'SELECT 1 FROM users WHERE email = $1 OR username = $2',
      ['reader@example.com', 'reader']
    );

    const [insertQuery, insertValues] = dbQuery.mock.calls[1];
    expect(insertQuery).toBe(
      'INSERT INTO users (username,email,password) VALUES ($1,$2,$3)'
    );
    expect(insertValues.slice(0, 2)).toEqual(['reader', 'reader@example.com']);
    await expect(bcrypt.compare('password123', insertValues[2])).resolves.toBe(true);
  });

  test('does not insert when the email or username already exists', async () => {
    dbQuery.mockResolvedValueOnce({ rows: [{ '?column?': 1 }] });

    await expect(
      registerUser('reader', 'reader@example.com', 'password123')
    ).resolves.toBe('Username or email already in use');
    expect(dbQuery).toHaveBeenCalledTimes(1);
  });

  test('propagates database errors instead of reporting success', async () => {
    const error = new Error('Database unavailable');
    dbQuery.mockRejectedValueOnce(error);

    await expect(
      registerUser('reader', 'reader@example.com', 'password123')
    ).rejects.toBe(error);
  });
});
