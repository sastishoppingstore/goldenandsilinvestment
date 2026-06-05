<?php
$pageTitle = 'Admin Panel - W-FX';
require_once __DIR__ . '/../config.php';
require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/../auth.php';
require_once __DIR__ . '/../functions.php';

Auth::requireLogin();
Auth::requireAdmin();

$tab = $_GET['tab'] ?? 'dashboard';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $act = $_POST['act'] ?? '';

    if ($act === 'user_status') {
        DB::update('users', ['status'=>$_POST['status']], 'id=?', [$_POST['user_id']]);
        flash('User status updated');

    } elseif ($act === 'approve_tx') {
        DB::update('transactions', ['status'=>'approved','processed_at'=>date('Y-m-d H:i:s'),'processed_by'=>$currentUser['id']], 'id=?', [$_POST['tx_id']]);
        $tx = DB::fetch("SELECT * FROM transactions WHERE id=?", [$_POST['tx_id']]);
        if ($tx && $tx['type']==='deposit') {
            DB::query("UPDATE wallets SET balance=balance+? WHERE user_id=? AND currency='USD'", [$tx['amount'],$tx['user_id']]);
            // Referral deposit bonus
            $ref = DB::fetch("SELECT * FROM referrals WHERE referred_id=? AND deposit_bonus_paid=0", [$tx['user_id']]);
            if ($ref) {
                $bonusPct = (float)getSetting('referral_deposit_bonus_percent','5');
                $bonus = round($tx['amount'] * $bonusPct / 100, 2);
                if ($bonus > 0) {
                    DB::query("UPDATE wallets SET balance=balance+? WHERE user_id=? AND currency='USD'", [$bonus,$ref['referrer_id']]);
                    DB::insert('transactions',['user_id'=>$ref['referrer_id'],'type'=>'bonus','amount'=>$bonus,'currency'=>'USD','status'=>'completed','notes'=>'Referral deposit bonus','created_at'=>date('Y-m-d H:i:s')]);
                    DB::update('referrals',['deposit_bonus_paid'=>1],'id=?',[$ref['id']]);
                }
            }
        }
        flash('Transaction approved');

    } elseif ($act === 'reject_tx') {
        $tx = DB::fetch("SELECT * FROM transactions WHERE id=?", [$_POST['tx_id']]);
        if ($tx && $tx['type']==='withdrawal') {
            DB::query("UPDATE wallets SET balance=balance+?, locked_balance=locked_balance-? WHERE user_id=? AND currency='USD'", [$tx['amount'],$tx['amount'],$tx['user_id']]);
        }
        DB::update('transactions', ['status'=>'rejected','processed_at'=>date('Y-m-d H:i:s'),'processed_by'=>$currentUser['id']], 'id=?', [$_POST['tx_id']]);
        flash('Transaction rejected');

    } elseif ($act === 'save_settings') {
        foreach ($_POST['settings'] as $key=>$val) {
            DB::query("UPDATE system_settings SET value=? WHERE `key`=?", [$val,$key]);
        }
        flash('Settings saved');

    } elseif ($act === 'save_method') {
        $qrFile = null;
        if (!empty($_FILES['qr_image']['name'])) {
            $uploadDir = BASE_PATH . '/uploads/qr/';
            if (!is_dir($uploadDir)) mkdir($uploadDir, 0755, true);
            $ext = strtolower(pathinfo($_FILES['qr_image']['name'], PATHINFO_EXTENSION));
            $qrFile = uniqid('qr_') . '.' . $ext;
            move_uploaded_file($_FILES['qr_image']['tmp_name'], $uploadDir . $qrFile);
        }
        $mid = (int)($_POST['method_id'] ?? 0);
        $data = [
            'name'           => $_POST['name'],
            'type'           => $_POST['type'],
            'account_number' => $_POST['account_number'],
            'account_title'  => $_POST['account_title'],
            'instructions'   => $_POST['instructions'],
            'is_active'      => isset($_POST['is_active']) ? 1 : 0,
        ];
        if ($qrFile) $data['qr_image'] = $qrFile;
        if ($mid) {
            DB::update('payment_methods', $data, 'id=?', [$mid]);
        } else {
            DB::insert('payment_methods', $data + ['created_at'=>date('Y-m-d H:i:s')]);
        }
        flash('Payment method saved');

    } elseif ($act === 'block_ip') {
        $ip = trim($_POST['ip'] ?? '');
        $adminIp = $_SERVER['REMOTE_ADDR'] ?? '';
        if ($ip === $adminIp) {
            flash('Cannot block your own IP!', 'error');
        } elseif ($ip) {
            DB::query("INSERT INTO blocked_ips (ip,reason,is_active,blocked_by,created_at) VALUES (?,?,1,?,NOW()) ON DUPLICATE KEY UPDATE is_active=1,reason=?",
                [$ip, $_POST['reason']??'', $currentUser['id'], $_POST['reason']??'']);
            flash("IP $ip blocked");
        }
    } elseif ($act === 'unblock_ip') {
        DB::update('blocked_ips', ['is_active'=>0], 'id=?', [$_POST['ip_id']]);
        flash('IP unblocked');

    } elseif ($act === 'change_password') {
        if (!empty($_POST['new_password']) && strlen($_POST['new_password']) >= 6) {
            DB::update('users', ['password'=>password_hash($_POST['new_password'], PASSWORD_BCRYPT)], 'id=?', [$currentUser['id']]);
            flash('Admin password changed');
        } else {
            flash('Password min 6 chars','error');
        }

    } elseif ($act === 'delete_method') {
        DB::query("DELETE FROM payment_methods WHERE id=?", [$_POST['method_id']]);
        flash('Payment method deleted');
    }

    header("Location: index.php?tab=$tab");
    exit;
}

