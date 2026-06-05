<?php
require_once __DIR__ . '/db.php';

class Auth {
    public static function login(string $email, string $password): bool {
        $user = DB::fetch("SELECT * FROM users WHERE email=? AND status='active'", [$email]);
        if ($user && password_verify($password, $user['password'])) {
            $_SESSION['user_id']   = $user['id'];
            $_SESSION['user_role'] = $user['role'];
            DB::update('users', ['last_login_at'=>date('Y-m-d H:i:s'),'last_login_ip'=>$_SERVER['REMOTE_ADDR']??''], 'id=?', [$user['id']]);
            return true;
        }
        return false;
    }

    public static function register(string $name, string $email, string $password, string $refCode = ''): int {
        if (DB::fetch("SELECT id FROM users WHERE email=?", [$email])) return 0;

        $referrer = $refCode ? DB::fetch("SELECT id FROM users WHERE referral_code=?", [$refCode]) : null;
        $myCode   = 'REF' . strtoupper(substr(md5($email . time()), 0, 7));

        $id = DB::insert('users', [
            'name'          => $name,
            'email'         => $email,
            'password'      => password_hash($password, PASSWORD_BCRYPT),
            'role'          => 'user',
            'status'        => 'active',
            'kyc_status'    => 'pending',
            'membership_tier'=> 'none',
            'referral_code' => $myCode,
            'referred_by'   => $referrer ? $referrer['id'] : null,
            'created_at'    => date('Y-m-d H:i:s'),
        ]);

        if ($id) {
            // Create wallet
            DB::insert('wallets', ['user_id'=>$id,'currency'=>'USD','balance'=>0,'locked_balance'=>0,'created_at'=>date('Y-m-d H:i:s')]);

            // Referral: invite bonus to referrer
            if ($referrer) {
                DB::insert('referrals', ['referrer_id'=>$referrer['id'],'referred_id'=>$id,'invite_bonus_paid'=>0,'deposit_bonus_paid'=>0,'created_at'=>date('Y-m-d H:i:s')]);

                $inviteBonus = (float)(DB::fetch("SELECT value FROM system_settings WHERE `key`='referral_invite_bonus'")['value'] ?? 5);
                if ($inviteBonus > 0) {
                    DB::query("UPDATE wallets SET balance=balance+? WHERE user_id=? AND currency='USD'", [$inviteBonus, $referrer['id']]);
                    DB::insert('transactions', ['user_id'=>$referrer['id'],'type'=>'bonus','amount'=>$inviteBonus,'currency'=>'USD','status'=>'completed','notes'=>'Referral invite bonus','created_at'=>date('Y-m-d H:i:s')]);
                    DB::update('referrals', ['invite_bonus_paid'=>1], 'referrer_id=? AND referred_id=?', [$referrer['id'],$id]);
                }
            }
        }
        return $id;
    }

    public static function logout(): void {
        session_destroy();
        session_start();
    }

    public static function user(): ?array {
        if (!isset($_SESSION['user_id'])) return null;
        return DB::fetch("SELECT * FROM users WHERE id=?", [$_SESSION['user_id']]);
    }

    public static function check(): bool { return isset($_SESSION['user_id']); }
    public static function isAdmin(): bool { return ($_SESSION['user_role']??'') === 'admin'; }

    public static function requireLogin(): void {
        if (!self::check()) { header('Location: '.SITE_URL.'/login.php'); exit; }
    }
    public static function requireAdmin(): void {
        if (!self::check()) {
            header('Location: ' . SITE_URL . '/admin/login.php');
            exit;
        }
        if (!self::isAdmin()) {
            header('Location: ' . SITE_URL . '/admin/login.php');
            exit;
        }
    }
}
