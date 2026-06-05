<?php
define('DB_HOST',    'sql313.infinityfree.com');
define('DB_NAME',    'if0_41786696_forex');
define('DB_USER',    'if0_41786696');
define('DB_PASS',    'Saminabibi16');
define('DB_CHARSET', 'utf8mb4');

define('SITE_NAME',   'W-FX');
define('ADMIN_EMAIL', 'admin@w-fx.com');
define('SESSION_LIFETIME', 86400);
define('MIN_DEPOSIT', 10);
define('MAX_LEVERAGE', 500);

// Auto base URL
$_p = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
$_h = $_SERVER['HTTP_HOST'] ?? 'localhost';
$_d = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '')), '/');
foreach (['/admin', '/api', '/includes'] as $_s) {
    if (str_ends_with($_d, $_s)) $_d = substr($_d, 0, -strlen($_s));
}
define('SITE_URL', $_p . '://' . $_h . $_d);
define('BASE_PATH', realpath(__DIR__));

if (session_status() === PHP_SESSION_NONE) {
    session_set_cookie_params(SESSION_LIFETIME);
    session_start();
}
