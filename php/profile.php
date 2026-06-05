<?php
$pageTitle = 'Profile - W-FX';
require_once __DIR__ . '/includes/header.php';
Auth::requireLogin();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = ['name'=>$_POST['name'],'phone'=>$_POST['phone'],'country'=>$_POST['country']];
    if (!empty($_POST['password'])) $data['password'] = password_hash($_POST['password'], PASSWORD_BCRYPT);
    DB::update('users', $data, 'id=?', [$currentUser['id']]);
    flash('Profile updated!');
    redirect(SITE_URL.'/profile.php');
}

$referrals = DB::fetchAll("SELECT r.*,u.name,u.email,u.created_at as joined FROM referrals r JOIN users u ON r.referred_id=u.id WHERE r.referrer_id=? ORDER BY r.created_at DESC", [$currentUser['id']]);
$refLink = SITE_URL . '/login.php?ref=' . ($currentUser['referral_code'] ?? '');
$inviteBonus = getSetting('referral_invite_bonus','5');
$depositBonusPct = getSetting('referral_deposit_bonus_percent','5');
?>
<h1 class="page-title"><i class="fa fa-user" style="color:#D4AF37"></i> My Profile</h1>

<div class="grid-2">
  <!-- PROFILE FORM -->
  <div class="card">
    <div style="text-align:center;margin-bottom:20px">
      <div style="width:72px;height:72px;border-radius:50%;background:linear-gradient(135deg,#D4AF37,#B8941F);color:#1a1a2e;display:flex;align-items:center;justify-content:center;font-size:1.8rem;font-weight:900;margin:0 auto 12px">
        <?= strtoupper(substr($currentUser['name']??'U',0,1)) ?>
      </div>
      <h2 style="font-size:1.1rem;font-weight:700"><?= htmlspecialchars($currentUser['name']??'') ?></h2>
      <p style="color:#9ca3af;font-size:.85rem"><?= htmlspecialchars($currentUser['email']??'') ?></p>
      <div style="margin-top:8px;display:flex;gap:6px;justify-content:center;flex-wrap:wrap">
        <?= statusBadge($currentUser['status']) ?>
        <?= statusBadge($currentUser['kyc_status']) ?>
        <span class="badge badge-gold"><?= $currentUser['membership_tier'] ?></span>
      </div>
    </div>
    <form method="POST">
      <div class="form-group"><label class="form-label">Full Name</label>
        <input type="text" name="name" class="form-control" value="<?= htmlspecialchars($currentUser['name']??'') ?>" required></div>
      <div class="form-group"><label class="form-label">Phone</label>
        <input type="text" name="phone" class="form-control" value="<?= htmlspecialchars($currentUser['phone']??'') ?>"></div>
      <div class="form-group"><label class="form-label">Country</label>
        <input type="text" name="country" class="form-control" value="<?= htmlspecialchars($currentUser['country']??'') ?>"></div>
      <div class="form-group"><label class="form-label">New Password <span style="color:#9ca3af;font-weight:400">(leave blank to keep)</span></label>
        <input type="password" name="password" class="form-control" placeholder="••••••••" minlength="8"></div>
      <button type="submit" class="btn btn-gold btn-block">Save Changes</button>
    </form>
  </div>

  <div>
    <!-- REFERRAL CARD -->
    <div class="card-dark" style="margin-bottom:12px;border-radius:16px;padding:20px">
      <div style="font-size:.75rem;text-transform:uppercase;letter-spacing:1px;opacity:.6;margin-bottom:8px"><i class="fa fa-gift"></i> Referral Program</div>
      <div style="font-size:.85rem;color:rgba(212,175,55,.7);margin-bottom:12px">
        Invite friends and earn bonuses!<br>
        <span style="color:#22c55e">+$<?= $inviteBonus ?></span> per invite &nbsp;|&nbsp;
        <span style="color:#22c55e">+<?= $depositBonusPct ?>%</span> of their first deposit
      </div>
      <div style="font-size:.75rem;color:rgba(212,175,55,.5);margin-bottom:6px">Your Referral Code</div>
      <div style="background:rgba(212,175,55,.1);border:1px solid rgba(212,175,55,.3);border-radius:10px;padding:10px 14px;display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
        <code style="color:#D4AF37;font-size:.95rem;font-weight:700"><?= $currentUser['referral_code']??'N/A' ?></code>
        <button onclick="copyCode()" class="btn btn-sm btn-outline" id="copyCodeBtn"><i class="fa fa-copy"></i></button>
      </div>
      <div style="font-size:.75rem;color:rgba(212,175,55,.5);margin-bottom:6px">Your Referral Link</div>
      <div style="background:rgba(212,175,55,.1);border:1px solid rgba(212,175,55,.3);border-radius:10px;padding:10px 14px;display:flex;justify-content:space-between;align-items:center;gap:8px">
        <span style="color:rgba(212,175,55,.7);font-size:.75rem;word-break:break-all" id="refLink"><?= htmlspecialchars($refLink) ?></span>
        <button onclick="copyLink()" class="btn btn-sm btn-gold" style="flex-shrink:0"><i class="fa fa-share-alt"></i> Share</button>
      </div>
      <div style="margin-top:12px;display:flex;gap:8px">
        <div style="flex:1;background:rgba(212,175,55,.08);border-radius:10px;padding:10px;text-align:center">
          <div style="font-size:1.3rem;font-weight:800;color:#D4AF37"><?= count($referrals) ?></div>
          <div style="font-size:.72rem;color:rgba(212,175,55,.5)">Total Invites</div>
        </div>
        <div style="flex:1;background:rgba(212,175,55,.08);border-radius:10px;padding:10px;text-align:center">
          <div style="font-size:1.3rem;font-weight:800;color:#22c55e"><?= count(array_filter($referrals,fn($r)=>$r['deposit_bonus_paid'])) ?></div>
          <div style="font-size:.72rem;color:rgba(212,175,55,.5)">Deposit Bonuses</div>
        </div>
      </div>
    </div>

    <!-- REFERRALS LIST -->
    <?php if($referrals): ?>
    <div class="card">
      <strong style="display:block;margin-bottom:10px">Invited Users</strong>
      <div class="table-wrap"><table>
        <thead><tr><th>Name</th><th>Joined</th><th>Invite Bonus</th><th>Deposit Bonus</th></tr></thead>
        <tbody>
        <?php foreach($referrals as $r): ?>
        <tr>
          <td style="font-size:.85rem"><?= htmlspecialchars($r['name']) ?></td>
          <td style="font-size:.75rem;color:#9ca3af"><?= date('M d, Y',strtotime($r['joined'])) ?></td>
          <td><?= $r['invite_bonus_paid'] ? '<span class="badge badge-success">Paid</span>' : '<span class="badge badge-warning">Pending</span>' ?></td>
          <td><?= $r['deposit_bonus_paid'] ? '<span class="badge badge-success">Paid</span>' : '<span class="badge badge-secondary">Waiting</span>' ?></td>
        </tr>
        <?php endforeach; ?>
        </tbody>
      </table></div>
    </div>
    <?php endif; ?>

    <!-- ACCOUNT INFO -->
    <div class="stat-card" style="margin-top:12px">
      <div class="stat-label">Member Since</div>
      <div style="font-size:1rem;font-weight:700;color:#D4AF37;margin-top:4px"><?= date('F Y',strtotime($currentUser['created_at'])) ?></div>
    </div>
  </div>
</div>

<script>
function copyCode(){
  navigator.clipboard.writeText('<?= $currentUser['referral_code']??'' ?>');
  document.getElementById('copyCodeBtn').innerHTML='<i class="fa fa-check"></i>';
  setTimeout(()=>document.getElementById('copyCodeBtn').innerHTML='<i class="fa fa-copy"></i>',2000);
}
function copyLink(){
  navigator.clipboard.writeText(document.getElementById('refLink').textContent.trim());
  alert('Referral link copied!');
}
</script>
<?php require_once __DIR__ . '/includes/footer.php'; ?>
