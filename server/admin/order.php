<?php

require __DIR__ . '/../cors.php';
require __DIR__ . '/../db.php';
require __DIR__ . '/../auth.php';
require __DIR__ . '/status_flow.php';

require_admin($pdo);

$code = strtoupper(trim((string) ($_GET['code'] ?? '')));

if ($code === '') {
    json_response(['error' => 'code is required'], 400);
}

$stmt = $pdo->prepare(
    'SELECT id, public_code, status, customer_name, customer_phone,
            province, city, address, postal_code, note,
            subtotal, shipping_cost, total, created_at
     FROM orders
     WHERE public_code = :code'
);
$stmt->execute(['code' => $code]);
$order = $stmt->fetch();

if (!$order) {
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

unset($order['id']);
$order['items'] = $items;
$order['allowed_next'] = allowed_next_statuses($order['status']);

json_response(['order' => $order]);