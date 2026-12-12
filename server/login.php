<?php

require __DIR__ . '/cors.php';
require __DIR__ . '/db.php';
require __DIR__ . '/auth.php';
require __DIR__ . '/rate_limit.php';

const DUMMY_HASH = '$2y$10$abcdefghijklmnopqrstuuq6xOcZ29VNUsL7sDt1aVrJ5.9jEtFIO';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['error' => 'method not allowed'], 405);
}

$input = read_json();
$phone = normalize_digits(trim((string) ($input['phone'] ?? '')));
$password = (string) ($input['password'] ?? '');

if ($phone === '' || strlen($phone) > 20 || $password === '' || strlen($password) > 72) {
    json_response(['error' => 'شماره‌ی موبایل یا رمز عبور اشتباه است'], 401);
}

if (login_is_blocked($pdo, $phone)) {
    json_response(
        ['error' => 'تلاش‌های ناموفق زیاد بود. لطفاً ۱۵ دقیقه دیگر دوباره تلاش کنید.'],
        429
    );
}

$stmt = $pdo->prepare('SELECT id, password_hash FROM users WHERE phone = :phone');
$stmt->execute(['phone' => $phone]);
$row = $stmt->fetch();

$isValid = password_verify($password, $row['password_hash'] ?? DUMMY_HASH);

if (!$row || !$isValid) {
    record_failed_login($pdo, $phone);
    json_response(['error' => 'شماره‌ی موبایل یا رمز عبور اشتباه است'], 401);
}

clear_failed_logins($pdo, $phone);

start_session();
session_regenerate_id(true);
$_SESSION['user_id'] = (int) $row['id'];

json_response(['user' => current_user($pdo)]);