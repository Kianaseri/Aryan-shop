<?php

require __DIR__ . '/cors.php';
require __DIR__ . '/db.php';

header('Content-Type: application/json; charset=utf-8');

$slug = $_GET['slug'] ?? '';

if ($slug === '') {
    http_response_code(400);
    echo json_encode(['error' => 'slug is required']);
    exit;
}

$stmt = $pdo->prepare(
    'SELECT id, category_id, name, slug, description, price, image, created_at
     FROM products
     WHERE slug = :slug AND is_active = 1'
);
$stmt->execute(['slug' => $slug]);
$product = $stmt->fetch();

if (!$product) {
    http_response_code(404);
    echo json_encode(['error' => 'product not found']);
    exit;
}

$variantStmt = $pdo->prepare(
    'SELECT id, size, color_name, color_hex, stock
     FROM product_variants
     WHERE product_id = :product_id
     ORDER BY id'
);
$variantStmt->execute(['product_id' => $product['id']]);
$variants = $variantStmt->fetchAll();

$product['variants'] = $variants;
$product['stock'] = array_sum(array_column($variants, 'stock'));

echo json_encode($product, JSON_UNESCAPED_UNICODE);