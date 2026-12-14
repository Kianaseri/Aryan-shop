<?php

require __DIR__ . '/cors.php';
require __DIR__ . '/db.php';

header('Content-Type: application/json; charset=utf-8');

$stmt = $pdo->query('SELECT id, name, slug, image FROM categories ORDER BY id');

echo json_encode($stmt->fetchAll(), JSON_UNESCAPED_UNICODE);