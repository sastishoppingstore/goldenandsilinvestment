<?php
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/auth.php';
Auth::logout();
header('Location: '.SITE_URL.'/login.php');
exit;
