-- Security & Passkey Tables
CREATE TABLE IF NOT EXISTS UserSecurity (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_email VARCHAR(255) NOT NULL,
    credential_id TEXT NOT NULL,
    public_key TEXT,
    counter INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY (user_email)
);

CREATE TABLE IF NOT EXISTS SecurityActivityLogs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_email VARCHAR(255) NOT NULL,
    event_type VARCHAR(100) NOT NULL,
    status VARCHAR(50) NOT NULL,
    location VARCHAR(255),
    device_info TEXT,
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
