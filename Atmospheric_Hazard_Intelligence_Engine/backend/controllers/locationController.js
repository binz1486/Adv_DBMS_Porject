import pool from '../config/db.js';

export const getLocations = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM Location');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch locations', details: err.message });
  }
};

export const getLocationById = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM Location WHERE location_id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Location not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Database error', details: err.message });
  }
};
