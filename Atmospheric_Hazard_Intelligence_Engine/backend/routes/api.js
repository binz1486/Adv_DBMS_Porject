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
import rateLimit from 'express-rate-limit';

const router = express.Router();

// Targeted brute-force protection
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10, // 10 attempts
  message: { error: "Security Lockout: Too many login attempts. Please wait 15 minutes." }
});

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
router.delete('/security/delete/:email', securityController.deletePasskey);
router.post('/login', authLimiter, securityController.login);
router.post('/security/change-password', securityController.changePassword);

export default router;
