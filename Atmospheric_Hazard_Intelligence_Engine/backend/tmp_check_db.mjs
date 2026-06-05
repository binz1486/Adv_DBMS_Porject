import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env') });

async function checkSchema() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
  });

  try {
    console.log('--- TABLES ---');
    const [tables] = await pool.query('SHOW TABLES');
    console.log(JSON.stringify(tables, null, 2));

    for (const tableObj of tables) {
      const tableName = Object.values(tableObj)[0];
      console.log(`\n--- COLUMNS FOR ${tableName} ---`);
      const [columns] = await pool.query(`DESCRIBE ${tableName}`);
      console.log(JSON.stringify(columns, null, 2));
    }

    await pool.end();
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
}

checkSchema();
