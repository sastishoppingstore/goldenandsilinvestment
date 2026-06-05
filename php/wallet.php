<?php
$pageTitle = 'Wallet - W-FX';
require_once __DIR__ . '/includes/header.php';
Auth::requireLogin();

$wallets  = getUserWallets($currentUser['id']);
$txs      = getTransactions($currentUser['id'], 50);
$filter   = $_GET['filter'] ?? 'all';
$methods  = DB::fetchAll("SELECT * FROM payment_methods WHERE is_active=1 ORDER BY id");
?>
<h1 class="page-title"><i class="fa fa-wallet" style="color:#D4AF37"></i> Wallet</h1>

<div class="grid-3" style="margin-bottom:20px">
  <?php foreach($wallets as $w): ?>
  <div class="stat-card">
    <div class="stat-label"><?= $w['currency'] ?> Balance</div>
    <div class="stat-value"><?= formatMoney($w['balance']) ?></div>
    <div class="stat-change">Locked: <?= formatMoney($w['locked_balance']??0) ?></div>
  </div>
  <?php endforeach; ?>
</div>

<div class="grid-2" style="margin-bottom:20px;max-width:400px">
  <button onclick="openModal('depositModal')" class="btn-3d btn-3d-gold"><i class="fa fa-arrow-down"></i> Deposit</button>
  <button onclick="openModal('withdrawModal')" class="btn-3d btn-3d-cream"><i class="fa fa-arrow-up"></i> Withdraw</button>
</div>

<div class="tabs">
  <?php foreach(['all','deposit','withdrawal','investment','profit'] as $f): ?>
    <a href="?filter=<?= $f ?>" class="tab <?= $filter===$f?'active':'' ?>"><?= ucfirst($f) ?></a>
  <?php endforeach; ?>
</div>

<div class="table-wrap">
  <table>
    <thead><tr><th>#</th><th>Type</th><th>Amount</th><th>Method</th><th>Status</th><th>Receipt</th><th>Date</th></tr></thead>
    <tbody>
    <?php
    $filtered = $filter==='all' ? $txs : array_filter($txs, fn($t)=>$t['type']===$filter);
    foreach($filtered as $tx):
    ?>
    <tr>
      <td style="color:#9ca3af;font-size:.8rem">#<?= $tx['id'] ?></td>
      <td style="font-weight:600;text-transform:capitalize"><?= $tx['type'] ?></td>
      <td style="font-weight:700;color:<?= in_array($tx['type'],['deposit','profit','bonus'])?'#22c55e':'#ef4444' ?>">
        <?= in_array($tx['type'],['deposit','profit','bonus'])?'+':'-' ?><?= formatMoney($tx['amount']) ?>
      </td>
      <td style="font-size:.8rem;color:#9ca3af"><?= htmlspecialchars($tx['method']??'-') ?></td>
      <td><?= statusBadge($tx['status']) ?></td>
      <td><?php if($tx['receipt_image']): ?><a href="<?= $B ?>/uploads/receipts/<?= htmlspecialchars($tx['receipt_image']) ?>" target="_blank" style="color:#D4AF37;font-size:.8rem"><i class="fa fa-image"></i> View</a><?php else: ?>-<?php endif; ?></td>
      <td style="font-size:.75rem;color:#9ca3af"><?= date('M d, Y H:i',strtotime($tx['created_at'])) ?></td>
    </tr>
    <?php endforeach; ?>
    <?php if(!$filtered): ?><tr><td colspan="7" style="text-align:center;color:#9ca3af;padding:24px">No transactions.</td></tr><?php endif; ?>
    </tbody>
  </table>
</div>

