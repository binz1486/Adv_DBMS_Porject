import express from 'express';
import pool from '../config/db.js';
import { getLocations, getLocationById } from '../controllers/locationController.js';
import { getAirQuality, getAQILatest } from '../controllers/airQualityController.js';
import { getWeather } from '../controllers/weatherController.js';
import { getPollutants } from '../controllers/pollutantController.js';
import { getDisasters } from '../controllers/disasterController.js';
import { getEmissions } from '../controllers/emissionController.js';
import { executeQuery } from '../controllers/queryController.js';
import * as securityController from '../controllers/securityController.js';

const router = express.Router();

// Status
router.get('/status', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT 1 + 1 AS solution');
    res.json({ database: 'connected', test_query: rows[0].solution });
  } catch (err) {
    res.status(500).json({ database: 'disconnected', error: err.message });
  }
});

// Intelligence Domains
router.get('/locations', getLocations);
router.get('/locations/:id', getLocationById);
router.get('/air-quality', getAirQuality);
router.get('/aqi-latest', getAQILatest);
router.get('/weather', getWeather);
router.get('/pollutants', getPollutants);
router.get('/disasters', getDisasters);
router.get('/emissions', getEmissions);
router.post('/query', executeQuery);

// Security & Passkey Routes
router.get('/security/logs', securityController.getLogs);
router.post('/security/log', securityController.addLog);
router.post('/security/enroll', securityController.enrollPasskey);
router.get('/security/status/:email', securityController.checkPasskey);
router.post('/login', securityController.login);
router.post('/security/change-password', securityController.changePassword);

export default router;
