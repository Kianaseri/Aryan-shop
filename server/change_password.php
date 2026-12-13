<?php

require __DIR__ . '/cors.php';
require __DIR__ . '/db.php';
require __DIR__ . '/auth.php';
require __DIR__ . '/rate_limit.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['error' => 'method not allowed'], 405);
}

$user = current_user($pdo);

if (!$user) {
    json_response(['error' => 'unauthorized'], 401);
}

$input = read_json();
$current = (string) ($input['current_password'] ?? '');
$new = (string) ($input['new_password'] ?? '');

$identifier = 'pw:' . $user['id'];

if (login_is_blocked($pdo, $identifier)) {
    json_response(
        ['error' => 'تلاش‌های ناموفق زیاد بود. لطفاً ۱۵ دقیقه دیگر دوباره تلاش کنید.'],
        429
    );
}

$errors = [];

if ($current === '') {
    $errors['current_password'] = 'رمز فعلی را وارد کنید';
}

if (strlen($new) < 8 || strlen($new) > 72) {
    $errors['new_password'] = 'رمز جدید باید بین ۸ تا ۷۲ کاراکتر باشد';
}

if ($errors) {
    json_response(['errors' => $errors], 422);
}

$stmt = $pdo->prepare('SELECT password_hash FROM users WHERE id = :id');
$stmt->execute(['id' => $user['id']]);
$hash = (string) $stmt->fetchColumn();

if (strlen($current) > 72 || !password_verify($current, $hash)) {
    record_failed_login($pdo, $identifier);
    json_response(['errors' => ['current_password' => 'رمز فعلی اشتباه است']], 422);
}

if (hash_equals($current, $new)) {
    json_response(
        ['errors' => ['new_password' => 'رمز جدید باید با رمز فعلی فرق داشته باشد']],
        422
    );
}

$update = $pdo->prepare('UPDATE users SET password_hash = :hash WHERE id = :id');
$update->execute([
    'hash' => password_hash($new, PASSWORD_DEFAULT),
    'id' => $user['id'],
]);

clear_failed_logins($pdo, $identifier);
session_regenerate_id(true);

json_response(['ok' => true]);