<?php

$config = require __DIR__ . '/config.php';
$allowedOrigin = $config['allowed_origin'] ?? '';

header('Access-Control-Allow-Origin: ' . $allowedOrigin);
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Vary: Origin');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';

if ($_SERVER['REQUEST_METHOD'] !== 'GET' && $origin !== '' && $origin !== $allowedOrigin) {
    http_response_code(403);
    echo json_encode(['error' => 'forbidden origin']);
    exit;
}