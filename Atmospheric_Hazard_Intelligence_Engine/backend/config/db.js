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

// Test connection and bootstrap tables
try {
  const connection = await pool.getConnection();
  console.log('✅ MySQL Intelligence Database Connected Successfully.');
  
  // Bootstrap Security Tables
  await connection.query(`
    CREATE TABLE IF NOT EXISTS UserSecurity (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_email VARCHAR(255) NOT NULL,
        credential_id TEXT NOT NULL,
        public_key TEXT,
        counter INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY (user_email)
    )
  `);

  await connection.query(`
    CREATE TABLE IF NOT EXISTS SecurityActivityLogs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_email VARCHAR(255) NOT NULL,
        event_type VARCHAR(100) NOT NULL,
        status VARCHAR(50) NOT NULL,
        location VARCHAR(255),
        device_info TEXT,
        recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await connection.query(`
    CREATE TABLE IF NOT EXISTS Users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        name VARCHAR(255),
        role VARCHAR(100) DEFAULT 'Analyst',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Seed default admin if not exists
  await connection.query(`
    INSERT IGNORE INTO Users (email, password, name, role) 
    VALUES ('admin@ahie.com', 'admin123', 'Binz Admin', 'Super Admin')
  `);
  
  console.log('🛡️ Security & User Schema Bootstrapped Successfully.');
  connection.release();
} catch (err) {
  console.error('❌ Database Connection/Bootstrap Failed:', err.message);
}

export default pool;
