import pool from '../config/db.js';

export const getPollutants = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT p.*, l.city_name 
      FROM Pollutants p
      JOIN AirQuality aq ON p.aqi_id = aq.aqi_id
      JOIN Location l ON aq.location_id = l.location_id
      ORDER BY aq.recorded_at DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch pollutants data', details: err.message });
  }
};
