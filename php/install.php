<?php
session_start();

$configFile = __DIR__ . '/config.php';
$lockFile   = __DIR__ . '/.installed';
$base       = rtrim(dirname($_SERVER['SCRIPT_NAME']), '/');

// Already installed
if (file_exists($lockFile)) {
    die('
    <div style="font-family:sans-serif;text-align:center;padding:60px;background:#1a1a2e;min-height:100vh;color:#D4AF37">
      <h2 style="margin-bottom:16px">✅ Already Installed</h2>
      <a href="'.$base.'/index.php" style="color:#D4AF37;margin-right:20px;font-size:1.1rem">🌐 Go to Site</a>
      <a href="'.$base.'/admin/index.php" style="color:#D4AF37;font-size:1.1rem">⚙️ Admin Panel</a>
    </div>');
}

$step   = (int)($_GET['step'] ?? 1);
$errors = [];
$success = false;

// STEP 2: Test DB + run schema
if ($step === 2 && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $_SESSION['install'] = $_POST;
    try {
        $pdo = new PDO(
            "mysql:host={$_POST['db_host']};charset=utf8mb4",
            $_POST['db_user'], $_POST['db_pass'],
            [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
        );
        $pdo->exec("CREATE DATABASE IF NOT EXISTS `{$_POST['db_name']}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
        $pdo->exec("USE `{$_POST['db_name']}`");
        $sql = file_get_contents(__DIR__ . '/schema.sql');
        $sql = preg_replace('/^(CREATE DATABASE|USE).+;/mi', '', $sql);
        foreach (array_filter(array_map('trim', explode(';', $sql))) as $q) {
            if ($q) $pdo->exec($q);
        }
        header('Location: install.php?step=3');
        exit;
    } catch (Exception $e) {
        $errors[] = 'DB Error: ' . $e->getMessage();
        $step = 1;
    }
}

// STEP 3: Save config + admin
if ($step === 3 && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $d = array_merge($_SESSION['install'] ?? [], $_POST);
    if (empty($d['site_name']))  $errors[] = 'Site name required';
    if (empty($d['admin_email'])) $errors[] = 'Admin email required';
    if (strlen($d['admin_pass'] ?? '') < 6) $errors[] = 'Password min 6 chars';

    if (!$errors) {
        $siteUrl = 'https://' . $_SERVER['HTTP_HOST'] . $base;
        $config = '<?php
define(\'DB_HOST\',    \'' . $d['db_host'] . '\');
define(\'DB_NAME\',    \'' . $d['db_name'] . '\');
define(\'DB_USER\',    \'' . $d['db_user'] . '\');
define(\'DB_PASS\',    \'' . $d['db_pass'] . '\');
define(\'DB_CHARSET\', \'utf8mb4\');
define(\'SITE_NAME\',  \'' . htmlspecialchars($d['site_name'], ENT_QUOTES) . '\');
define(\'ADMIN_EMAIL\',\'' . $d['admin_email'] . '\');
define(\'SESSION_LIFETIME\', 86400);
define(\'MIN_DEPOSIT\', 10);
define(\'MAX_LEVERAGE\', 500);
// Auto base URL
$_p = (!empty($_SERVER[\'HTTPS\'])&&$_SERVER[\'HTTPS\']!==\'off\')?\'https\':\'http\';
$_h = $_SERVER[\'HTTP_HOST\']??\'localhost\';
$_d = rtrim(str_replace(\'\\\\\',\'/\',dirname($_SERVER[\'SCRIPT_NAME\']??\'\')),\'/\');
foreach([\'/admin\',\'/api\',\'/includes\'] as $_s){if(str_ends_with($_d,$_s))$_d=substr($_d,0,-strlen($_s));}
define(\'SITE_URL\', $_p.\'://\'.$_h.$_d);
define(\'BASE_PATH\', realpath(__DIR__));
if(session_status()===PHP_SESSION_NONE){session_set_cookie_params(86400);session_start();}
';
        file_put_contents($configFile, $config);

        require_once __DIR__ . '/db.php';
        $hash = password_hash($d['admin_pass'], PASSWORD_BCRYPT);
        DB::query("UPDATE users SET name=?,email=?,password=? WHERE role='admin' LIMIT 1",
            [$d['admin_name'] ?: 'Admin', $d['admin_email'], $hash]);
        DB::query("UPDATE system_settings SET value=? WHERE `key`='site_name'", [$d['site_name']]);
        DB::query("UPDATE system_settings SET value=? WHERE `key`='contact_email'", [$d['admin_email']]);

        file_put_contents($lockFile, date('Y-m-d H:i:s'));
        $success = true;
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Install - W-FX</title>
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:'Segoe UI',sans-serif;background:linear-gradient(135deg,#0f0f1a,#1a1a2e);min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px}
.card{background:rgba(255,255,255,.05);border:1px solid rgba(212,175,55,.25);border-radius:20px;padding:36px;width:100%;max-width:500px}
h1{color:#D4AF37;font-size:1.8rem;font-weight:900;letter-spacing:3px;text-align:center;margin-bottom:4px}
.sub{color:rgba(212,175,55,.45);text-align:center;font-size:.85rem;margin-bottom:24px}
.steps{display:flex;margin-bottom:24px;border-radius:10px;overflow:hidden;border:1px solid rgba(212,175,55,.2)}
.si{flex:1;padding:10px;text-align:center;font-size:.78rem;font-weight:600;color:rgba(212,175,55,.4);background:rgba(212,175,55,.04)}
.si.active{background:linear-gradient(135deg,#D4AF37,#B8941F);color:#1a1a2e}
.si.done{background:rgba(212,175,55,.15);color:#D4AF37}
label{display:block;font-size:.82rem;color:rgba(212,175,55,.75);margin-bottom:5px;font-weight:600}
input,select{width:100%;padding:10px 14px;background:rgba(212,175,55,.06);border:1px solid rgba(212,175,55,.2);border-radius:10px;color:#fff;font-size:.9rem;margin-bottom:14px;outline:none}
input:focus{border-color:#D4AF37}
input::placeholder{color:rgba(212,175,55,.3)}
.btn{width:100%;padding:13px;border-radius:12px;font-weight:800;font-size:.95rem;text-transform:uppercase;cursor:pointer;border:none;background:linear-gradient(135deg,#E8C547,#D4AF37,#B8941F);color:#1a1a2e;box-shadow:0 4px 0 #8B6914;margin-top:4px}
.btn:active{transform:translateY(3px);box-shadow:0 1px 0 #8B6914}
.error{background:rgba(239,68,68,.15);border:1px solid rgba(239,68,68,.3);color:#fca5a5;padding:10px 14px;border-radius:10px;font-size:.83rem;margin-bottom:16px}
.hr{border:none;border-top:1px solid rgba(212,175,55,.12);margin:14px 0}
.sec{color:rgba(212,175,55,.45);font-size:.72rem;text-transform:uppercase;letter-spacing:1px;margin-bottom:10px}
.link-btn{display:inline-block;padding:12px 28px;border-radius:10px;font-weight:700;text-decoration:none;background:linear-gradient(135deg,#D4AF37,#B8941F);color:#1a1a2e;margin:4px}
</style>
</head>
<body>
<div class="card">
  <h1>W-FX</h1>
  <div class="sub">Installation Wizard</div>
  <div class="steps">
    <div class="si <?= $step==1&&!$success?'active':($step>1?'done':'') ?>">1. Database</div>
    <div class="si <?= $step==3&&!$success?'active':($success?'done':'') ?>">2. Site Setup</div>
    <div class="si <?= $success?'active':'' ?>">3. Done ✓</div>
  </div>

  <?php if($errors): ?>
  <div class="error"><?= implode('<br>', array_map('htmlspecialchars',$errors)) ?></div>
  <?php endif; ?>

  <?php if($success): ?>
  <div style="text-align:center;padding:10px 0">
    <div style="font-size:3rem;margin-bottom:12px">🎉</div>
    <h2 style="color:#D4AF37;margin-bottom:8px">Installation Complete!</h2>
    <p style="color:rgba(212,175,55,.5);font-size:.85rem;margin-bottom:20px">Your platform is ready to use.</p>
    <a href="<?= $base ?>/index.php" class="link-btn">🌐 View Site</a>
    <a href="<?= $base ?>/admin/index.php" class="link-btn">⚙️ Admin Panel</a>
  </div>

  <?php elseif($step === 1): ?>
  <form method="POST" action="install.php?step=2">
    <div class="sec">Database Configuration</div>
    <label>DB Host</label>
    <input type="text" name="db_host" value="<?= htmlspecialchars($_SESSION['install']['db_host']??'localhost') ?>" required>
    <label>DB Name</label>
    <input type="text" name="db_name" value="<?= htmlspecialchars($_SESSION['install']['db_name']??'') ?>" placeholder="e.g. epiz_12345678_wfx" required>
    <label>DB Username</label>
    <input type="text" name="db_user" value="<?= htmlspecialchars($_SESSION['install']['db_user']??'') ?>" placeholder="e.g. epiz_12345678" required>
    <label>DB Password</label>
    <input type="password" name="db_pass" placeholder="Your DB password">
    <button type="submit" class="btn">Next → Test Connection</button>
  </form>

  <?php elseif($step === 3): ?>
  <form method="POST" action="install.php?step=3">
    <div class="sec">Site Settings</div>
    <label>Site Name</label>
    <input type="text" name="site_name" value="W-FX" required>
    <hr class="hr">
    <div class="sec">Admin Account</div>
    <label>Admin Name</label>
    <input type="text" name="admin_name" value="Admin">
    <label>Admin Email</label>
    <input type="email" name="admin_email" value="admin@<?= $_SERVER['HTTP_HOST'] ?>" required>
    <label>Admin Password</label>
    <input type="password" name="admin_pass" placeholder="Min 6 characters" required minlength="6">
    <button type="submit" class="btn">✓ Complete Installation</button>
  </form>
  <?php endif; ?>
</div>
</body>
</html>