// Data
$stats = [];
if ($tab==='dashboard') {
    $stats['users']     = DB::fetch("SELECT COUNT(*) c FROM users WHERE role='user'")['c'];
    $stats['deposits']  = DB::fetch("SELECT COALESCE(SUM(amount),0) s FROM transactions WHERE type='deposit' AND status='approved'")['s'];
    $stats['pending']   = DB::fetch("SELECT COUNT(*) c FROM transactions WHERE status='pending'")['c'];
    $stats['active_inv']= DB::fetch("SELECT COUNT(*) c FROM investments WHERE status='active'")['c'];
    $recentTx    = DB::fetchAll("SELECT t.*,u.name FROM transactions t JOIN users u ON t.user_id=u.id ORDER BY t.created_at DESC LIMIT 8");
    $recentUsers = DB::fetchAll("SELECT * FROM users ORDER BY created_at DESC LIMIT 5");
}
$users    = $tab==='users'        ? DB::fetchAll("SELECT * FROM users ORDER BY created_at DESC") : [];
$orders   = $tab==='orders'       ? DB::fetchAll("SELECT o.*,u.name FROM orders o JOIN users u ON o.user_id=u.id ORDER BY o.created_at DESC LIMIT 100") : [];
$txs      = $tab==='transactions' ? DB::fetchAll("SELECT t.*,u.name,u.email FROM transactions t JOIN users u ON t.user_id=u.id ORDER BY t.created_at DESC LIMIT 100") : [];
$settings = $tab==='settings'     ? DB::fetchAll("SELECT * FROM system_settings ORDER BY `group`,`key`") : [];
$pmethods   = $tab==='payments' ? DB::fetchAll("SELECT * FROM payment_methods ORDER BY id") : [];
$editMethod = ($tab==='payments' && isset($_GET['edit'])) ? DB::fetch("SELECT * FROM payment_methods WHERE id=?",[$_GET['edit']]) : null;
$blockedIps  = [];
$allUserIps  = [];
if ($tab==='ips') {
    try { $blockedIps = DB::fetchAll("SELECT b.*,u.name as blocked_by_name FROM blocked_ips b LEFT JOIN users u ON b.blocked_by=u.id ORDER BY b.created_at DESC"); } catch(Exception $e){}
    try { $allUserIps = DB::fetchAll("SELECT id,name,email,last_login_ip,last_login_at FROM users WHERE last_login_ip IS NOT NULL ORDER BY last_login_at DESC"); } catch(Exception $e){}
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title><?= $pageTitle ?></title>
<link rel="stylesheet" href="<?= SITE_URL ?>/assets/style.css">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
</head>
<body>
<nav class="navbar">
  <a href="<?= SITE_URL ?>/index.php" class="navbar-brand"><?= SITE_NAME ?> <span style="font-size:.7rem;color:rgba(212,175,55,.4)">ADMIN</span></a>
  <div class="nav-user">
    <div class="avatar"><?= strtoupper(substr($currentUser['name'],0,1)) ?></div>
    <a href="<?= SITE_URL ?>/logout.php" class="btn btn-outline btn-sm"><i class="fa fa-sign-out-alt"></i></a>
  </div>
</nav>

<?php $f=getFlash(); if($f): ?>
<div style="position:fixed;top:70px;right:16px;z-index:999">
  <div class="alert alert-<?= $f['type']==='success'?'success':'error' ?>"><?= htmlspecialchars($f['msg']) ?></div>
</div>
<script>setTimeout(()=>document.querySelector('.alert')?.remove(),3000)</script>
<?php endif; ?>

<div class="admin-layout">
<aside class="admin-sidebar">
  <div class="sidebar-title">Main</div>
  <?php foreach(['dashboard'=>['fa-tachometer-alt','Dashboard'],'users'=>['fa-users','Users'],'orders'=>['fa-exchange-alt','Orders'],'transactions'=>['fa-money-bill-wave','Transactions'],'payments'=>['fa-qrcode','Payment Methods'],'ips'=>['fa-ban','IP Manager'],'settings'=>['fa-cog','Settings']] as $k=>[$ic,$lb]): ?>
  <a href="?tab=<?= $k ?>" class="<?= $tab===$k?'active':'' ?>"><i class="fa <?= $ic ?>"></i> <?= $lb ?></a>
  <?php endforeach; ?>
  <hr class="divider">
  <a href="<?= SITE_URL ?>/index.php"><i class="fa fa-globe"></i> View Site</a>
</aside>

<main class="admin-content">

<?php if($tab==='dashboard'): ?>
<h2 style="font-size:1.3rem;font-weight:800;margin-bottom:20px">Dashboard</h2>
<div class="grid-4" style="margin-bottom:24px">
  <div class="stat-card"><div class="stat-icon">👥</div><div class="stat-label">Users</div><div class="stat-value"><?= $stats['users'] ?></div></div>
  <div class="stat-card"><div class="stat-icon">💰</div><div class="stat-label">Total Deposits</div><div class="stat-value" style="font-size:1.2rem"><?= formatMoney($stats['deposits']) ?></div></div>
  <div class="stat-card"><div class="stat-icon">⏳</div><div class="stat-label">Pending</div><div class="stat-value"><?= $stats['pending'] ?></div></div>
  <div class="stat-card"><div class="stat-icon">📈</div><div class="stat-label">Active Investments</div><div class="stat-value"><?= $stats['active_inv'] ?></div></div>
</div>
<div class="grid-2">
  <div class="card">
    <strong style="display:block;margin-bottom:12px">Recent Transactions</strong>
    <div class="table-wrap"><table>
      <thead><tr><th>User</th><th>Type</th><th>Amount</th><th>Status</th></tr></thead>
      <tbody>
      <?php foreach($recentTx as $t): ?>
      <tr><td style="font-size:.8rem"><?= htmlspecialchars($t['name']) ?></td><td style="text-transform:capitalize;font-size:.85rem"><?= $t['type'] ?></td><td style="font-weight:700"><?= formatMoney($t['amount']) ?></td><td><?= statusBadge($t['status']) ?></td></tr>
      <?php endforeach; ?>
      </tbody>
    </table></div>
  </div>
  <div class="card">
    <strong style="display:block;margin-bottom:12px">New Users</strong>
    <div class="table-wrap"><table>
      <thead><tr><th>Name</th><th>Status</th><th>Joined</th></tr></thead>
      <tbody>
      <?php foreach($recentUsers as $u): ?>
      <tr><td style="font-weight:600"><?= htmlspecialchars($u['name']) ?></td><td><?= statusBadge($u['status']) ?></td><td style="font-size:.75rem;color:#9ca3af"><?= date('M d',strtotime($u['created_at'])) ?></td></tr>
      <?php endforeach; ?>
      </tbody>
    </table></div>
  </div>
</div>

<?php elseif($tab==='users'): ?>
<h2 style="font-size:1.3rem;font-weight:800;margin-bottom:20px">Users</h2>
<div class="table-wrap"><table>
  <thead><tr><th>#</th><th>Name</th><th>Email</th><th>KYC</th><th>Tier</th><th>Referral Code</th><th>Status</th><th>Action</th></tr></thead>
  <tbody>
  <?php foreach($users as $u): ?>
  <tr>
    <td style="color:#9ca3af;font-size:.8rem"><?= $u['id'] ?></td>
    <td style="font-weight:600"><?= htmlspecialchars($u['name']) ?></td>
    <td style="font-size:.8rem;color:#9ca3af"><?= htmlspecialchars($u['email']) ?></td>
    <td><?= statusBadge($u['kyc_status']) ?></td>
    <td><span class="badge badge-gold"><?= $u['membership_tier'] ?></span></td>
    <td><code style="font-size:.8rem;color:#D4AF37"><?= $u['referral_code']??'-' ?></code></td>
    <td><?= statusBadge($u['status']) ?></td>
    <td>
      <form method="POST" style="display:inline">
        <input type="hidden" name="act" value="user_status">
        <input type="hidden" name="user_id" value="<?= $u['id'] ?>">
        <select name="status" onchange="this.form.submit()" class="form-control" style="padding:4px 8px;font-size:.75rem;width:auto;display:inline">
          <?php foreach(['active','suspended','banned'] as $s): ?>
            <option value="<?= $s ?>" <?= $u['status']===$s?'selected':'' ?>><?= ucfirst($s) ?></option>
          <?php endforeach; ?>
        </select>
      </form>
    </td>
  </tr>
  <?php endforeach; ?>
  </tbody>
</table></div>

<?php elseif($tab==='orders'): ?>
<h2 style="font-size:1.3rem;font-weight:800;margin-bottom:20px">Orders</h2>
<div class="table-wrap"><table>
  <thead><tr><th>#</th><th>User</th><th>Symbol</th><th>Type</th><th>Amount</th><th>P&L</th><th>Status</th><th>Date</th></tr></thead>
  <tbody>
  <?php foreach($orders as $o): $pl=(float)$o['profit_loss']; ?>
  <tr>
    <td style="color:#9ca3af;font-size:.8rem"><?= $o['id'] ?></td>
    <td style="font-size:.85rem"><?= htmlspecialchars($o['name']) ?></td>
    <td style="font-weight:700;color:#D4AF37"><?= $o['symbol'] ?></td>
    <td><span style="color:<?= $o['type']==='buy'?'#22c55e':'#ef4444' ?>;font-weight:700"><?= strtoupper($o['type']) ?></span></td>
    <td><?= formatMoney($o['amount']) ?></td>
    <td style="color:<?= $pl>=0?'#22c55e':'#ef4444' ?>;font-weight:700"><?= $pl>=0?'+':'' ?><?= formatMoney($pl) ?></td>
    <td><?= statusBadge($o['status']) ?></td>
    <td style="font-size:.75rem;color:#9ca3af"><?= date('M d, Y',strtotime($o['created_at'])) ?></td>
  </tr>
  <?php endforeach; ?>
  </tbody>
</table></div>

<?php elseif($tab==='transactions'): ?>
<h2 style="font-size:1.3rem;font-weight:800;margin-bottom:20px">Transactions</h2>
<div class="table-wrap"><table>
  <thead><tr><th>#</th><th>User</th><th>Type</th><th>Amount</th><th>Method</th><th>Receipt</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead>
  <tbody>
  <?php foreach($txs as $t): ?>
  <tr>
    <td style="color:#9ca3af;font-size:.8rem"><?= $t['id'] ?></td>
    <td style="font-size:.85rem"><?= htmlspecialchars($t['name']) ?></td>
    <td style="text-transform:capitalize;font-weight:600"><?= $t['type'] ?></td>
    <td style="font-weight:700"><?= formatMoney($t['amount']) ?></td>
    <td style="font-size:.8rem;color:#9ca3af"><?= htmlspecialchars($t['method']??'-') ?></td>
    <td>
      <?php if($t['receipt_image']): ?>
        <a href="<?= SITE_URL ?>/uploads/receipts/<?= htmlspecialchars($t['receipt_image']) ?>" target="_blank" class="btn btn-sm btn-outline"><i class="fa fa-image"></i> View</a>
      <?php else: ?><span style="color:#9ca3af;font-size:.75rem">No receipt</span><?php endif; ?>
    </td>
    <td><?= statusBadge($t['status']) ?></td>
    <td style="font-size:.75rem;color:#9ca3af"><?= date('M d, Y H:i',strtotime($t['created_at'])) ?></td>
    <td>
      <?php if($t['status']==='pending'): ?>
      <form method="POST" style="display:inline;white-space:nowrap">
        <input type="hidden" name="tx_id" value="<?= $t['id'] ?>">
        <button name="act" value="approve_tx" class="btn btn-success btn-sm" onclick="return confirm('Approve?')">✓ Approve</button>
        <button name="act" value="reject_tx" class="btn btn-danger btn-sm" onclick="return confirm('Reject?')">✗ Reject</button>
      </form>
      <?php else: echo '-'; endif; ?>
    </td>
  </tr>
  <?php endforeach; ?>
  </tbody>
</table></div>

<?php elseif($tab==='payments'): ?>
<div class="flex justify-between items-center" style="margin-bottom:20px">
  <h2 style="font-size:1.3rem;font-weight:800">Payment Methods</h2>
  <a href="?tab=payments&add=1" class="btn btn-gold btn-sm"><i class="fa fa-plus"></i> Add Method</a>
</div>

<?php if(isset($_GET['add']) || $editMethod): ?>
<!-- ADD/EDIT FORM -->
<div class="card" style="margin-bottom:20px">
  <h3 style="margin-bottom:16px;color:#D4AF37"><?= $editMethod?'Edit':'Add' ?> Payment Method</h3>
  <form method="POST" enctype="multipart/form-data">
    <input type="hidden" name="act" value="save_method">
    <input type="hidden" name="method_id" value="<?= $editMethod['id']??0 ?>">
    <div class="grid-2">
      <div class="form-group">
        <label class="form-label">Method Name</label>
        <input type="text" name="name" class="form-control" value="<?= htmlspecialchars($editMethod['name']??'') ?>" placeholder="e.g. JazzCash" required>
      </div>
      <div class="form-group">
        <label class="form-label">Type</label>
        <select name="type" class="form-control">
          <?php foreach(['crypto','jazzcash','easypaisa','bank'] as $t): ?>
            <option value="<?= $t ?>" <?= ($editMethod['type']??'')===$t?'selected':'' ?>><?= ucfirst($t) ?></option>
          <?php endforeach; ?>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Account Number / Wallet Address</label>
        <input type="text" name="account_number" class="form-control" value="<?= htmlspecialchars($editMethod['account_number']??'') ?>" placeholder="03001234567 or TRX address">
      </div>
      <div class="form-group">
        <label class="form-label">Account Title / Name</label>
        <input type="text" name="account_title" class="form-control" value="<?= htmlspecialchars($editMethod['account_title']??'') ?>" placeholder="Account holder name">
      </div>
    </div>
    <div class="form-group">
      <label class="form-label">Instructions for User</label>
      <input type="text" name="instructions" class="form-control" value="<?= htmlspecialchars($editMethod['instructions']??'') ?>" placeholder="e.g. Send to this number and upload screenshot">
    </div>
    <div class="form-group">
      <label class="form-label">QR Code Image <?= $editMethod&&$editMethod['qr_image']?'(leave blank to keep current)':'' ?></label>
      <input type="file" name="qr_image" class="form-control" accept="image/*" style="padding:8px">
      <?php if($editMethod&&$editMethod['qr_image']): ?>
        <img src="<?= SITE_URL ?>/uploads/qr/<?= htmlspecialchars($editMethod['qr_image']) ?>" style="max-width:100px;margin-top:8px;border-radius:8px">
      <?php endif; ?>
    </div>
    <div class="form-group">
      <label style="display:flex;align-items:center;gap:8px;cursor:pointer">
        <input type="checkbox" name="is_active" value="1" <?= ($editMethod['is_active']??1)?'checked':'' ?>>
        <span class="form-label" style="margin:0">Active (visible to users)</span>
      </label>
    </div>
    <div style="display:flex;gap:8px">
      <button type="submit" class="btn btn-gold"><i class="fa fa-save"></i> Save</button>
      <a href="?tab=payments" class="btn btn-outline">Cancel</a>
    </div>
  </form>
</div>
<?php endif; ?>

<!-- METHODS LIST -->
<div class="table-wrap"><table>
  <thead><tr><th>#</th><th>Name</th><th>Type</th><th>Account</th><th>QR</th><th>Status</th><th>Actions</th></tr></thead>
  <tbody>
  <?php foreach($pmethods as $m): ?>
  <tr>
    <td style="color:#9ca3af;font-size:.8rem"><?= $m['id'] ?></td>
    <td style="font-weight:700"><?= htmlspecialchars($m['name']) ?></td>
    <td><span class="badge badge-info"><?= $m['type'] ?></span></td>
    <td style="font-size:.85rem">
      <strong><?= htmlspecialchars($m['account_title']??'') ?></strong><br>
      <code style="font-size:.8rem"><?= htmlspecialchars($m['account_number']??'') ?></code>
    </td>
    <td>
      <?php if($m['qr_image']): ?>
        <img src="<?= SITE_URL ?>/uploads/qr/<?= htmlspecialchars($m['qr_image']) ?>" style="width:50px;height:50px;object-fit:cover;border-radius:6px">
      <?php else: ?><span style="color:#9ca3af;font-size:.75rem">No QR</span><?php endif; ?>
    </td>
    <td><?= $m['is_active'] ? '<span class="badge badge-success">Active</span>' : '<span class="badge badge-danger">Inactive</span>' ?></td>
    <td style="white-space:nowrap">
      <a href="?tab=payments&edit=<?= $m['id'] ?>" class="btn btn-sm btn-outline"><i class="fa fa-edit"></i></a>
      <form method="POST" style="display:inline" onsubmit="return confirm('Delete?')">
        <input type="hidden" name="act" value="delete_method">
        <input type="hidden" name="method_id" value="<?= $m['id'] ?>">
        <button type="submit" class="btn btn-sm btn-danger"><i class="fa fa-trash"></i></button>
      </form>
    </td>
  </tr>
  <?php endforeach; ?>
  <?php if(!$pmethods): ?><tr><td colspan="7" style="text-align:center;color:#9ca3af;padding:24px">No payment methods. <a href="?tab=payments&add=1" style="color:#D4AF37">Add one →</a></td></tr><?php endif; ?>
  </tbody>
</table></div>

<?php elseif($tab==='ips'): ?>
<h2 style="font-size:1.3rem;font-weight:800;margin-bottom:20px">IP Manager</h2>
<div class="grid-2" style="margin-bottom:24px">
  <!-- Block new IP -->
  <div class="card">
    <strong style="display:block;margin-bottom:12px">Block an IP</strong>
    <form method="POST">
      <input type="hidden" name="act" value="block_ip">
      <div class="form-group"><label class="form-label">IP Address</label>
        <input type="text" name="ip" class="form-control" placeholder="e.g. 192.168.1.1" required></div>
      <div class="form-group"><label class="form-label">Reason (optional)</label>
        <input type="text" name="reason" class="form-control" placeholder="Spam, fraud..."></div>
      <button type="submit" class="btn btn-danger"><i class="fa fa-ban"></i> Block IP</button>
    </form>
  </div>
  <!-- User IPs -->
  <div class="card">
    <strong style="display:block;margin-bottom:12px">User Last IPs</strong>
    <div class="table-wrap"><table>
      <thead><tr><th>User</th><th>IP</th><th>Last Login</th><th></th></tr></thead>
      <tbody>
      <?php foreach($allUserIps as $u): ?>
      <tr>
        <td style="font-size:.85rem"><?= htmlspecialchars($u['name']) ?></td>
        <td><code style="font-size:.8rem"><?= htmlspecialchars($u['last_login_ip']) ?></code></td>
        <td style="font-size:.75rem;color:#9ca3af"><?= $u['last_login_at'] ? date('M d H:i',strtotime($u['last_login_at'])) : '-' ?></td>
        <td>
          <form method="POST" style="display:inline" onsubmit="return confirm('Block this IP?')">
            <input type="hidden" name="act" value="block_ip">
            <input type="hidden" name="ip" value="<?= htmlspecialchars($u['last_login_ip']) ?>">
            <input type="hidden" name="reason" value="Blocked from user list">
            <button type="submit" class="btn btn-sm btn-danger"><i class="fa fa-ban"></i></button>
          </form>
        </td>
      </tr>
      <?php endforeach; ?>
      </tbody>
    </table></div>
  </div>
</div>
<!-- Blocked IPs list -->
<div class="card">
  <strong style="display:block;margin-bottom:12px">Blocked IPs</strong>
  <div class="table-wrap"><table>
    <thead><tr><th>IP</th><th>Reason</th><th>Blocked By</th><th>Date</th><th>Status</th><th>Action</th></tr></thead>
    <tbody>
    <?php foreach($blockedIps as $b): ?>
    <tr>
      <td><code style="color:#ef4444"><?= htmlspecialchars($b['ip']) ?></code></td>
      <td style="font-size:.85rem"><?= htmlspecialchars($b['reason']??'-') ?></td>
      <td style="font-size:.8rem;color:#9ca3af"><?= htmlspecialchars($b['blocked_by_name']??'System') ?></td>
      <td style="font-size:.75rem;color:#9ca3af"><?= date('M d, Y',strtotime($b['created_at'])) ?></td>
      <td><?= $b['is_active'] ? '<span class="badge badge-danger">Blocked</span>' : '<span class="badge badge-success">Unblocked</span>' ?></td>
      <td>
        <?php if($b['is_active']): ?>
        <form method="POST" style="display:inline">
          <input type="hidden" name="act" value="unblock_ip">
          <input type="hidden" name="ip_id" value="<?= $b['id'] ?>">
          <button type="submit" class="btn btn-sm btn-success">Unblock</button>
        </form>
        <?php endif; ?>
      </td>
    </tr>
    <?php endforeach; ?>
    <?php if(!$blockedIps): ?><tr><td colspan="6" style="text-align:center;color:#9ca3af;padding:20px">No blocked IPs.</td></tr><?php endif; ?>
    </tbody>
  </table></div>
</div>

<?php elseif($tab==='settings'): ?>
<h2 style="font-size:1.3rem;font-weight:800;margin-bottom:20px">Settings</h2>
<div class="grid-2">
  <!-- System Settings -->
  <div>
    <div class="card" style="margin-bottom:16px">
      <strong style="display:block;margin-bottom:16px"><i class="fa fa-cog"></i> Site Settings</strong>
      <form method="POST">
        <input type="hidden" name="act" value="save_settings">
        <?php foreach($settings as $s): ?>
        <div class="form-group">
          <label class="form-label"><?= ucwords(str_replace('_',' ',$s['key'])) ?> <span style="color:#9ca3af;font-size:.72rem">(<?= $s['group'] ?>)</span></label>
          <?php if($s['type']==='boolean'): ?>
            <select name="settings[<?= $s['key'] ?>]" class="form-control">
              <option value="1" <?= $s['value']==='1'?'selected':'' ?>>Enabled</option>
              <option value="0" <?= $s['value']==='0'?'selected':'' ?>>Disabled</option>
            </select>
          <?php else: ?>
            <input type="text" name="settings[<?= $s['key'] ?>]" class="form-control" value="<?= htmlspecialchars($s['value']) ?>">
          <?php endif; ?>
        </div>
        <?php endforeach; ?>
        <button type="submit" class="btn btn-gold"><i class="fa fa-save"></i> Save Settings</button>
      </form>
    </div>
  </div>
  <!-- Admin Password Change -->
  <div>
    <div class="card">
      <strong style="display:block;margin-bottom:16px"><i class="fa fa-lock"></i> Change Admin Password</strong>
      <form method="POST">
        <input type="hidden" name="act" value="change_password">
        <div class="form-group">
          <label class="form-label">New Password</label>
          <input type="password" name="new_password" class="form-control" placeholder="Min 6 characters" required minlength="6">
        </div>
        <div class="form-group">
          <label class="form-label">Confirm Password</label>
          <input type="password" id="confirmPw" class="form-control" placeholder="Repeat password" required>
        </div>
        <button type="submit" class="btn btn-gold" onclick="if(this.form.new_password.value!==document.getElementById('confirmPw').value){alert('Passwords do not match');return false}"><i class="fa fa-key"></i> Change Password</button>
      </form>
    </div>
  </div>
</div>
<?php endif; ?>

</main>
</div>
</body>
</html>
