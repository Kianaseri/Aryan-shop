<?php

require __DIR__ . '/../cors.php';
require __DIR__ . '/../db.php';
require __DIR__ . '/../auth.php';

require_admin($pdo);

$allowedStatuses = [
    'pending_payment', 'paid', 'processing', 'shipped', 'delivered', 'cancelled',
];

$where = [];
$params = [];

$status = $_GET['status'] ?? '';
if (in_array($status, $allowedStatuses, true)) {
    $where[] = 'o.status = :status';
    $params['status'] = $status;
}

$q = trim((string) ($_GET['q'] ?? ''));
if ($q !== '') {
    $like = '%' . addcslashes(normalize_digits($q), '%_\\') . '%';
    $where[] = '(o.public_code LIKE :q1 OR o.customer_phone LIKE :q2 OR o.customer_name LIKE :q3)';
    $params['q1'] = $like;
    $params['q2'] = $like;
    $params['q3'] = $like;
}

$whereSql = $where ? ' WHERE ' . implode(' AND ', $where) : '';

$countStmt = $pdo->prepare('SELECT COUNT(*) FROM orders o' . $whereSql);
$countStmt->execute($params);
$total = (int) $countStmt->fetchColumn();

$perPage = 20;
$totalPages = max(1, (int) ceil($total / $perPage));
$page = min(max(1, (int) ($_GET['page'] ?? 1)), $totalPages);
$offset = ($page - 1) * $perPage;

$stmt = $pdo->prepare(
    'SELECT o.public_code, o.status, o.customer_name, o.customer_phone,
            o.total, o.created_at,
            (SELECT COALESCE(SUM(i.quantity), 0)
             FROM order_items i WHERE i.order_id = o.id) AS items_count
     FROM orders o' . $whereSql
    . ' ORDER BY o.created_at DESC, o.id DESC'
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