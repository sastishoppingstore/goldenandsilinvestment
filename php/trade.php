<?php
$pageTitle = 'Trade - W-FX';
require_once __DIR__ . '/includes/header.php';
Auth::requireLogin();

$symbol = $_GET['symbol'] ?? 'EUR/USD';
$market = DB::fetch("SELECT * FROM markets WHERE symbol = ?", [$symbol]);
if (!$market) $market = ['symbol'=>$symbol,'bid'=>0,'ask'=>0,'change_24h'=>0];
$markets = getMarkets(20);
$balance = getWalletBalance($currentUser['id']);
?>
<h1 class="page-title"><i class="fa fa-exchange-alt" style="color:#D4AF37"></i> Trade</h1>

<div class="grid-2">
  <!-- CHART + MARKET INFO -->
  <div>
    <div class="card-dark" style="margin-bottom:12px">
      <div class="flex justify-between items-center" style="margin-bottom:12px">
        <div>
          <div style="font-size:1.3rem;font-weight:900;color:#D4AF37"><?= htmlspecialchars($market['symbol']) ?></div>
          <div style="font-size:.8rem;color:rgba(212,175,55,.5)"><?= $market['name'] ?? '' ?></div>
        </div>
        <div style="text-align:right">
          <div style="font-size:1.5rem;font-weight:800;color:#D4AF37"><?= number_format((float)$market['bid'],5) ?></div>
          <div style="font-size:.85rem;color:<?= (float)$market['change_24h']>=0?'#22c55e':'#ef4444' ?>;font-weight:700">
            <?= (float)$market['change_24h']>=0?'+':'' ?><?= $market['change_24h'] ?>%
          </div>
        </div>
      </div>
      <!-- Simple price chart placeholder -->
      <div style="background:rgba(212,175,55,.05);border:1px solid rgba(212,175,55,.1);border-radius:10px;height:160px;display:flex;align-items:center;justify-content:center;color:rgba(212,175,55,.3);font-size:.85rem">
        <i class="fa fa-chart-line" style="font-size:2rem;margin-right:8px"></i> Live Chart
      </div>
      <div class="grid-2" style="margin-top:12px;gap:8px">
        <div style="background:rgba(212,175,55,.08);border-radius:8px;padding:8px;text-align:center">
          <div style="font-size:.7rem;color:rgba(212,175,55,.5)">BID</div>
          <div style="font-weight:700;color:#22c55e"><?= number_format((float)$market['bid'],5) ?></div>
        </div>
        <div style="background:rgba(212,175,55,.08);border-radius:8px;padding:8px;text-align:center">
          <div style="font-size:.7rem;color:rgba(212,175,55,.5)">ASK</div>
          <div style="font-weight:700;color:#ef4444"><?= number_format((float)$market['ask'],5) ?></div>
        </div>
      </div>
    </div>

    <!-- SYMBOL LIST -->
    <div class="card">
      <div style="font-size:.8rem;font-weight:700;color:#9ca3af;margin-bottom:8px">Switch Symbol</div>
      <div style="display:flex;flex-wrap:wrap;gap:6px">
        <?php foreach($markets as $m): ?>
          <a href="?symbol=<?= urlencode($m['symbol']) ?>" class="btn btn-sm <?= $m['symbol']===$symbol?'btn-gold':'btn-outline' ?>" style="font-size:.75rem"><?= $m['symbol'] ?></a>
        <?php endforeach; ?>
      </div>
    </div>
  </div>

  <!-- ORDER FORM -->
  <div class="card">
    <div style="font-size:.85rem;color:#9ca3af;margin-bottom:4px">Available Balance</div>
    <div style="font-size:1.4rem;font-weight:800;color:#D4AF37;margin-bottom:16px"><?= formatMoney($balance) ?></div>

    <form method="POST" action="/wfx/api/trade.php">
      <input type="hidden" name="symbol" value="<?= htmlspecialchars($symbol) ?>">

      <div class="tabs" style="margin-bottom:16px">
        <button type="button" class="tab active" id="buyTab" onclick="setType('buy')">BUY</button>
        <button type="button" class="tab" id="sellTab" onclick="setType('sell')">SELL</button>
      </div>
      <input type="hidden" name="type" id="orderType" value="buy">

      <div class="form-group">
        <label class="form-label">Amount (USD)</label>
        <input type="number" name="amount" class="form-control" placeholder="100.00" min="1" step="0.01" required>
      </div>
      <div class="form-group">
        <label class="form-label">Leverage</label>
        <select name="leverage" class="form-control">
          <option value="1">1:1</option><option value="10">1:10</option>
          <option value="50">1:50</option><option value="100" selected>1:100</option>
          <option value="200">1:200</option><option value="500">1:500</option>
        </select>
      </div>
      <div class="grid-2" style="gap:8px">
        <div class="form-group">
          <label class="form-label">Stop Loss</label>
          <input type="number" name="stop_loss" class="form-control" placeholder="Optional" step="0.00001">
        </div>
        <div class="form-group">
          <label class="form-label">Take Profit</label>
          <input type="number" name="take_profit" class="form-control" placeholder="Optional" step="0.00001">
        </div>
      </div>

      <button type="submit" id="submitBtn" class="btn btn-block" style="background:linear-gradient(135deg,#22c55e,#16a34a);color:#fff;font-size:1rem;font-weight:800;padding:14px;border-radius:12px;box-shadow:0 4px 0 #15803d">
        BUY <?= htmlspecialchars($symbol) ?>
      </button>
    </form>
  </div>
</div>

<script>
function setType(t){
  document.getElementById('orderType').value=t;
  document.getElementById('buyTab').classList.toggle('active',t==='buy');
  document.getElementById('sellTab').classList.toggle('active',t==='sell');
  const btn=document.getElementById('submitBtn');
  if(t==='buy'){btn.style.background='linear-gradient(135deg,#22c55e,#16a34a)';btn.style.boxShadow='0 4px 0 #15803d';btn.textContent='BUY <?= addslashes($symbol) ?>';}
  else{btn.style.background='linear-gradient(135deg,#ef4444,#dc2626)';btn.style.boxShadow='0 4px 0 #b91c1c';btn.textContent='SELL <?= addslashes($symbol) ?>';}
}
</script>
<?php require_once __DIR__ . '/includes/footer.php'; ?>
