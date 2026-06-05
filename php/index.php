<?php
$pageTitle = 'Home - W-FX';
require_once __DIR__ . '/includes/header.php';

$packages    = getPackages();
$markets     = getMarkets(8);
$wallets     = $currentUser ? getUserWallets($currentUser['id']) : [];
$totalBal    = array_sum(array_column($wallets, 'balance'));
$myInvests   = $currentUser ? getMyInvestments($currentUser['id']) : [];
$totalEarned = array_sum(array_column($myInvests, 'total_earned'));
$activeInv   = count(array_filter($myInvests, fn($i) => $i['status']==='active'));
$tierColors  = ['none'=>'#6B7280','bronze'=>'#CD7F32','silver'=>'#C0C0C0','gold'=>'#D4AF37','platinum'=>'#E5E4E2','diamond'=>'#B9F2FF'];
$tier        = $currentUser['membership_tier'] ?? 'none';
$methods     = DB::fetchAll("SELECT * FROM payment_methods WHERE is_active=1 ORDER BY id");
?>

<div style="max-width:480px;margin:0 auto">

<!-- 1. MEMBERSHIP CARD -->
<div style="background:linear-gradient(135deg,#1a1a2e,#16213e);border-radius:20px;padding:18px;margin-bottom:12px;border:1px solid rgba(212,175,55,.25)">
  <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:14px">
    <div>
      <div style="font-size:.68rem;text-transform:uppercase;letter-spacing:1px;color:rgba(212,175,55,.45);margin-bottom:3px">Total Balance</div>
      <div style="font-size:1.9rem;font-weight:900;color:#D4AF37;line-height:1"><?= formatMoney($totalBal) ?></div>
      <div style="font-size:.75rem;color:#22c55e;margin-top:3px">+<?= formatMoney($totalEarned) ?> earned</div>
    </div>
    <div style="text-align:right">
      <div style="font-size:.68rem;text-transform:uppercase;letter-spacing:1px;color:rgba(212,175,55,.45);margin-bottom:3px">Membership</div>
      <div style="font-size:1rem;font-weight:800;text-transform:capitalize;color:<?= $tierColors[$tier] ?>"><?= $tier === 'none' ? 'Standard' : $tier ?></div>
      <div style="font-size:.68rem;margin-top:2px;color:<?= ($currentUser['kyc_status']??'')==='verified'?'#22c55e':'#f59e0b' ?>">
        <?= $currentUser ? ucfirst($currentUser['kyc_status']??'pending') : 'Guest' ?>
      </div>
    </div>
  </div>
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">
    <div style="background:rgba(212,175,55,.08);border-radius:10px;padding:8px;text-align:center">
      <div style="font-size:.95rem;font-weight:800;color:#D4AF37"><?= $activeInv ?></div>
      <div style="font-size:.6rem;color:rgba(212,175,55,.45)">Active</div>
    </div>
    <div style="background:rgba(212,175,55,.08);border-radius:10px;padding:8px;text-align:center">
      <div style="font-size:.95rem;font-weight:800;color:#D4AF37"><?= count($myInvests) ?></div>
      <div style="font-size:.6rem;color:rgba(212,175,55,.45)">Investments</div>
    </div>
    <div style="background:rgba(212,175,55,.08);border-radius:10px;padding:8px;text-align:center">
      <div style="font-size:.95rem;font-weight:800;color:#22c55e">3.2%</div>
      <div style="font-size:.6rem;color:rgba(212,175,55,.45)">Max Daily</div>
    </div>
  </div>
</div>

<!-- 2. CHART -->
<div style="background:linear-gradient(135deg,#1a1a2e,#16213e);border-radius:16px;padding:14px;margin-bottom:12px;border:1px solid rgba(212,175,55,.12)">
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
    <span style="font-size:.82rem;font-weight:700;color:#D4AF37"><i class="fa fa-chart-line"></i> Weekly Revenue</span>
    <span style="font-size:.68rem;color:rgba(212,175,55,.45)">+28.5%</span>
  </div>
  <?php $bars=[120,180,150,220,280,260,340];$days=['M','T','W','T','F','S','S'];$max=max($bars); ?>
  <div style="display:flex;align-items:flex-end;gap:4px;height:70px">
    <?php foreach($bars as $i=>$v): ?>
    <div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:3px">
      <div style="width:100%;border-radius:3px 3px 0 0;background:linear-gradient(to top,rgba(212,175,55,.35),#D4AF37);height:<?= round($v/$max*100) ?>%"></div>
      <span style="font-size:.58rem;color:rgba(212,175,55,.35)"><?= $days[$i] ?></span>
    </div>
    <?php endforeach; ?>
  </div>
