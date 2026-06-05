<?php
require_once __DIR__ . '/../config.php';
require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/../auth.php';
require_once __DIR__ . '/../functions.php';

$currentUser = Auth::user();
$currentPath = basename($_SERVER['PHP_SELF']);
$flash = getFlash();
$B = SITE_URL;

// IP Block check - admin users are NEVER blocked
$userIp = $_SERVER['REMOTE_ADDR'] ?? '';
try {
    $blocked = DB::fetch("SELECT id FROM blocked_ips WHERE ip=? AND is_active=1", [$userIp]);
    if ($blocked && $currentUser['role'] !== 'admin') {
        http_response_code(403);
        die('<div style="font-family:sans-serif;text-align:center;padding:80px;background:#1a1a2e;color:#D4AF37;min-height:100vh"><h1>Access Denied</h1><p style="color:rgba(212,175,55,.5)">Your IP has been blocked. Contact support.</p></div>');
    }
} catch (Exception $e) {}

try {
    if ($currentUser && ($currentUser['last_login_ip'] ?? '') !== $userIp) {
        DB::update('users', ['last_login_ip' => $userIp], 'id=?', [$currentUser['id']]);
    }
} catch (Exception $e) {}

function isActive(string $page): string {
    global $currentPath;
    return $currentPath === $page ? 'active' : '';
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0">
<title><?= htmlspecialchars($pageTitle ?? SITE_NAME) ?></title>
<link rel="stylesheet" href="<?= $B ?>/assets/style.css">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
</head>
<body>

<nav class="navbar">
  <a href="<?= $B ?>/index.php" class="navbar-brand"><?= htmlspecialchars(SITE_NAME) ?></a>
  <div class="nav-links">
    <a href="<?= $B ?>/index.php" class="<?= isActive('index.php') ?>"><i class="fa fa-home"></i> Home</a>
    <a href="<?= $B ?>/markets.php" class="<?= isActive('markets.php') ?>"><i class="fa fa-chart-bar"></i> Markets</a>
    <?php if ($currentUser): ?>
      <a href="<?= $B ?>/dashboard.php" class="<?= isActive('dashboard.php') ?>"><i class="fa fa-th-large"></i> Dashboard</a>
      <a href="<?= $B ?>/trade.php" class="<?= isActive('trade.php') ?>"><i class="fa fa-exchange-alt"></i> Trade</a>
      <a href="<?= $B ?>/wallet.php" class="<?= isActive('wallet.php') ?>"><i class="fa fa-wallet"></i> Wallet</a>
      <a href="<?= $B ?>/orders.php" class="<?= isActive('orders.php') ?>"><i class="fa fa-list"></i> Orders</a>
      <!-- NO ADMIN BUTTON FOR USERS - admin goes directly to /admin/index.php -->
    <?php endif; ?>
  </div>
  <div class="nav-user">
    <?php if ($currentUser): ?>
      <div class="avatar"><?= strtoupper(substr($currentUser['name'] ?? 'U', 0, 1)) ?></div>
      <a href="<?= $B ?>/profile.php" style="color:rgba(212,175,55,.7);font-size:.85rem;display:none" class="hidden-mobile"><?= htmlspecialchars($currentUser['name'] ?? '') ?></a>
      <a href="<?= $B ?>/logout.php" class="btn btn-outline btn-sm"><i class="fa fa-sign-out-alt"></i></a>
    <?php else: ?>
      <a href="<?= $B ?>/login.php" class="btn btn-gold btn-sm"><i class="fa fa-sign-in-alt"></i> Login</a>
    <?php endif; ?>
  </div>
</nav>

<?php if ($flash): ?>
<div style="position:fixed;top:70px;right:16px;z-index:9999;min-width:280px;max-width:360px">
  <div class="alert alert-<?= $flash['type'] === 'success' ? 'success' : 'error' ?>">
    <?= htmlspecialchars($flash['msg']) ?>
  </div>
</div>
<script>setTimeout(()=>document.querySelector('.alert')?.remove(),4000)</script>
<?php endif; ?>

<div class="container">
