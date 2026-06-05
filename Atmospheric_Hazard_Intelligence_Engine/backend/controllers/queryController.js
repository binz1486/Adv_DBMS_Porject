import pool from '../config/db.js';

export const executeQuery = async (req, res) => {
  const { query } = req.body;
  
  if (!query) {
    return res.status(400).json({ error: 'No query provided' });
  }

  try {
    const [rows, fields] = await pool.query(query);
    res.json({ success: true, data: rows, fields: fields?.map(f => f.name) || [] });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};
