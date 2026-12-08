import PG from 'pg';

const db = new PG.Pool({
  connectionString: process.env.CONNECTION_STRING
});

export default db;
