<?php
require __DIR__ . '/../cors.php'; require __DIR__ . '/../db.php'; require __DIR__ . '/../auth.php'; require_admin($pdo);
$start=trim((string)($_GET['start']??'')); $end=trim((string)($_GET['end']??''));
$valid='/^\d{4}-\d{2}-\d{2}$/D';
if (!preg_match($valid, $start) || !preg_match($valid, $end) || $start > $end) {
    json_response(['error' => 'بازه تاریخی معتبر نیست'], 422);
}
$startDate = DateTime::createFromFormat('!Y-m-d', $start);
$endDate = DateTime::createFromFormat('!Y-m-d', $end);
if (!$startDate || !$endDate || $startDate->format('Y-m-d') !== $start || $endDate->format('Y-m-d') !== $end) {
    json_response(['error' => 'تاریخ انتخاب‌شده معتبر نیست'], 422);
}
$params=['start'=>$start.' 00:00:00','end'=>$end.' 23:59:59'];
$summary=$pdo->prepare("SELECT COUNT(*) AS orders_count, SUM(CASE WHEN status IN ('paid','processing','shipped','delivered') THEN 1 ELSE 0 END) AS confirmed_orders, COALESCE(SUM(CASE WHEN status IN ('paid','processing','shipped','delivered') THEN total ELSE 0 END),0) AS sales, COALESCE(SUM(CASE WHEN status='delivered' THEN 1 ELSE 0 END),0) AS delivered, COALESCE(SUM(CASE WHEN status='cancelled' THEN 1 ELSE 0 END),0) AS cancelled FROM orders WHERE created_at BETWEEN :start AND :end");$summary->execute($params);
$daily=$pdo->prepare("SELECT DATE(created_at) AS day, COUNT(*) AS orders_count, SUM(CASE WHEN status IN ('paid','processing','shipped','delivered') THEN total ELSE 0 END) AS sales FROM orders WHERE created_at BETWEEN :start AND :end GROUP BY DATE(created_at) ORDER BY day");$daily->execute($params);
$products=$pdo->prepare("SELECT i.product_name, SUM(i.quantity) AS quantity, SUM(i.quantity*i.unit_price) AS revenue FROM order_items i JOIN orders o ON o.id=i.order_id WHERE o.created_at BETWEEN :start AND :end AND o.status IN ('paid','processing','shipped','delivered') GROUP BY i.product_name ORDER BY quantity DESC LIMIT 10");$products->execute($params);
json_response(['summary'=>$summary->fetch(),'daily'=>$daily->fetchAll(),'top_products'=>$products->fetchAll(),'start'=>$start,'end'=>$end]);
