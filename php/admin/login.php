<?php
require_once __DIR__ . '/../config.php';
require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/../auth.php';
require_once __DIR__ . '/../functions.php';

// Already logged in as admin
if (Auth::check() && Auth::isAdmin()) {
    header('Location: index.php');
    exit;
}

$error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (Auth::login($_POST['email'] ?? '', $_POST['password'] ?? '')) {
        if (Auth::isAdmin()) {
            header('Location: index.php');
            exit;
        } else {
            Auth::logout();
            $error = 'Access denied. Admin only.';
        }
    } else {
        $error = 'Invalid credentials.';
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Admin Login</title>
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:'Segoe UI',sans-serif;background:linear-gradient(135deg,#0f0f1a,#1a1a2e);min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px}
.card{background:rgba(255,255,255,.04);border:1px solid rgba(212,175,55,.2);border-radius:20px;padding:36px;width:100%;max-width:380px}
h1{color:#D4AF37;font-size:1.5rem;font-weight:900;letter-spacing:3px;text-align:center;margin-bottom:4px}
.sub{text-align:center;color:rgba(212,175,55,.4);font-size:.8rem;margin-bottom:28px}
label{display:block;font-size:.82rem;color:rgba(212,175,55,.7);margin-bottom:5px;font-weight:600}
input{width:100%;padding:11px 14px;background:rgba(212,175,55,.06);border:1px solid rgba(212,175,55,.2);border-radius:10px;color:#fff;font-size:.9rem;margin-bottom:14px;outline:none}
input:focus{border-color:#D4AF37}
input::placeholder{color:rgba(212,175,55,.25)}
.btn{width:100%;padding:13px;border-radius:12px;font-weight:800;font-size:.9rem;cursor:pointer;border:none;background:linear-gradient(135deg,#E8C547,#D4AF37,#B8941F);color:#1a1a2e;box-shadow:0 4px 0 #8B6914;margin-top:4px}
.btn:active{transform:translateY(3px);box-shadow:0 1px 0 #8B6914}
.error{background:rgba(239,68,68,.15);border:1px solid rgba(239,68,68,.3);color:#fca5a5;padding:10px 14px;border-radius:10px;font-size:.83rem;margin-bottom:16px}
</style>
</head>
<body>
<div class="card">
  <h1>⚙️ ADMIN</h1>
  <div class="sub"><?= htmlspecialchars(SITE_NAME) ?> Control Panel</div>
  <?php if($error): ?><div class="error"><?= htmlspecialchars($error) ?></div><?php endif; ?>
  <form method="POST">
    <label>Email</label>
    <input type="email" name="email" placeholder="admin@email.com" required autofocus>
    <label>Password</label>
    <input type="password" name="password" placeholder="••••••••" required>
    <button type="submit" class="btn">Login to Admin Panel</button>
  </form>
</div>
</body>
</html>
