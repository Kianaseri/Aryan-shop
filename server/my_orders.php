<?php

require __DIR__ . '/cors.php';
require __DIR__ . '/db.php';
require __DIR__ . '/auth.php';

$user = current_user($pdo);

if (!$user) {
    json_response(['error' => 'unauthorized'], 401);
}

$stmt = $pdo->prepare(
    'SELECT o.public_code, o.status, o.total, o.created_at,
            (SELECT COALESCE(SUM(i.quantity), 0)
             FROM order_items i WHERE i.order_id = o.id) AS items_count
     FROM orders o
     WHERE o.user_id = :user_id
     ORDER BY o.created_at DESC, o.id DESC
     LIMIT 50'
);
$stmt->execute(['user_id' => $user['id']]);

json_response(['items' => $stmt->fetchAll()]);