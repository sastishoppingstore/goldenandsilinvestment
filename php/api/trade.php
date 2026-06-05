<?php
require_once __DIR__ . '/../config.php';
require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/../auth.php';
require_once __DIR__ . '/../functions.php';

Auth::requireLogin();
$user   = Auth::user();
$symbol = $_POST['symbol'] ?? '';
$type   = $_POST['type'] === 'sell' ? 'sell' : 'buy';
$amount = (float)($_POST['amount'] ?? 0);

if ($amount <= 0 || !$symbol) { flash('Invalid order','error'); redirect(SITE_URL.'/trade.php'); }

$balance = getWalletBalance($user['id']);
if ($amount > $balance) { flash('Insufficient balance','error'); redirect(SITE_URL.'/trade.php?symbol='.urlencode($symbol)); }

$market = DB::fetch("SELECT * FROM markets WHERE symbol=?", [$symbol]);
$price  = $market ? (float)($type==='buy' ? $market['ask'] : $market['bid']) : 0;

DB::insert('orders', [
    'user_id'    => $user['id'],
    'symbol'     => $symbol,
    'type'       => $type,
    'order_type' => 'market',
    'amount'     => $amount,
    'price'      => $price,
    'stop_loss'  => $_POST['stop_loss'] ?: null,
    'take_profit'=> $_POST['take_profit'] ?: null,
    'leverage'   => (int)($_POST['leverage'] ?? 1),
    'status'     => 'open',
    'opened_at'  => date('Y-m-d H:i:s'),
    'created_at' => date('Y-m-d H:i:s'),
]);

flash("Order placed: $type $symbol @ ".number_format($price,5));
redirect(SITE_URL.'/orders.php');