</div>

<!-- 3. DEPOSIT / WITHDRAW BUTTONS -->
<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:16px">
  <?php if($currentUser): ?>
  <button onclick="openModal('depositModal')" class="btn3d gold"><i class="fa fa-arrow-down"></i> Deposit</button>
  <button onclick="openModal('withdrawModal')" class="btn3d cream"><i class="fa fa-arrow-up"></i> Withdraw</button>
  <?php else: ?>
  <a href="<?= $B ?>/login.php" class="btn3d gold"><i class="fa fa-arrow-down"></i> Deposit</a>
  <a href="<?= $B ?>/login.php" class="btn3d cream"><i class="fa fa-arrow-up"></i> Withdraw</a>
  <?php endif; ?>
</div>

<!-- 4. INVESTMENT PACKAGE CARDS (2 per row) -->
<div style="margin-bottom:16px">
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
    <h2 style="font-size:.95rem;font-weight:800;color:#1a1a2e"><i class="fa fa-bolt" style="color:#D4AF37"></i> Investment Packages</h2>
    <a href="<?= $B ?>/markets.php" style="font-size:.75rem;color:#D4AF37">Markets →</a>
  </div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
    <?php foreach($packages as $pkg):
      $daily = (float)$pkg['daily_return_percent'];
      $total = (float)$pkg['total_return_percent'];
      $min   = (float)$pkg['min_amount'];
      $profit = round($min * $total / 100, 2);
    ?>
    <div style="background:linear-gradient(135deg,#FFF8E7,#F5E6C8,#EDD99A);border:2px solid #D4AF37;border-radius:14px;overflow:hidden;box-shadow:0 4px 16px rgba(212,175,55,.2)">
      <!-- Header -->
      <div class="pkghdr <?= $pkg['tier'] ?>" style="padding:10px 12px">
        <div style="font-weight:800;font-size:.78rem;text-transform:uppercase;color:#fff"><?= htmlspecialchars($pkg['name']) ?></div>
        <div style="font-size:.6rem;color:rgba(255,255,255,.8);text-transform:capitalize"><?= $pkg['tier'] ?> tier</div>
      </div>
      <!-- Body -->
      <div style="padding:10px 12px">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-bottom:8px">
          <div style="background:rgba(212,175,55,.15);border-radius:8px;padding:6px;text-align:center">
            <div style="font-size:.9rem;font-weight:800;color:#8B6914"><?= $daily ?>%</div>
            <div style="font-size:.58rem;color:#A07820">Daily</div>
          </div>
          <div style="background:rgba(212,175,55,.15);border-radius:8px;padding:6px;text-align:center">
            <div style="font-size:.9rem;font-weight:800;color:#8B6914"><?= $pkg['duration_days'] ?>d</div>
            <div style="font-size:.58rem;color:#A07820">Days</div>
          </div>
        </div>
        <div style="font-size:.7rem;color:#7A5C1E;margin-bottom:4px">Min: <strong>$<?= number_format($min,0) ?></strong></div>
        <div style="font-size:.7rem;color:#22a85a;margin-bottom:8px;font-weight:700">Profit: +$<?= number_format($profit,2) ?></div>
        <?php if($currentUser): ?>
        <button onclick="openInvest(<?= $pkg['id'] ?>,<?= $min ?>)" class="btninvest">Invest Now</button>
        <?php else: ?>
        <a href="<?= $B ?>/login.php" class="btninvest">Invest Now</a>
        <?php endif; ?>
      </div>
    </div>
    <?php endforeach; ?>
  </div>
</div>

