<?php

require __DIR__ . '/../cors.php';
require __DIR__ . '/../db.php';
require __DIR__ . '/../auth.php';

require_admin($pdo);

$where = [];
$params = [];

$q = trim((string) ($_GET['q'] ?? ''));
if ($q !== '') {
    $like = '%' . addcslashes($q, '%_\\') . '%';
    $where[] = '(p.name LIKE :q1 OR p.slug LIKE :q2)';
    $params['q1'] = $like;
    $params['q2'] = $like;
}

$whereSql = $where ? ' WHERE ' . implode(' AND ', $where) : '';
$fromSql = ' FROM products p JOIN categories c ON c.id = p.category_id';

$countStmt = $pdo->prepare('SELECT COUNT(*)' . $fromSql . $whereSql);
$countStmt->execute($params);
$total = (int) $countStmt->fetchColumn();

$perPage = 20;
$totalPages = max(1, (int) ceil($total / $perPage));
$page = min(max(1, (int) ($_GET['page'] ?? 1)), $totalPages);
$offset = ($page - 1) * $perPage;

$stmt = $pdo->prepare(
    'SELECT p.id, p.name, p.slug, p.price, p.image, p.is_active,
            c.name AS category_name,
            (SELECT COALESCE(SUM(v.stock), 0)
             FROM product_variants v WHERE v.product_id = p.id) AS stock,
            (SELECT COUNT(*)
             FROM product_variants v WHERE v.product_id = p.id) AS variants_count'
    . $fromSql . $whereSql
    . ' ORDER BY p.id DESC'
    . ' LIMIT ' . $perPage . ' OFFSET ' . $offset
);
$stmt->execute($params);

json_response([
    'items' => $stmt->fetchAll(),
    'total' => $total,
    'page' => $page,
    'perPage' => $perPage,
    'totalPages' => $totalPages,
]);