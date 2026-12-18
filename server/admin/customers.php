<?php
require __DIR__ . '/../cors.php';
require __DIR__ . '/../db.php';
require __DIR__ . '/../auth.php';
require_admin($pdo);

$q = trim((string) ($_GET['q'] ?? ''));
$sql = "SELECT * FROM (
    SELECT u.phone, u.full_name, COALESCE(o.orders_count, 0) AS orders_count,
           COALESCE(o.total_spent, 0) AS total_spent, o.last_order
    FROM users u
    LEFT JOIN (
        SELECT customer_phone, COUNT(*) AS orders_count,
               SUM(CASE WHEN status IN ('paid','processing','shipped','delivered') THEN total ELSE 0 END) AS total_spent,
               MAX(created_at) AS last_order
        FROM orders GROUP BY customer_phone
    ) o ON o.customer_phone = u.phone
    WHERE u.role = 'customer'
    UNION ALL
    SELECT o.customer_phone AS phone, MAX(o.customer_name) AS full_name,
           COUNT(*) AS orders_count,
           SUM(CASE WHEN o.status IN ('paid','processing','shipped','delivered') THEN o.total ELSE 0 END) AS total_spent,
           MAX(o.created_at) AS last_order
    FROM orders o
    LEFT JOIN users u ON u.phone = o.customer_phone
    WHERE u.id IS NULL
    GROUP BY o.customer_phone
) customers";
$params = [];
if ($q !== '') {
    $sql .= ' WHERE full_name LIKE :q1 OR phone LIKE :q2';
    $like = '%' . addcslashes(normalize_digits($q), '%_\\') . '%';
    $params = ['q1' => $like, 'q2' => $like];
}
$sql .= ' ORDER BY last_order DESC, full_name ASC';
$stmt = $pdo->prepare($sql);
$stmt->execute($params);
$items = $stmt->fetchAll();
json_response(['items' => $items, 'total' => count($items)]);
