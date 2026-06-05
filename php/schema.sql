-- W-FX Investment Platform Database Schema
-- Run this SQL to create all tables

CREATE DATABASE IF NOT EXISTS wfx_investment CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE wfx_investment;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255),
    email VARCHAR(320) UNIQUE,
    password VARCHAR(255),
    phone VARCHAR(50),
    country VARCHAR(100),
    avatar TEXT,
    role ENUM('user','admin') DEFAULT 'user' NOT NULL,
    status ENUM('active','suspended','banned') DEFAULT 'active' NOT NULL,
    kyc_status ENUM('pending','verified','rejected') DEFAULT 'pending' NOT NULL,
    kyc_documents JSON,
    membership_tier ENUM('none','bronze','silver','gold','platinum','diamond') DEFAULT 'none' NOT NULL,
    two_factor_enabled TINYINT(1) DEFAULT 0,
    last_login_ip VARCHAR(45),
    last_login_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_role (role),
    INDEX idx_status (status)
);

-- Wallets table
CREATE TABLE IF NOT EXISTS wallets (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    currency VARCHAR(10) DEFAULT 'USD',
    balance DECIMAL(18,8) DEFAULT 0,
    locked_balance DECIMAL(18,8) DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_currency (user_id, currency)
);

-- Transactions table
CREATE TABLE IF NOT EXISTS transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    type ENUM('deposit','withdrawal','investment','profit','bonus','fee') NOT NULL,
    amount DECIMAL(18,8) NOT NULL,
    currency VARCHAR(10) DEFAULT 'USD',
    status ENUM('pending','approved','rejected','completed') DEFAULT 'pending' NOT NULL,
    method VARCHAR(50),
    reference VARCHAR(255),
    notes TEXT,
    admin_note TEXT,
    processed_by INT,
    processed_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_status (status),
    INDEX idx_type (type)
);

-- Investment packages
CREATE TABLE IF NOT EXISTS investment_packages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    min_amount DECIMAL(18,2) NOT NULL,
    max_amount DECIMAL(18,2) NOT NULL,
    daily_return_percent DECIMAL(5,2) NOT NULL,
    duration_days INT NOT NULL,
    total_return_percent DECIMAL(8,2) NOT NULL,
    tier ENUM('bronze','silver','gold','platinum','diamond') DEFAULT 'bronze',
    is_active TINYINT(1) DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Investments (user's active investments)
CREATE TABLE IF NOT EXISTS investments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    package_id INT NOT NULL,
    amount DECIMAL(18,8) NOT NULL,
    daily_return_percent DECIMAL(5,2) NOT NULL,
    total_earned DECIMAL(18,8) DEFAULT 0,
    status ENUM('active','completed','cancelled') DEFAULT 'active',
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    last_payout_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (package_id) REFERENCES investment_packages(id),
    INDEX idx_user_id (user_id),
    INDEX idx_status (status)
);

-- Orders (trading orders)
CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    symbol VARCHAR(20) NOT NULL,
    type ENUM('buy','sell') NOT NULL,
    order_type ENUM('market','limit','stop') DEFAULT 'market',
    amount DECIMAL(18,8) NOT NULL,
    price DECIMAL(18,8),
    stop_loss DECIMAL(18,8),
    take_profit DECIMAL(18,8),
    leverage INT DEFAULT 1,
    profit_loss DECIMAL(18,8) DEFAULT 0,
    status ENUM('open','closed','cancelled','pending') DEFAULT 'open',
    opened_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    closed_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_symbol (symbol),
    INDEX idx_status (status)
);

-- Markets
CREATE TABLE IF NOT EXISTS markets (
    id INT AUTO_INCREMENT PRIMARY KEY,
    symbol VARCHAR(20) UNIQUE NOT NULL,
    name VARCHAR(100),
    category ENUM('forex','crypto','stocks','commodities') DEFAULT 'forex',
    bid DECIMAL(18,8),
    ask DECIMAL(18,8),
    change_24h DECIMAL(8,4) DEFAULT 0,
    volume_24h DECIMAL(18,2) DEFAULT 0,
    high_24h DECIMAL(18,8),
    low_24h DECIMAL(18,8),
    is_active TINYINT(1) DEFAULT 1,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- System settings
CREATE TABLE IF NOT EXISTS system_settings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    `key` VARCHAR(100) UNIQUE NOT NULL,
    value TEXT NOT NULL,
    type ENUM('string','json','boolean','number') DEFAULT 'string',
    `group` ENUM('branding','payment','trading','security') DEFAULT 'branding',
    is_public TINYINT(1) DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_key (`key`),
    INDEX idx_group (`group`)
);

