import pool from '../config/db.js';

export const getEmissions = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT e.*, l.city_name 
      FROM EmissionSources e
      JOIN Location l ON e.location_id = l.location_id
      ORDER BY e.recorded_date DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch emissions data', details: err.message });
  }
};
