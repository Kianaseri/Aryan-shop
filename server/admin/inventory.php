<?php
require __DIR__ . '/../cors.php'; require __DIR__ . '/../db.php'; require __DIR__ . '/../auth.php'; require_admin($pdo);
$q = trim((string)($_GET['q'] ?? ''));
$where = ''; $params = [];
if ($q !== '') { $where = ' WHERE p.name LIKE :q1 OR v.color_name LIKE :q2 OR v.size LIKE :q3';
    $like = '%' . addcslashes($q, '%_\\') . '%';
    $params = ['q1' => $like, 'q2' => $like, 'q3' => $like]; }
$sql = 'SELECT v.id, p.id AS product_id, p.name AS product_name, p.image AS product_image, p.is_active, v.size, v.color_name, v.color_hex, v.image AS variant_image, v.stock FROM product_variants v JOIN products p ON p.id=v.product_id' . $where . ' ORDER BY p.name, v.color_name, v.size';
$stmt=$pdo->prepare($sql); $stmt->execute($params); $items=$stmt->fetchAll();
$summary = $pdo->query('SELECT COUNT(*) AS variants, COALESCE(SUM(stock), 0) AS stock, SUM(CASE WHEN stock BETWEEN 1 AND 5 THEN 1 ELSE 0 END) AS low_stock, SUM(CASE WHEN stock = 0 THEN 1 ELSE 0 END) AS out_of_stock FROM product_variants')->fetch();
json_response(['items'=>$items,'summary'=>$summary]);
