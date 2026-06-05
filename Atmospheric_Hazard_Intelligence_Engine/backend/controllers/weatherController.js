import pool from '../config/db.js';

export const getWeather = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT w.*, l.city_name 
      FROM Weather w
      JOIN Location l ON w.location_id = l.location_id
      ORDER BY w.recorded_at DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch weather data', details: err.message });
  }
};
