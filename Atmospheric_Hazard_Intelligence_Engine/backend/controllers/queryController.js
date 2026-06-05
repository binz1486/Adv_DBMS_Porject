import pool from '../config/db.js';

export const executeQuery = async (req, res) => {
  const { query } = req.body;
  
  if (!query) {
    return res.status(400).json({ error: 'No query provided' });
  }

  // Seamless SQL Security Guard
  const cleanQuery = query.trim();
  const upper = cleanQuery.toUpperCase();
  
  // 1. Block command stacking (Injection attempt)
  if (cleanQuery.includes(';') && cleanQuery.split(';').filter(v => v.trim()).length > 1) {
    return res.status(403).json({ error: 'Security Intercept: Multi-statement execution is disabled.' });
  }

  // 2. Block administrative keywords
  const restricted = ['GRANT', 'REVOKE', 'INFORMATION_SCHEMA', 'SYSTEM'];
  if (restricted.some(key => upper.includes(key))) {
    return res.status(403).json({ error: `Security Intercept: Illegal keyword detected.` });
  }

  try {
    const [rows, fields] = await pool.query(query);
    res.json({ success: true, data: rows, fields: fields?.map(f => f.name) || [] });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};