<!-- 5. LIVE MARKETS -->
<?php if($markets): ?>
<div style="background:#1a1a2e;border-radius:14px;padding:12px;margin-bottom:80px;border:1px solid rgba(212,175,55,.1)">
  <div style="font-size:.7rem;font-weight:700;color:rgba(212,175,55,.4);text-transform:uppercase;letter-spacing:1px;margin-bottom:8px">Live Markets</div>
  <div style="display:flex;gap:8px;overflow-x:auto;padding-bottom:4px;scrollbar-width:none">
    <?php foreach($markets as $m): $chg=(float)$m['change_24h']; ?>
    <a href="<?= $B ?>/trade.php?symbol=<?= urlencode($m['symbol']) ?>" style="flex-shrink:0;background:#0f0f1a;border:1px solid rgba(212,175,55,.1);border-radius:10px;padding:8px 10px;min-width:85px;text-decoration:none">
      <div style="font-size:.75rem;font-weight:700;color:#D4AF37"><?= $m['symbol'] ?></div>
      <div style="font-size:.68rem;color:#d1d5db"><?= number_format((float)$m['bid'],4) ?></div>
      <div style="font-size:.65rem;font-weight:600;color:<?= $chg>=0?'#22c55e':'#ef4444' ?>"><?= $chg>=0?'+':'' ?><?= $chg ?>%</div>
    </a>
    <?php endforeach; ?>
  </div>
</div>
<?php endif; ?>

</div><!-- /max-width -->

<!-- ===== DEPOSIT MODAL (Step 1: Amount → Step 2: Method → Step 3: Receipt) ===== -->
<div id="depositModal" class="modal-overlay" style="display:none" onclick="if(event.target===this)closeModal('depositModal')">
  <div class="modal" style="max-height:92vh;overflow-y:auto">
    <div class="modal-title">Deposit Funds <button class="modal-close" onclick="closeModal('depositModal')">✕</button></div>

    <!-- STEP 1: Amount -->
    <div id="depStep1">
      <div class="form-group">
        <label class="form-label" style="color:rgba(212,175,55,.8)">Amount (USD)</label>
        <input type="number" id="depAmount" class="form-control form-control-dark" placeholder="0.00" min="10" step="0.01">
        <div style="font-size:.72rem;color:rgba(212,175,55,.4);margin-top:4px">Minimum: $10</div>
      </div>
      <button onclick="depNext()" class="btn btn-gold btn-block">Next → Select Method</button>
    </div>

    <!-- STEP 2: Method Selection -->
    <div id="depStep2" style="display:none">
      <div style="font-size:.8rem;color:rgba(212,175,55,.6);margin-bottom:12px">Select payment method:</div>
      <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:14px">
        <?php foreach($methods as $m): ?>
        <button onclick="depSelectMethod(<?= $m['id'] ?>,this)" class="dep-method-btn"
          data-account="<?= htmlspecialchars($m['account_number']??'') ?>"
          data-title="<?= htmlspecialchars($m['account_title']??'') ?>"
          data-qr="<?= htmlspecialchars($m['qr_image']??'') ?>"
          data-inst="<?= htmlspecialchars($m['instructions']??'') ?>"
          data-name="<?= htmlspecialchars($m['name']) ?>">
          <span style="font-size:1.2rem"><?= ['crypto'=>'₿','jazzcash'=>'📱','easypaisa'=>'💚','bank'=>'🏦'][$m['type']]??'💳' ?></span>
          <div style="text-align:left">
            <div style="font-weight:700;font-size:.88rem"><?= htmlspecialchars($m['name']) ?></div>
            <div style="font-size:.72rem;opacity:.7"><?= htmlspecialchars($m['instructions']??'') ?></div>
          </div>
        </button>
        <?php endforeach; ?>
        <?php if(!$methods): ?><p style="color:rgba(212,175,55,.4);font-size:.85rem">No payment methods available.</p><?php endif; ?>
      </div>
      <button onclick="depBack()" class="btn btn-outline btn-block">← Back</button>
    </div>

    <!-- STEP 3: Account Info + Receipt Upload -->
    <div id="depStep3" style="display:none">
      <div id="depAccBox" style="background:rgba(212,175,55,.08);border:1px solid rgba(212,175,55,.25);border-radius:12px;padding:14px;margin-bottom:14px">
        <div style="font-size:.72rem;color:rgba(212,175,55,.5);margin-bottom:6px">Send payment to:</div>
        <div id="depAccTitle" style="font-weight:700;color:#D4AF37;font-size:.9rem;margin-bottom:4px"></div>
        <div id="depAccNum" style="font-size:1rem;font-weight:800;color:#fff;word-break:break-all;margin-bottom:8px"></div>
        <div id="depQRBox" style="text-align:center;margin-bottom:8px"></div>
        <div id="depInstBox" style="font-size:.75rem;color:rgba(212,175,55,.5)"></div>
      </div>
      <form method="POST" action="<?= $B ?>/api/wallet.php" enctype="multipart/form-data">
        <input type="hidden" name="action" value="deposit">
        <input type="hidden" name="payment_method_id" id="depMethodId">
        <input type="hidden" name="amount" id="depAmountHidden">
        <div class="form-group">
          <label class="form-label" style="color:rgba(212,175,55,.8)">Upload Receipt / Screenshot <span style="color:#ef4444">*</span></label>
          <input type="file" name="receipt" class="form-control form-control-dark" accept="image/*" required style="padding:8px">
          <div style="font-size:.7rem;color:rgba(212,175,55,.35);margin-top:3px">JPG/PNG, max 2MB</div>
        </div>
        <button type="submit" class="btn btn-gold btn-block">Submit Deposit Request</button>
      </form>
      <button onclick="depBack2()" class="btn btn-outline btn-block" style="margin-top:8px">← Back</button>
    </div>
  </div>
