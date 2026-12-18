<?php

require __DIR__ . '/../cors.php';
require __DIR__ . '/../db.php';
require __DIR__ . '/../auth.php';

require_admin($pdo);

$id = (int) ($_GET['id'] ?? 0);

if ($id < 1) {
    json_response(['error' => 'id is required'], 400);
}

$stmt = $pdo->prepare(
    'SELECT id, category_id, name, slug, description, price, image, is_active
     FROM products
     WHERE id = :id'
);
$stmt->execute(['id' => $id]);
$product = $stmt->fetch();

if (!$product) {
    json_response(['error' => 'product not found'], 404);
}

$variantStmt = $pdo->prepare(
    'SELECT id, size, color_name, color_hex, image, stock
     FROM product_variants
     WHERE product_id = :product_id
     ORDER BY id'
);
$variantStmt->execute(['product_id' => $id]);

$product['variants'] = $variantStmt->fetchAll();

json_response(['product' => $product]);