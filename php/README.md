# W-FX PHP Platform - Setup Guide

## Requirements
- PHP 8.0+
- MySQL 5.7+
- Apache with mod_rewrite

## Setup Steps

### 1. Database
```sql
-- MySQL mein run karo:
source /path/to/php/schema.sql
```

### 2. Config Update
`php/config.php` mein apni DB details:
```php
define('DB_HOST', 'localhost');
define('DB_NAME', 'wfx_investment');
define('DB_USER', 'your_db_user');
define('DB_PASS', 'your_db_password');
define('SITE_URL', 'http://yourdomain.com/wfx');
```

### 3. File Upload
`php/` folder ko server pe `/wfx/` naam se upload karo.

### 4. Login
- **Admin:** admin@w-fx.com / password
- **User:** john@example.com / password

---

## File Structure
```
php/
├── config.php          DB config + constants
├── db.php              PDO database class
├── auth.php            Login/register/session
├── functions.php       Helper functions
├── schema.sql          Database schema + seed data
├── .htaccess           URL rewriting + security
├── assets/style.css    Gold/cream theme
├── includes/
│   ├── header.php      Navbar
│   └── footer.php      Bottom nav
├── login.php           Login + Register
├── logout.php
├── index.php           Home (packages, chart, balance)
├── markets.php         Live markets
├── dashboard.php       User dashboard
├── wallet.php          Deposit/Withdraw
├── orders.php          Trading orders
├── profile.php         Profile settings
├── trade.php           Trading interface
├── admin/
│   └── index.php       Admin panel (5 tabs)
└── api/
    ├── wallet.php      Deposit/withdraw handler
    ├── invest.php      Investment handler
    └── trade.php       Order placement
```

## Admin Panel Features
- **Dashboard** — Stats, recent users & transactions
- **Users** — View all users, change status (active/suspended/banned)
- **Orders** — All trading orders
- **Transactions** — Approve/reject deposits & withdrawals
- **Settings** — Site name, colors, deposit address, min deposit, leverage
