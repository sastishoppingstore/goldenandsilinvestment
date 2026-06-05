<?php
require_once __DIR__ . '/db.php';

function formatMoney(float $amount, string $currency = 'USD'): string {
    return '$' . number_format($amount, 2);
}

function getWalletBalance(int $userId, string $currency = 'USD'): float {
    $w = DB::fetch("SELECT balance FROM wallets WHERE user_id = ? AND currency = ?", [$userId, $currency]);
    return $w ? (float)$w['balance'] : 0.0;
}

function getUserWallets(int $userId): array {
    return DB::fetchAll("SELECT * FROM wallets WHERE user_id = ?", [$userId]);
}

function getTransactions(int $userId, int $limit = 20): array {
    return DB::fetchAll("SELECT * FROM transactions WHERE user_id = ? ORDER BY created_at DESC LIMIT ?", [$userId, $limit]);
}

function getOrders(int $userId, int $limit = 20): array {
    return DB::fetchAll("SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC LIMIT ?", [$userId, $limit]);
}

function getPackages(): array {
    return DB::fetchAll("SELECT * FROM investment_packages WHERE is_active = 1 ORDER BY min_amount ASC");
}

function getMyInvestments(int $userId): array {
    return DB::fetchAll("SELECT i.*, p.name as package_name, p.daily_return_percent FROM investments i JOIN investment_packages p ON i.package_id = p.id WHERE i.user_id = ? ORDER BY i.created_at DESC", [$userId]);
}

function getMarkets(int $limit = 20): array {
    return DB::fetchAll("SELECT * FROM markets ORDER BY symbol ASC LIMIT ?", [$limit]);
}

function getSetting(string $key, string $default = ''): string {
    $s = DB::fetch("SELECT value FROM system_settings WHERE `key` = ?", [$key]);
    return $s ? $s['value'] : $default;
}

function statusBadge(string $status): string {
    $colors = [
        'active' => 'badge-success',
        'pending' => 'badge-warning',
        'completed' => 'badge-info',
        'rejected' => 'badge-danger',
        'suspended' => 'badge-danger',
        'approved' => 'badge-success',
        'verified' => 'badge-success',
        'open' => 'badge-info',
        'closed' => 'badge-secondary',
    ];
    $cls = $colors[$status] ?? 'badge-secondary';
    return "<span class=\"badge $cls\">$status</span>";
}

function tierColor(string $tier): string {
    return match($tier) {
        'bronze' => '#CD7F32',
        'silver' => '#C0C0C0',
        'gold' => '#D4AF37',
        'platinum' => '#E5E4E2',
        'diamond' => '#B9F2FF',
        default => '#6B7280',
    };
}

function jsonResponse(array $data, int $code = 200): void {
    http_response_code($code);
    header('Content-Type: application/json');
    echo json_encode($data);
    exit;
}

function redirect(string $url): void {
    header("Location: $url");
    exit;
}

function csrf(): string {
    if (empty($_SESSION['csrf'])) {
        $_SESSION['csrf'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf'];
}

function verifyCsrf(): bool {
    return isset($_POST['csrf']) && hash_equals($_SESSION['csrf'] ?? '', $_POST['csrf']);
}

function flash(string $msg, string $type = 'success'): void {
    $_SESSION['flash'] = ['msg' => $msg, 'type' => $type];
}

function getFlash(): ?array {
    $f = $_SESSION['flash'] ?? null;
    unset($_SESSION['flash']);
    return $f;
}
