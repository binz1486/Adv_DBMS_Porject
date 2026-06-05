import pool from '../config/db.js';

export const getAirQuality = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT aq.*, l.city_name 
      FROM AirQuality aq
      JOIN Location l ON aq.location_id = l.location_id
      ORDER BY aq.recorded_at DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch air quality data', details: err.message });
  }
};

export const getAQILatest = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM AirQuality ORDER BY recorded_at DESC LIMIT 10');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Database error', details: err.message });
  }
};