</div>

<!-- ===== WITHDRAW MODAL ===== -->
<div id="withdrawModal" class="modal-overlay" style="display:none" onclick="if(event.target===this)closeModal('withdrawModal')">
  <div class="modal">
    <div class="modal-title">Withdraw Funds <button class="modal-close" onclick="closeModal('withdrawModal')">✕</button></div>
    <form method="POST" action="<?= $B ?>/api/wallet.php">
      <input type="hidden" name="action" value="withdraw">
      <div class="form-group">
        <label class="form-label" style="color:rgba(212,175,55,.8)">Select Method</label>
        <div style="display:flex;flex-direction:column;gap:6px;margin-bottom:14px">
          <?php
          $wOpts=[['jazzcash','📱','JazzCash'],['easypaisa','💚','EasyPaisa'],['crypto','₿','Crypto (USDT)'],['bank','🏦','Bank Transfer']];
          foreach($wOpts as $i=>[$wv,$wi,$wl]):
          ?>
          <label style="display:flex;align-items:center;gap:10px;background:rgba(212,175,55,.06);border:1px solid rgba(212,175,55,.2);border-radius:10px;padding:10px 12px;cursor:pointer">
            <input type="radio" name="method" value="<?= $wv ?>" <?= $i===0?'checked':'' ?> style="accent-color:#D4AF37">
            <span style="font-size:1.1rem"><?= $wi ?></span>
            <span style="font-weight:600;color:rgba(212,175,55,.8);font-size:.88rem"><?= $wl ?></span>
          </label>
          <?php endforeach; ?>
        </div>
      </div>
      <div class="form-group">
        <label class="form-label" style="color:rgba(212,175,55,.8)">Your Account / Wallet Address</label>
        <input type="text" name="wallet_address" class="form-control form-control-dark" placeholder="Account number or wallet address" required>
      </div>
      <div class="form-group">
        <label class="form-label" style="color:rgba(212,175,55,.8)">Amount (USD)</label>
        <input type="number" name="amount" class="form-control form-control-dark" placeholder="0.00" min="10" step="0.01" required>
        <div style="font-size:.72rem;color:rgba(212,175,55,.4);margin-top:3px">Available: <?= formatMoney($totalBal) ?></div>
      </div>
      <button type="submit" class="btn btn-gold btn-block">Submit Withdrawal</button>
    </form>
  </div>
</div>

<!-- INVEST MODAL -->
<div id="investModal" class="modal-overlay" style="display:none" onclick="if(event.target===this)closeModal('investModal')">
  <div class="modal">
    <div class="modal-title">Invest <button class="modal-close" onclick="closeModal('investModal')">✕</button></div>
    <form method="POST" action="<?= $B ?>/api/invest.php">
      <input type="hidden" name="package_id" id="invPkgId">
      <div class="form-group">
        <label class="form-label" style="color:rgba(212,175,55,.8)">Amount (USD)</label>
        <input type="number" name="amount" id="invAmount" class="form-control form-control-dark" placeholder="0.00" step="0.01" required>
        <div style="font-size:.72rem;color:rgba(212,175,55,.4);margin-top:3px">Min: $<span id="invMin">0</span> | Balance: <?= formatMoney($totalBal) ?></div>
      </div>
      <button type="submit" class="btn btn-gold btn-block">Confirm Investment</button>
    </form>
  </div>
