<?php
require __DIR__ . '/../cors.php';
require __DIR__ . '/../db.php';
require __DIR__ . '/../auth.php';
require_admin($pdo);

$sales = $pdo->query("SELECT COALESCE(SUM(total), 0) FROM orders WHERE status IN ('paid','processing','shipped','delivered')")->fetchColumn();
$orderCount = (int) $pdo->query('SELECT COUNT(*) FROM orders')->fetchColumn();
$activeProducts = (int) $pdo->query('SELECT COUNT(*) FROM products WHERE is_active = 1')->fetchColumn();
$delivered = (int) $pdo->query("SELECT COUNT(*) FROM orders WHERE status = 'delivered'")->fetchColumn();
$recent = $pdo->query('SELECT public_code, customer_name, status, total, created_at FROM orders ORDER BY created_at DESC, id DESC LIMIT 8')->fetchAll();
$best = $pdo->query("SELECT i.product_name, SUM(i.quantity) AS quantity, SUM(i.quantity * i.unit_price) AS revenue FROM order_items i JOIN orders o ON o.id = i.order_id WHERE o.status IN ('paid','processing','shipped','delivered') GROUP BY i.product_name ORDER BY quantity DESC, revenue DESC LIMIT 5")->fetchAll();
$daily = $pdo->query("SELECT DATE(created_at) AS day, SUM(total) AS revenue, COUNT(*) AS orders_count FROM orders WHERE status IN ('paid','processing','shipped','delivered') AND created_at >= DATE_SUB(CURDATE(), INTERVAL 13 DAY) GROUP BY DATE(created_at) ORDER BY day")->fetchAll();
json_response(['summary'=>['sales'=>(int)$sales,'orders'=>$orderCount,'active_products'=>$activeProducts,'delivered'=>$delivered], 'recent_orders'=>$recent,'best_sellers'=>$best,'daily_sales'=>$daily]);
