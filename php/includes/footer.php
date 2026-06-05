</div><!-- /container -->

<!-- BOTTOM NAV -->
<nav class="bottom-nav">
  <a href="<?= $B ?>/profile.php" class="<?= isActive('profile.php') ?>">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
    Account
  </a>
  <a href="<?= $B ?>/wallet.php?open=deposit" class="<?= isActive('wallet.php') && ($_GET['open']??'')==='deposit'?'active':'' ?>">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg>
    Deposit
  </a>
  <a href="<?= $B ?>/wallet.php" class="<?= isActive('wallet.php') && ($_GET['open']??'')==='deposit'?'':''.isActive('wallet.php') ?>">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>
    Wallet
  </a>
  <a href="<?= $B ?>/markets.php" class="<?= isActive('markets.php') ?>">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
    Market
  </a>
</nav>

</body></html>