</div>

<style>
/* 3D BUTTONS */
.btn3d{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;padding:15px;border-radius:14px;font-weight:800;font-size:.88rem;text-transform:uppercase;letter-spacing:1px;cursor:pointer;border:none;transition:all .15s;text-decoration:none}
.btn3d.gold{background:linear-gradient(180deg,#E8C547,#D4AF37,#B8941F);color:#1a1a2e;box-shadow:0 6px 0 #8B6914,0 8px 20px rgba(212,175,55,.4)}
.btn3d.gold:active{box-shadow:0 2px 0 #8B6914;transform:translateY(4px)}
.btn3d.cream{background:linear-gradient(180deg,#FFF8E7,#F5E6C8,#E8D5A3);color:#1a1a2e;box-shadow:0 6px 0 #C4A855,0 8px 20px rgba(212,175,55,.3)}
.btn3d.cream:active{box-shadow:0 2px 0 #C4A855;transform:translateY(4px)}
/* ORANGE INVEST BUTTON */
.btninvest{display:block;width:100%;padding:8px;border-radius:10px;font-weight:800;font-size:.72rem;text-transform:uppercase;letter-spacing:.5px;cursor:pointer;border:none;text-align:center;text-decoration:none;background:linear-gradient(135deg,#FF8C00,#FF6B00,#E55A00);color:#fff;box-shadow:0 3px 0 #C44A00,0 5px 12px rgba(255,107,0,.35);transition:all .15s}
.btninvest:active{transform:translateY(2px);box-shadow:0 1px 0 #C44A00}
/* PACKAGE HEADER TIERS */
.pkghdr.bronze{background:linear-gradient(135deg,#CD7F32,#8B4513)}
.pkghdr.silver{background:linear-gradient(135deg,#C0C0C0,#808080)}
.pkghdr.gold{background:linear-gradient(135deg,#FFD700,#D4AF37)}
.pkghdr.platinum{background:linear-gradient(135deg,#E5E4E2,#A0A0A0)}
.pkghdr.diamond{background:linear-gradient(135deg,#B9F2FF,#4FC3F7)}
/* DEPOSIT METHOD BUTTONS */
.dep-method-btn{display:flex;align-items:center;gap:12px;width:100%;padding:12px 14px;border-radius:12px;border:1px solid rgba(212,175,55,.25);background:rgba(212,175,55,.06);color:rgba(212,175,55,.8);cursor:pointer;transition:all .2s;text-align:left}
.dep-method-btn:hover,.dep-method-btn.selected{background:rgba(212,175,55,.15);border-color:#D4AF37;color:#D4AF37}
</style>

<script>
function openModal(id){document.getElementById(id).style.display='flex'}
function closeModal(id){document.getElementById(id).style.display='none'}

// DEPOSIT STEPS
function depNext(){
  const amt=parseFloat(document.getElementById('depAmount').value);
  if(!amt||amt<10){alert('Minimum deposit is $10');return;}
  document.getElementById('depAmountHidden').value=amt;
  document.getElementById('depStep1').style.display='none';
  document.getElementById('depStep2').style.display='block';
}
function depBack(){
  document.getElementById('depStep2').style.display='none';
  document.getElementById('depStep1').style.display='block';
}
function depBack2(){
  document.getElementById('depStep3').style.display='none';
  document.getElementById('depStep2').style.display='block';
}
function depSelectMethod(id,el){
  document.getElementById('depMethodId').value=id;
  document.getElementById('depAccTitle').textContent=el.dataset.title;
  document.getElementById('depAccNum').textContent=el.dataset.account;
  document.getElementById('depInstBox').textContent=el.dataset.inst;
  document.getElementById('depQRBox').innerHTML=el.dataset.qr
    ?'<img src="<?= $B ?>/uploads/qr/'+el.dataset.qr+'" style="max-width:150px;border-radius:8px;margin:4px 0">'
    :'';
  document.getElementById('depStep2').style.display='none';
  document.getElementById('depStep3').style.display='block';
}

// INVEST
function openInvest(id,min){
  document.getElementById('invPkgId').value=id;
  document.getElementById('invAmount').value=min;
  document.getElementById('invAmount').min=min;
  document.getElementById('invMin').textContent=min;
  openModal('investModal');
}
</script>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