-- ============================================
-- SEED DATA
-- ============================================

-- Admin user (password: admin123)
INSERT IGNORE INTO users (name, email, password, role, status, kyc_status, membership_tier) VALUES
('Admin', 'admin@w-fx.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin', 'active', 'verified', 'diamond'),
('John Doe', 'john@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'user', 'active', 'verified', 'gold'),
('Jane Smith', 'jane@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'user', 'active', 'pending', 'silver');

-- Wallets for users
INSERT IGNORE INTO wallets (user_id, currency, balance) VALUES
(1, 'USD', 50000.00),
(2, 'USD', 12500.00),
(3, 'USD', 3200.00);

-- Investment packages
INSERT IGNORE INTO investment_packages (name, description, min_amount, max_amount, daily_return_percent, duration_days, total_return_percent, tier) VALUES
('Bronze Starter', 'Perfect for beginners. Low risk, steady returns.', 10, 999, 0.50, 30, 15.00, 'bronze'),
('Silver Growth', 'Balanced portfolio with moderate returns.', 1000, 4999, 1.00, 30, 30.00, 'silver'),
('Gold Premium', 'High performance investment for serious traders.', 5000, 19999, 1.50, 30, 45.00, 'gold'),
('Platinum Elite', 'Exclusive package for premium members.', 20000, 99999, 2.00, 30, 60.00, 'platinum'),
('Diamond VIP', 'Maximum returns for VIP investors.', 100000, 999999, 3.20, 30, 96.00, 'diamond');

-- Markets
INSERT IGNORE INTO markets (symbol, name, category, bid, ask, change_24h) VALUES
('EUR/USD', 'Euro / US Dollar', 'forex', 1.08542, 1.08558, 0.12),
('GBP/USD', 'British Pound / US Dollar', 'forex', 1.26834, 1.26850, -0.08),
('USD/JPY', 'US Dollar / Japanese Yen', 'forex', 149.234, 149.250, 0.35),
('BTC/USD', 'Bitcoin / US Dollar', 'crypto', 67234.50, 67250.00, 2.45),
('ETH/USD', 'Ethereum / US Dollar', 'crypto', 3456.78, 3457.50, 1.23),
('XAU/USD', 'Gold / US Dollar', 'commodities', 2345.60, 2346.20, 0.67),
('USD/CHF', 'US Dollar / Swiss Franc', 'forex', 0.89234, 0.89250, -0.15),
('AUD/USD', 'Australian Dollar / US Dollar', 'forex', 0.65432, 0.65448, 0.22);

-- System settings
INSERT IGNORE INTO system_settings (`key`, value, type, `group`, is_public) VALUES
('site_name', 'W-FX', 'string', 'branding', 1),
('primary_color', '#D4AF37', 'string', 'branding', 1),
('contact_email', 'support@w-fx.com', 'string', 'branding', 1),
('support_phone', '+1-800-WFX-TRADE', 'string', 'branding', 1),
('min_deposit', '10', 'number', 'payment', 1),
('max_leverage', '500', 'number', 'trading', 1),
('maintenance_mode', '0', 'boolean', 'security', 0),
('deposit_wallet_address', 'TRX_WALLET_ADDRESS_HERE', 'string', 'payment', 1);

-- Sample transactions
INSERT IGNORE INTO transactions (user_id, type, amount, currency, status, method, created_at) VALUES
(2, 'deposit', 5000.00, 'USD', 'approved', 'crypto', NOW() - INTERVAL 5 DAY),
(2, 'deposit', 7500.00, 'USD', 'approved', 'bank', NOW() - INTERVAL 3 DAY),
(3, 'deposit', 3200.00, 'USD', 'pending', 'crypto', NOW() - INTERVAL 1 DAY),
(2, 'withdrawal', 500.00, 'USD', 'pending', 'crypto', NOW() - INTERVAL 2 HOUR);
