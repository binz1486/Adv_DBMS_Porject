import pool from '../config/db.js';

export const getWeather = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT w.*, l.city_name, aq.recorded_at
      FROM WeatherFactors w
      JOIN AirQuality aq ON w.aqi_id = aq.aqi_id
      JOIN Location l ON aq.location_id = l.location_id
      ORDER BY aq.recorded_at DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch weather data', details: err.message });
  }
};
