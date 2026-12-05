<?php

require __DIR__ . '/cors.php';
require __DIR__ . '/db.php';

header('Content-Type: application/json; charset=utf-8');

$sortOptions = [
    'newest' => 'p.created_at DESC, p.id DESC',
    'price_asc' => 'p.price ASC, p.id ASC',
    'price_desc' => 'p.price DESC, p.id DESC',
];

$sort = $_GET['sort'] ?? 'newest';
$orderBy = $sortOptions[$sort] ?? $sortOptions['newest'];

$sql = 'SELECT p.id, p.category_id, p.name, p.slug, p.description,
               p.price, p.stock, p.image, p.created_at
        FROM products p';
$params = [];

$category = $_GET['category'] ?? '';
if ($category !== '') {
    $sql .= ' JOIN categories c ON c.id = p.category_id
              WHERE c.slug = :category';
    $params['category'] = $category;
}

$sql .= ' ORDER BY ' . $orderBy;
$limit = (int) ($_GET['limit'] ?? 0);
if ($limit > 0) {
    $sql .= ' LIMIT ' . min($limit, 50);
}
$stmt = $pdo->prepare($sql);
$stmt->execute($params);

echo json_encode($stmt->fetchAll(), JSON_UNESCAPED_UNICODE);