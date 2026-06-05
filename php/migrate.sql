-- Run this migration on existing database

-- 1. Add referral_code to users (skip if already done)
ALTER TABLE users 
  ADD COLUMN IF NOT EXISTS referral_code VARCHAR(20) UNIQUE DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS referred_by INT DEFAULT NULL;

UPDATE users SET referral_code = CONCAT('REF', LPAD(id, 6, '0')) WHERE referral_code IS NULL;

-- 2. Payment methods table
CREATE TABLE IF NOT EXISTS payment_methods (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    type ENUM('crypto','jazzcash','easypaisa','bank') NOT NULL,
    account_number VARCHAR(255),
    account_title VARCHAR(255),
    qr_image VARCHAR(500),
    instructions TEXT,
    is_active TINYINT(1) DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 3. Add columns to transactions
ALTER TABLE transactions
  ADD COLUMN IF NOT EXISTS receipt_image VARCHAR(500) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS payment_method_id INT DEFAULT NULL;

-- 4. Referrals table
CREATE TABLE IF NOT EXISTS referrals (
    id INT AUTO_INCREMENT PRIMARY KEY,
    referrer_id INT NOT NULL,
    referred_id INT NOT NULL,
    invite_bonus_paid TINYINT(1) DEFAULT 0,
    deposit_bonus_paid TINYINT(1) DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (referrer_id) REFERENCES users(id),
    FOREIGN KEY (referred_id) REFERENCES users(id)
);

-- 5. Blocked IPs table
CREATE TABLE IF NOT EXISTS blocked_ips (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ip VARCHAR(45) NOT NULL UNIQUE,
    reason VARCHAR(255),
    is_active TINYINT(1) DEFAULT 1,
    blocked_by INT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 6. Referral + withdrawal settings
INSERT IGNORE INTO system_settings (`key`, value, type, `group`, is_public) VALUES
('referral_invite_bonus', '5', 'number', 'payment', 0),
('referral_deposit_bonus_percent', '5', 'number', 'payment', 0),
('referral_enabled', '1', 'boolean', 'payment', 1),
('withdrawal_jazzcash', '', 'string', 'payment', 0),
('withdrawal_easypaisa', '', 'string', 'payment', 0),
('withdrawal_crypto', '', 'string', 'payment', 0);

-- 7. Seed payment methods
INSERT IGNORE INTO payment_methods (name, type, account_number, account_title, instructions) VALUES
('USDT TRC20', 'crypto', 'TRX_ADDRESS_HERE', 'USDT Wallet', 'Send USDT on TRC20 network only. Upload screenshot after sending.'),
('JazzCash', 'jazzcash', '03001234567', 'Admin Name', 'Send to JazzCash number and upload receipt screenshot.'),
('EasyPaisa', 'easypaisa', '03001234567', 'Admin Name', 'Send to EasyPaisa number and upload receipt screenshot.');
