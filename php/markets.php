<?php
$pageTitle = 'Markets - W-FX';
require_once __DIR__ . '/includes/header.php';
$markets = getMarkets(50);
$categories = ['all','forex','crypto','stocks','commodities'];
$cat = $_GET['cat'] ?? 'all';
?>
<h1 class="page-title"><i class="fa fa-chart-bar" style="color:#D4AF37"></i> Live Markets</h1>

<div style="display:flex;gap:8px;margin-bottom:16px;flex-wrap:wrap">
  <?php foreach($categories as $c): ?>
    <a href="?cat=<?= $c ?>" class="btn btn-sm <?= $cat===$c?'btn-gold':'btn-outline' ?>" style="text-transform:capitalize"><?= $c ?></a>
  <?php endforeach; ?>
</div>

<div class="table-wrap">
  <table>
    <thead><tr>
      <th>Symbol</th><th>Name</th><th>Bid</th><th>Ask</th><th>24h Change</th><th>Category</th><th>Action</th>
    </tr></thead>
    <tbody>
    <?php foreach($markets as $m):
      if($cat !== 'all' && $m['category'] !== $cat) continue;
      $chg = (float)$m['change_24h'];
    ?>
    <tr>
      <td><strong style="color:#D4AF37"><?= htmlspecialchars($m['symbol']) ?></strong></td>
      <td><?= htmlspecialchars($m['name']) ?></td>
      <td><?= number_format((float)$m['bid'],5) ?></td>
      <td><?= number_format((float)$m['ask'],5) ?></td>
      <td style="color:<?= $chg>=0?'#22c55e':'#ef4444' ?>;font-weight:700"><?= $chg>=0?'+':'' ?><?= $chg ?>%</td>
      <td><?= statusBadge($m['category']) ?></td>
      <td><a href="<?= $B ?>/trade.php?symbol=<?= urlencode($m['symbol']) ?>" class="btn btn-gold btn-sm">Trade</a></td>
    </tr>
    <?php endforeach; ?>
    </tbody>
  </table>
</div>
<?php require_once __DIR__ . '/includes/footer.php'; ?>
