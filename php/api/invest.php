<?php
require_once __DIR__ . '/../config.php';
require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/../auth.php';
require_once __DIR__ . '/../functions.php';

Auth::requireLogin();
$user   = Auth::user();
$pkgId  = (int)($_POST['package_id'] ?? 0);
$amount = (float)($_POST['amount'] ?? 0);

$pkg = DB::fetch("SELECT * FROM investment_packages WHERE id=? AND is_active=1", [$pkgId]);
if (!$pkg) { flash('Invalid package','error'); redirect(SITE_URL.'/index.php'); }
if ($amount < $pkg['min_amount'] || $amount > $pkg['max_amount']) {
    flash("Amount must be between \${$pkg['min_amount']} and \${$pkg['max_amount']}",'error');
    redirect(SITE_URL.'/index.php');
}
$balance = getWalletBalance($user['id']);
if ($amount > $balance) { flash('Insufficient balance','error'); redirect(SITE_URL.'/index.php'); }

// Deduct balance
DB::query("UPDATE wallets SET balance=balance-? WHERE user_id=? AND currency='USD'", [$amount, $user['id']]);

// Create investment
DB::insert('investments', [
    'user_id'              => $user['id'],
    'package_id'           => $pkgId,
    'amount'               => $amount,
    'daily_return_percent' => $pkg['daily_return_percent'],
    'total_earned'         => 0,
    'status'               => 'active',
    'start_date'           => date('Y-m-d'),
    'end_date'             => date('Y-m-d', strtotime("+{$pkg['duration_days']} days")),
    'created_at'           => date('Y-m-d H:i:s'),
]);

// Log transaction
DB::insert('transactions', [
    'user_id'    => $user['id'],
    'type'       => 'investment',
    'amount'     => $amount,
    'currency'   => 'USD',
    'status'     => 'completed',
    'created_at' => date('Y-m-d H:i:s'),
]);

flash("Investment of \$$amount in {$pkg['name']} successful!");
redirect(SITE_URL.'/dashboard.php');
