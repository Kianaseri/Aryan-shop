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

$where = ['p.is_active = 1'];
$params = [];

$category = $_GET['category'] ?? '';
if ($category !== '') {
    $where[] = 'c.slug = :category';
    $params['category'] = $category;
}

$q = trim($_GET['q'] ?? '');
if ($q !== '') {
    $where[] = '(p.name LIKE :q1 OR p.description LIKE :q2)';
    $like = '%' . addcslashes($q, '%_\\') . '%';
    $params['q1'] = $like;
    $params['q2'] = $like;
}

$fromSql = ' FROM products p JOIN categories c ON c.id = p.category_id';
$whereSql = $where ? ' WHERE ' . implode(' AND ', $where) : '';

$countStmt = $pdo->prepare('SELECT COUNT(*)' . $fromSql . $whereSql);
$countStmt->execute($params);
$total = (int) $countStmt->fetchColumn();

$limit = (int) ($_GET['limit'] ?? 0);
$perPage = $limit > 0 ? min($limit, 50) : 12;
$totalPages = max(1, (int) ceil($total / $perPage));
$page = min(max(1, (int) ($_GET['page'] ?? 1)), $totalPages);
$offset = ($page - 1) * $perPage;

$sql = 'SELECT p.id, p.category_id, p.name, p.slug, p.description,
               p.price, p.image, p.created_at,
               (SELECT COALESCE(SUM(v.stock), 0)
                FROM product_variants v
                WHERE v.product_id = p.id) AS stock'
    . $fromSql . $whereSql
    . ' ORDER BY ' . $orderBy
    . ' LIMIT ' . $perPage . ' OFFSET ' . $offset;

$stmt = $pdo->prepare($sql);
$stmt->execute($params);

echo json_encode([
    'items' => $stmt->fetchAll(),
    'total' => $total,
    'page' => $page,
    'perPage' => $perPage,
    'totalPages' => $totalPages,
], JSON_UNESCAPED_UNICODE);