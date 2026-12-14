<?php

require __DIR__ . '/../cors.php';
require __DIR__ . '/../db.php';
require __DIR__ . '/../auth.php';

require_admin($pdo);

$stmt = $pdo->query(
    'SELECT c.id, c.name, c.slug, c.image,
            (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id) AS products_count
     FROM categories c
     ORDER BY c.id'
);

json_response(['items' => $stmt->fetchAll()]);