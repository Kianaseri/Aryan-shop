<?php

require __DIR__ . '/cors.php';
require __DIR__ . '/db.php';
require __DIR__ . '/auth.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['error' => 'method not allowed'], 405);
}

$input = read_json();
$fullName = trim((string) ($input['full_name'] ?? ''));
$phone = normalize_digits(trim((string) ($input['phone'] ?? '')));
$email = strtolower(trim((string) ($input['email'] ?? '')));
$password = (string) ($input['password'] ?? '');

$errors = [];

if (mb_strlen($fullName) < 3 || mb_strlen($fullName) > 100) {
    $errors['full_name'] = 'نام و نام خانوادگی باید بین ۳ تا ۱۰۰ حرف باشد';
}

if (!preg_match('/^09\d{9}$/D', $phone)) {
    $errors['phone'] = 'شماره‌ی موبایل معتبر نیست (مثال: ۰۹۱۲۳۴۵۶۷۸۹)';
}

if ($email !== '' && (strlen($email) > 190 || !filter_var($email, FILTER_VALIDATE_EMAIL))) {
    $errors['email'] = 'ایمیل معتبر نیست';
}

if (strlen($password) < 8 || strlen($password) > 72) {
    $errors['password'] = 'رمز عبور باید بین ۸ تا ۷۲ کاراکتر باشد';
}

if ($errors) {
    json_response(['errors' => $errors], 422);
}

try {
    $stmt = $pdo->prepare(
        'INSERT INTO users (full_name, phone, email, password_hash)
         VALUES (:full_name, :phone, :email, :password_hash)'
    );
    $stmt->execute([
        'full_name' => $fullName,
        'phone' => $phone,
        'email' => $email !== '' ? $email : null,
        'password_hash' => password_hash($password, PASSWORD_DEFAULT),
    ]);
} catch (PDOException $e) {
    if ($e->getCode() === '23000') {
        preg_match("/for key '([^']+)'/", $e->getMessage(), $match);
        $key = $match[1] ?? '';

        if (str_contains($key, 'phone')) {
            json_response(['errors' => ['phone' => 'این شماره‌ی موبایل قبلاً ثبت شده است']], 409);
        }

        json_response(['errors' => ['email' => 'این ایمیل قبلاً ثبت شده است']], 409);
    }

    error_log($e->getMessage());
    json_response(['error' => 'server error'], 500);
}

start_session();
session_regenerate_id(true);
$_SESSION['user_id'] = (int) $pdo->lastInsertId();

json_response(['user' => current_user($pdo)], 201);