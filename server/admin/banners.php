<?php

require __DIR__ . '/../cors.php';
require __DIR__ . '/../db.php';
require __DIR__ . '/../auth.php';

require_admin($pdo);

$stmt = $pdo->query(
    'SELECT id, image, sort_order, created_at
     FROM banners
     ORDER BY sort_order ASC, id ASC'
);

json_response(['items' => $stmt->fetchAll()]);
