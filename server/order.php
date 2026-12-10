<?php

require __DIR__ . '/cors.php';
require __DIR__ . '/db.php';
require __DIR__ . '/auth.php';

$code = strtoupper(trim((string) ($_GET['code'] ?? '')));
$phone = normalize_digits(trim((string) ($_GET['phone'] ?? '')));

if ($code === '') {
    json_response(['error' => 'code is required'], 400);
}

$stmt = $pdo->prepare(
    'SELECT id, user_id, public_code, status, customer_name, customer_phone,
            province, city, address, postal_code, note,
            subtotal, shipping_cost, total, created_at
     FROM orders
     WHERE public_code = :code'
);
$stmt->execute(['code' => $code]);
$order = $stmt->fetch();

$user = current_user($pdo);
$isOwner = $order && $user && $order['user_id'] !== null
    && (int) $order['user_id'] === (int) $user['id'];
$phoneMatches = $order && $phone !== ''
    && hash_equals($order['customer_phone'], $phone);

if (!$order || !($isOwner || $phoneMatches)) {
    json_response(['error' => 'order not found'], 404);
}

$itemStmt = $pdo->prepare(
    'SELECT product_name, size, color_name, unit_price, quantity
     FROM order_items
     WHERE order_id = :order_id
     ORDER BY id'
);
$itemStmt->execute(['order_id' => $order['id']]);

$items = $itemStmt->fetchAll();

unset($order['id'], $order['user_id']);
$order['items'] = $items;

json_response(['order' => $order]);