<?php
$pageTitle = 'Orders - W-FX';
require_once __DIR__ . '/includes/header.php';
Auth::requireLogin();
$orders = getOrders($currentUser['id'], 100);
$filter = $_GET['status'] ?? 'all';
?>
<h1 class="page-title"><i class="fa fa-list" style="color:#D4AF37"></i> My Orders</h1>

<div class="tabs">
  <?php foreach(['all','open','closed','cancelled'] as $s): ?>
    <a href="?status=<?= $s ?>" class="tab <?= $filter===$s?'active':'' ?>" style="text-transform:capitalize"><?= $s ?></a>
  <?php endforeach; ?>
</div>

<div class="table-wrap">
  <table>
    <thead><tr><th>#</th><th>Symbol</th><th>Type</th><th>Amount</th><th>Price</th><th>P&L</th><th>Status</th><th>Date</th></tr></thead>
    <tbody>
    <?php
    $filtered = $filter === 'all' ? $orders : array_filter($orders, fn($o) => $o['status'] === $filter);
    foreach($filtered as $o): $pl = (float)$o['profit_loss'];
    ?>
    <tr>
      <td style="color:#9ca3af;font-size:.8rem">#<?= $o['id'] ?></td>
      <td style="font-weight:700;color:#D4AF37"><?= $o['symbol'] ?></td>
      <td><span style="color:<?= $o['type']==='buy'?'#22c55e':'#ef4444' ?>;font-weight:700;text-transform:uppercase"><?= $o['type'] ?></span></td>
      <td><?= formatMoney($o['amount']) ?></td>
      <td><?= $o['price'] ? number_format((float)$o['price'],5) : '-' ?></td>
      <td style="font-weight:700;color:<?= $pl>=0?'#22c55e':'#ef4444' ?>"><?= $pl>=0?'+':'' ?><?= formatMoney($pl) ?></td>
      <td><?= statusBadge($o['status']) ?></td>
      <td style="font-size:.75rem;color:#9ca3af"><?= date('M d, Y', strtotime($o['created_at'])) ?></td>
    </tr>
    <?php endforeach; ?>
    <?php if(!$filtered): ?><tr><td colspan="8" style="text-align:center;color:#9ca3af;padding:24px">No orders found.</td></tr><?php endif; ?>
    </tbody>
  </table>
</div>
<?php require_once __DIR__ . '/includes/footer.php'; ?>
