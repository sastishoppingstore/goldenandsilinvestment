<?php
$pageTitle = 'Dashboard - W-FX';
require_once __DIR__ . '/includes/header.php';
Auth::requireLogin();

$wallets   = getUserWallets($currentUser['id']);
$totalBal  = array_sum(array_column($wallets, 'balance'));
$txs       = getTransactions($currentUser['id'], 5);
$orders    = getOrders($currentUser['id'], 5);
$myInvests = getMyInvestments($currentUser['id']);
$totalEarned = array_sum(array_column($myInvests, 'total_earned'));
$activeInvests = count(array_filter($myInvests, fn($i) => $i['status'] === 'active'));
?>
<h1 class="page-title"><i class="fa fa-th-large" style="color:#D4AF37"></i> Dashboard</h1>

<!-- STAT CARDS -->
<div class="grid-4" style="margin-bottom:20px">
  <div class="stat-card">
    <div class="stat-icon">💰</div>
    <div class="stat-label">Total Balance</div>
    <div class="stat-value"><?= formatMoney($totalBal) ?></div>
  </div>
  <div class="stat-card">
    <div class="stat-icon">📈</div>
    <div class="stat-label">Total Earned</div>
    <div class="stat-value"><?= formatMoney($totalEarned) ?></div>
  </div>
  <div class="stat-card">
    <div class="stat-icon">🔄</div>
    <div class="stat-label">Active Investments</div>
    <div class="stat-value"><?= $activeInvests ?></div>
  </div>
  <div class="stat-card">
    <div class="stat-icon">👑</div>
    <div class="stat-label">Membership</div>
    <div class="stat-value" style="font-size:1.1rem;text-transform:capitalize;color:<?= tierColor($currentUser['membership_tier']) ?>"><?= $currentUser['membership_tier'] ?></div>
  </div>
</div>

<div class="grid-2">
  <!-- RECENT TRANSACTIONS -->
  <div class="card">
    <div class="flex justify-between items-center mb-2">
      <strong>Recent Transactions</strong>
      <a href="<?= $B ?>/wallet.php" style="font-size:.8rem;color:#D4AF37">View All</a>
    </div>
    <?php if($txs): ?>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Type</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead>
        <tbody>
        <?php foreach($txs as $tx): ?>
        <tr>
          <td style="text-transform:capitalize"><?= $tx['type'] ?></td>
          <td style="font-weight:700"><?= formatMoney($tx['amount']) ?></td>
          <td><?= statusBadge($tx['status']) ?></td>
          <td style="font-size:.75rem;color:#9ca3af"><?= date('M d', strtotime($tx['created_at'])) ?></td>
        </tr>
        <?php endforeach; ?>
        </tbody>
      </table>
    </div>
    <?php else: ?><p style="color:#9ca3af;font-size:.85rem">No transactions yet.</p><?php endif; ?>
  </div>

  <!-- ACTIVE INVESTMENTS -->
  <div class="card">
    <div class="flex justify-between items-center mb-2">
      <strong>My Investments</strong>
      <a href="<?= $B ?>/index.php#packages" style="font-size:.8rem;color:#D4AF37">Invest More</a>
    </div>
    <?php if($myInvests): ?>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Package</th><th>Amount</th><th>Earned</th><th>Status</th></tr></thead>
        <tbody>
        <?php foreach(array_slice($myInvests,0,5) as $inv): ?>
        <tr>
          <td style="font-size:.8rem"><?= htmlspecialchars($inv['package_name']) ?></td>
          <td style="font-weight:700"><?= formatMoney($inv['amount']) ?></td>
          <td style="color:#22c55e"><?= formatMoney($inv['total_earned']) ?></td>
          <td><?= statusBadge($inv['status']) ?></td>
        </tr>
        <?php endforeach; ?>
        </tbody>
      </table>
    </div>
    <?php else: ?><p style="color:#9ca3af;font-size:.85rem">No investments yet. <a href="<?= $B ?>/index.php" style="color:#D4AF37">Start investing →</a></p><?php endif; ?>
  </div>
</div>

<!-- RECENT ORDERS -->
<?php if($orders): ?>
<div class="card mt-2">
  <div class="flex justify-between items-center mb-2">
    <strong>Recent Orders</strong>
    <a href="<?= $B ?>/orders.php" style="font-size:.8rem;color:#D4AF37">View All</a>
  </div>
  <div class="table-wrap">
    <table>
      <thead><tr><th>Symbol</th><th>Type</th><th>Amount</th><th>P&L</th><th>Status</th></tr></thead>
      <tbody>
      <?php foreach(array_slice($orders,0,5) as $o): $pl=(float)$o['profit_loss']; ?>
      <tr>
        <td style="font-weight:700;color:#D4AF37"><?= $o['symbol'] ?></td>
        <td><span style="color:<?= $o['type']==='buy'?'#22c55e':'#ef4444' ?>;font-weight:700;text-transform:uppercase"><?= $o['type'] ?></span></td>
        <td><?= formatMoney($o['amount']) ?></td>
        <td style="color:<?= $pl>=0?'#22c55e':'#ef4444' ?>;font-weight:700"><?= $pl>=0?'+':'' ?><?= formatMoney($pl) ?></td>
        <td><?= statusBadge($o['status']) ?></td>
      </tr>
      <?php endforeach; ?>
      </tbody>
    </table>
  </div>
</div>
<?php endif; ?>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
