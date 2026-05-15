import pkg from 'pg';
const { Pool } = pkg;
import dotenv from 'dotenv';

dotenv.config();

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASS,
  port: process.env.DB_PORT,
});


pool.connect((err, client, release) => {
  if (err) {
    console.error(' Error connecting to database:', err.stack);
  } else {
    console.log(' Database connected successfully');
    release();
  }
});

export default pool;