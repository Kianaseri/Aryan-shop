<?php

require __DIR__ . '/cors.php';
require __DIR__ . '/db.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

$stmt = $pdo->query(
    'SELECT id, image FROM banners ORDER BY sort_order ASC, id ASC'
);

echo json_encode(['items' => $stmt->fetchAll()], JSON_UNESCAPED_UNICODE);
