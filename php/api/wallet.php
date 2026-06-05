<?php
require_once __DIR__ . '/../config.php';
require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/../auth.php';
require_once __DIR__ . '/../functions.php';

Auth::requireLogin();
$user   = Auth::user();
$action = $_POST['action'] ?? '';
$amount = (float)($_POST['amount'] ?? 0);

if ($amount <= 0) { flash('Invalid amount','error'); redirect(SITE_URL.'/wallet.php'); }

if ($action === 'deposit') {
    if ($amount < MIN_DEPOSIT) { flash('Minimum deposit is $'.MIN_DEPOSIT,'error'); redirect(SITE_URL.'/wallet.php'); }

    // Handle receipt upload
    $receiptFile = null;
    if (!empty($_FILES['receipt']['name'])) {
        $uploadDir = BASE_PATH . '/uploads/receipts/';
        if (!is_dir($uploadDir)) mkdir($uploadDir, 0755, true);
        $ext = strtolower(pathinfo($_FILES['receipt']['name'], PATHINFO_EXTENSION));
        if (!in_array($ext, ['jpg','jpeg','png','gif','webp'])) {
            flash('Invalid file type. Use JPG or PNG.','error');
            redirect(SITE_URL.'/wallet.php');
        }
        if ($_FILES['receipt']['size'] > 2 * 1024 * 1024) {
            flash('File too large. Max 2MB.','error');
            redirect(SITE_URL.'/wallet.php');
        }
        $receiptFile = uniqid('rcpt_') . '.' . $ext;
        move_uploaded_file($_FILES['receipt']['tmp_name'], $uploadDir . $receiptFile);
    }

    $methodId = (int)($_POST['payment_method_id'] ?? 0);
    $method   = $methodId ? DB::fetch("SELECT name FROM payment_methods WHERE id=?",[$methodId]) : null;

    DB::insert('transactions', [
        'user_id'           => $user['id'],
        'type'              => 'deposit',
        'amount'            => $amount,
        'currency'          => 'USD',
        'status'            => 'pending',
        'method'            => $method ? $method['name'] : 'manual',
        'payment_method_id' => $methodId ?: null,
        'receipt_image'     => $receiptFile,
        'created_at'        => date('Y-m-d H:i:s'),
    ]);

    flash('Deposit request submitted! Admin will approve after verifying your receipt.');
    redirect(SITE_URL.'/wallet.php');
}

if ($action === 'withdraw') {
    $balance = getWalletBalance($user['id']);
    if ($amount > $balance) { flash('Insufficient balance','error'); redirect(SITE_URL.'/wallet.php'); }
    DB::insert('transactions', [
        'user_id'    => $user['id'],
        'type'       => 'withdrawal',
        'amount'     => $amount,
        'currency'   => 'USD',
        'status'     => 'pending',
        'method'     => $_POST['method'] ?? 'crypto',
        'notes'      => $_POST['wallet_address'] ?? '',
        'created_at' => date('Y-m-d H:i:s'),
    ]);
    DB::query("UPDATE wallets SET balance=balance-?, locked_balance=locked_balance+? WHERE user_id=? AND currency='USD'",
        [$amount, $amount, $user['id']]);
    flash('Withdrawal request submitted!');
    redirect(SITE_URL.'/wallet.php');
}

redirect(SITE_URL.'/wallet.php');
