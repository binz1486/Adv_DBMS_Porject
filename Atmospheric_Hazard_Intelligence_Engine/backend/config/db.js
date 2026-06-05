import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load .env from backend folder
dotenv.config({ path: path.resolve(__dirname, '../.env') });

/**
 * Creating a connection pool to handle multiple queries and ensure
 * persistence without manually opening/closing connections every time.
 */
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
  database: process.env.DB_NAME || 'atmospheric_hazard_intelligence_engine',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Test connection
try {
  const connection = await pool.getConnection();
  console.log('✅ MySQL Intelligence Database Connected Successfully.');
  connection.release();
} catch (err) {
  console.error('❌ Database Connection Failed:', err.message);
}

export default pool;
