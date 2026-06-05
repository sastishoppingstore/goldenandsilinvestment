<?php
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/auth.php';
require_once __DIR__ . '/functions.php';

if (Auth::check()) redirect(SITE_URL.'/index.php');

$error = '';
$refCode = $_GET['ref'] ?? '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if ($_POST['action'] === 'login') {
        if (Auth::login($_POST['email']??'', $_POST['password']??'')) {
            redirect(SITE_URL.'/index.php');
        } else {
            $error = 'Invalid email or password.';
        }
    } elseif ($_POST['action'] === 'register') {
        $id = Auth::register($_POST['name']??'', $_POST['email']??'', $_POST['password']??'', $_POST['ref_code']??'');
        if ($id) {
            Auth::login($_POST['email'], $_POST['password']);
            redirect(SITE_URL.'/index.php');
        } else {
            $error = 'Email already registered.';
        }
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Login - <?= SITE_NAME ?></title>
<link rel="stylesheet" href="<?= SITE_URL ?>/assets/style.css">
</head>
<body>
<div class="login-page">
  <div class="login-card">
    <div class="login-logo"><?= SITE_NAME ?></div>
    <div class="login-sub">Investment & Trading Platform</div>

    <?php if($error): ?><div class="alert alert-error"><?= htmlspecialchars($error) ?></div><?php endif; ?>

    <div class="tabs" style="margin-bottom:24px">
      <button class="tab active" onclick="switchTab('login',this)">Login</button>
      <button class="tab" onclick="switchTab('register',this)">Register</button>
    </div>

    <form id="loginForm" method="POST">
      <input type="hidden" name="action" value="login">
      <div class="form-group">
        <label class="form-label">Email</label>
        <input type="email" name="email" class="form-control form-control-dark" placeholder="your@email.com" required>
      </div>
      <div class="form-group">
        <label class="form-label">Password</label>
        <input type="password" name="password" class="form-control form-control-dark" placeholder="••••••••" required>
      </div>
      <button type="submit" class="btn btn-gold btn-block">Sign In</button>
    </form>

    <form id="registerForm" method="POST" style="display:none">
      <input type="hidden" name="action" value="register">
      <div class="form-group">
        <label class="form-label">Full Name</label>
        <input type="text" name="name" class="form-control form-control-dark" placeholder="John Doe" required>
      </div>
      <div class="form-group">
        <label class="form-label">Email</label>
        <input type="email" name="email" class="form-control form-control-dark" placeholder="your@email.com" required>
      </div>
      <div class="form-group">
        <label class="form-label">Password</label>
        <input type="password" name="password" class="form-control form-control-dark" placeholder="Min 8 characters" required minlength="8">
      </div>
      <div class="form-group">
        <label class="form-label">Referral Code <span style="color:rgba(212,175,55,.4)">(optional)</span></label>
        <input type="text" name="ref_code" class="form-control form-control-dark" placeholder="e.g. REF1234567" value="<?= htmlspecialchars($refCode) ?>">
      </div>
      <button type="submit" class="btn btn-gold btn-block">Create Account</button>
    </form>

    <?php if($refCode): ?>
    <p style="text-align:center;margin-top:12px;font-size:.8rem;color:rgba(212,175,55,.6)">
      🎁 You were invited! Register to get bonus.
    </p>
    <?php endif; ?>
  </div>
</div>
<script>
function switchTab(tab,el){
  document.querySelectorAll('.tab').forEach(t=>t.classList.remove('active'));
  el.classList.add('active');
  document.getElementById('loginForm').style.display=tab==='login'?'':'none';
  document.getElementById('registerForm').style.display=tab==='register'?'':'none';
}
<?php if($refCode): ?>
// Auto-switch to register if ref code present
document.addEventListener('DOMContentLoaded',()=>{
  document.querySelectorAll('.tab')[1].click();
});
<?php endif; ?>
</script>
</body>
</html>
