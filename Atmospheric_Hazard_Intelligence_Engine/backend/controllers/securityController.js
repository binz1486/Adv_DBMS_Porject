import db from '../config/db.js';

// Get all security logs (filtered by user if email provided)
export const getLogs = async (req, res) => {
    try {
        const { email } = req.query;
        let sql = 'SELECT * FROM SecurityActivityLogs ORDER BY recorded_at DESC LIMIT 50';
        let params = [];
        if (email) {
            sql = 'SELECT * FROM SecurityActivityLogs WHERE user_email = ? ORDER BY recorded_at DESC LIMIT 50';
            params = [email];
        }
        const [results] = await db.query(sql, params);
        res.json(results);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Add a new security event log
export const addLog = async (req, res) => {
    try {
        const { email, event, status, location, device } = req.body;
        const sql = 'INSERT INTO SecurityActivityLogs (user_email, event_type, status, location, device_info) VALUES (?, ?, ?, ?, ?)';
        const [results] = await db.query(sql, [email, event, status, location, device]);
        res.json({ message: 'Log recorded', id: results.insertId });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Enroll a passkey (store credential ID)
export const enrollPasskey = async (req, res) => {
    try {
        const { email, credentialId } = req.body;
        const sql = 'INSERT INTO UserSecurity (user_email, credential_id) VALUES (?, ?) ON DUPLICATE KEY UPDATE credential_id = ?';
        await db.query(sql, [email, credentialId, credentialId]);
        res.json({ message: 'Passkey enrolled successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Check if user has passkey
export const checkPasskey = async (req, res) => {
    try {
        const { email } = req.params;
        const sql = 'SELECT 1 FROM UserSecurity WHERE user_email = ?';
        const [results] = await db.query(sql, [email]);
        res.json({ enrolled: results.length > 0 });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Real Login check
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const sql = 'SELECT * FROM Users WHERE email = ? AND password = ?';
        const [results] = await db.query(sql, [email, password]);
        if (results.length > 0) {
            res.json({ success: true, user: results[0] });
        } else {
            res.status(401).json({ success: false, message: 'Invalid credentials' });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Change Password
export const changePassword = async (req, res) => {
    try {
        const { email, newPassword } = req.body;
        const sql = 'UPDATE Users SET password = ? WHERE email = ?';
        await db.query(sql, [newPassword, email]);
        res.json({ success: true, message: 'Password updated successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Delete Passkey
export const deletePasskey = async (req, res) => {
    try {
        const { email } = req.params;
        const sql = 'DELETE FROM UserSecurity WHERE user_email = ?';
        await db.query(sql, [email]);
        res.json({ success: true, message: 'Passkey revoked successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