<!-- DEPOSIT MODAL -->
<div id="depositModal" class="modal-overlay" style="display:none" onclick="if(event.target===this)closeModal('depositModal')">
  <div class="modal" style="max-height:90vh;overflow-y:auto">
    <div class="modal-title">Deposit Funds <button class="modal-close" onclick="closeModal('depositModal')">✕</button></div>
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:16px">
      <?php foreach($methods as $i=>$m): ?>
      <button onclick="selectMethod(<?= $m['id'] ?>,this)" class="method-tab <?= $i===0?'method-active':'' ?>"
        data-id="<?= $m['id'] ?>" data-account="<?= htmlspecialchars($m['account_number']??'') ?>"
        data-title="<?= htmlspecialchars($m['account_title']??'') ?>" data-qr="<?= htmlspecialchars($m['qr_image']??'') ?>"
        data-instructions="<?= htmlspecialchars($m['instructions']??'') ?>">
        <?= ['crypto'=>'₿','jazzcash'=>'📱','easypaisa'=>'💚','bank'=>'🏦'][$m['type']]??'💳' ?> <?= htmlspecialchars($m['name']) ?>
      </button>
      <?php endforeach; ?>
    </div>
    <?php if($methods): $m=$methods[0]; ?>
    <div id="methodInfo" style="background:rgba(212,175,55,.08);border:1px solid rgba(212,175,55,.2);border-radius:12px;padding:14px;margin-bottom:16px">
      <div id="methodAccount" style="font-size:.85rem;color:#D4AF37;margin-bottom:8px">
        <strong><?= htmlspecialchars($m['account_title']??'') ?></strong><br>
        <code style="font-size:.95rem;word-break:break-all"><?= htmlspecialchars($m['account_number']??'') ?></code>
      </div>
      <div id="methodQR" style="text-align:center;margin-bottom:8px">
        <?php if($m['qr_image']): ?><img src="<?= $B ?>/uploads/qr/<?= htmlspecialchars($m['qr_image']) ?>" style="max-width:150px;border-radius:8px"><?php endif; ?>
      </div>
      <div id="methodInstructions" style="font-size:.78rem;color:rgba(212,175,55,.6)"><?= htmlspecialchars($m['instructions']??'') ?></div>
    </div>
    <?php else: ?><div style="color:rgba(212,175,55,.5);font-size:.85rem;margin-bottom:16px">No payment methods. Contact admin.</div><?php endif; ?>
    <form method="POST" action="<?= $B ?>/api/wallet.php" enctype="multipart/form-data">
      <input type="hidden" name="action" value="deposit">
      <input type="hidden" name="payment_method_id" id="selectedMethodId" value="<?= $methods[0]['id']??'' ?>">
      <div class="form-group">
        <label class="form-label" style="color:rgba(212,175,55,.8)">Amount (USD)</label>
        <input type="number" name="amount" class="form-control form-control-dark" placeholder="0.00" min="10" step="0.01" required>
      </div>
      <div class="form-group">
        <label class="form-label" style="color:rgba(212,175,55,.8)">Upload Receipt / Screenshot <span style="color:#ef4444">*</span></label>
        <input type="file" name="receipt" class="form-control form-control-dark" accept="image/*" required style="padding:8px">
      </div>
      <button type="submit" class="btn btn-gold btn-block">Submit Deposit</button>
    </form>
  </div>
</div>

<!-- WITHDRAW MODAL -->
<div id="withdrawModal" class="modal-overlay" style="display:none" onclick="if(event.target===this)closeModal('withdrawModal')">
  <div class="modal" style="max-height:90vh;overflow-y:auto">
    <div class="modal-title">Withdraw Funds <button class="modal-close" onclick="closeModal('withdrawModal')">✕</button></div>

    <!-- METHOD TABS -->
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:16px">
      <?php
      $wMethods = [
        ['type'=>'jazzcash',  'label'=>'📱 JazzCash',  'key'=>'withdrawal_jazzcash'],
        ['type'=>'easypaisa', 'label'=>'💚 EasyPaisa', 'key'=>'withdrawal_easypaisa'],
        ['type'=>'crypto',    'label'=>'₿ Crypto',     'key'=>'withdrawal_crypto'],
        ['type'=>'bank',      'label'=>'🏦 Bank',      'key'=>''],
      ];
      foreach($wMethods as $i=>$wm):
      ?>
      <button onclick="selectWMethod('<?= $wm['type'] ?>',this)" class="method-tab <?= $i===0?'method-active':'' ?>">
        <?= $wm['label'] ?>
      </button>
      <?php endforeach; ?>
    </div>

    <!-- Admin account info for each method -->
    <?php foreach($wMethods as $wm): if(!$wm['key']) continue;
      $adminAcc = getSetting($wm['key'],'');
    ?>
    <div id="winfo_<?= $wm['type'] ?>" class="wmethod-info" style="<?= $wm['type']==='jazzcash'?'':'display:none' ?>background:rgba(212,175,55,.08);border:1px solid rgba(212,175,55,.2);border-radius:10px;padding:12px;margin-bottom:12px;font-size:.85rem">
      <?php if($adminAcc): ?>
        <div style="color:rgba(212,175,55,.6);font-size:.75rem;margin-bottom:4px">Send to this account:</div>
        <code style="color:#D4AF37;font-size:.95rem"><?= htmlspecialchars($adminAcc) ?></code>
      <?php else: ?>
        <span style="color:rgba(212,175,55,.4)">Contact admin for account details.</span>
      <?php endif; ?>
    </div>
    <?php endforeach; ?>
    <div id="winfo_bank" class="wmethod-info" style="display:none;background:rgba(212,175,55,.08);border:1px solid rgba(212,175,55,.2);border-radius:10px;padding:12px;margin-bottom:12px;font-size:.85rem;color:rgba(212,175,55,.5)">Contact admin for bank details.</div>

    <form method="POST" action="<?= $B ?>/api/wallet.php">
      <input type="hidden" name="action" value="withdraw">
      <input type="hidden" name="method" id="wMethodType" value="jazzcash">
      <div class="form-group">
        <label class="form-label" style="color:rgba(212,175,55,.8)">Amount (USD)</label>
        <input type="number" name="amount" class="form-control form-control-dark" placeholder="0.00" min="10" step="0.01" required>
      </div>
      <div class="form-group">
        <label class="form-label" style="color:rgba(212,175,55,.8)" id="wAddrLabel">Your JazzCash Number</label>
        <input type="text" name="wallet_address" class="form-control form-control-dark" placeholder="03001234567" required>
      </div>
      <button type="submit" class="btn btn-gold btn-block">Submit Withdrawal</button>
    </form>
  </div>
