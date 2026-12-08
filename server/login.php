<?php

require __DIR__ . '/cors.php';
require __DIR__ . '/db.php';
require __DIR__ . '/auth.php';

const DUMMY_HASH = '$2y$10$abcdefghijklmnopqrstuuq6xOcZ29VNUsL7sDt1aVrJ5.9jEtFIO';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['error' => 'method not allowed'], 405);
}

$input = read_json();
$email = strtolower(trim((string) ($input['email'] ?? '')));
$password = (string) ($input['password'] ?? '');

if ($email === '' || $password === '' || strlen($password) > 72) {
    json_response(['error' => 'ایمیل یا رمز عبور اشتباه است'], 401);
}

$stmt = $pdo->prepare('SELECT id, password_hash FROM users WHERE email = :email');
$stmt->execute(['email' => $email]);
$row = $stmt->fetch();

$isValid = password_verify($password, $row['password_hash'] ?? DUMMY_HASH);

if (!$row || !$isValid) {
    json_response(['error' => 'ایمیل یا رمز عبور اشتباه است'], 401);
}

start_session();
session_regenerate_id(true);
$_SESSION['user_id'] = (int) $row['id'];

json_response(['user' => current_user($pdo)]);