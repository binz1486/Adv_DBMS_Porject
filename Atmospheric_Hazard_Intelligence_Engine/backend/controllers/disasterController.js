import pool from '../config/db.js';

export const getDisasters = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT d.*, l.city_name 
      FROM DisasterEvent d
      JOIN Location l ON d.location_id = l.location_id
      ORDER BY d.started_at DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch disasters data', details: err.message });
  }
};