</div>

<style>
.btn-3d{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;padding:14px;border-radius:12px;font-weight:800;font-size:.85rem;text-transform:uppercase;letter-spacing:1px;cursor:pointer;border:none;transition:all .15s}
.btn-3d-gold{background:linear-gradient(180deg,#E8C547,#D4AF37,#B8941F);color:#1a1a2e;box-shadow:0 6px 0 #8B6914,0 8px 20px rgba(212,175,55,.4)}
.btn-3d-gold:active{box-shadow:0 2px 0 #8B6914;transform:translateY(4px)}
.btn-3d-cream{background:linear-gradient(180deg,#FFF8E7,#F5E6C8,#E8D5A3);color:#1a1a2e;box-shadow:0 6px 0 #C4A855,0 8px 20px rgba(212,175,55,.3)}
.btn-3d-cream:active{box-shadow:0 2px 0 #C4A855;transform:translateY(4px)}
.method-tab{padding:8px 14px;border-radius:8px;font-size:.8rem;font-weight:600;cursor:pointer;border:1px solid rgba(212,175,55,.3);background:rgba(212,175,55,.06);color:rgba(212,175,55,.7);transition:all .2s}
.method-active{background:linear-gradient(135deg,#D4AF37,#B8941F)!important;color:#1a1a2e!important;border-color:#D4AF37!important}
</style>
<script>
function openModal(id){document.getElementById(id).style.display='flex'}
function closeModal(id){document.getElementById(id).style.display='none'}
function selectMethod(id,el){
  document.querySelectorAll('#depositModal .method-tab').forEach(t=>t.classList.remove('method-active'));
  el.classList.add('method-active');
  document.getElementById('selectedMethodId').value=id;
  document.getElementById('methodAccount').innerHTML='<strong>'+el.dataset.title+'</strong><br><code style="font-size:.95rem;word-break:break-all">'+el.dataset.account+'</code>';
  document.getElementById('methodQR').innerHTML=el.dataset.qr?'<img src="<?= $B ?>/uploads/qr/'+el.dataset.qr+'" style="max-width:150px;border-radius:8px">':'';
  document.getElementById('methodInstructions').textContent=el.dataset.instructions;
}
const wLabels={jazzcash:'Your JazzCash Number',easypaisa:'Your EasyPaisa Number',crypto:'Your Wallet Address',bank:'Your Bank Account'};
function selectWMethod(type,el){
  document.querySelectorAll('#withdrawModal .method-tab').forEach(t=>t.classList.remove('method-active'));
  el.classList.add('method-active');
  document.getElementById('wMethodType').value=type;
  document.getElementById('wAddrLabel').textContent=wLabels[type]||'Account';
  document.querySelectorAll('.wmethod-info').forEach(d=>d.style.display='none');
  const info=document.getElementById('winfo_'+type);
  if(info)info.style.display='block';
}
</script>
<?php require_once __DIR__ . '/includes/footer.php'; ?>
