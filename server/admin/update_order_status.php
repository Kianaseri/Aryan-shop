<?php

require __DIR__ . '/../cors.php';
require __DIR__ . '/../db.php';
require __DIR__ . '/../auth.php';
require __DIR__ . '/status_flow.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['error' => 'method not allowed'], 405);
}

require_admin($pdo);

$input = read_json();
$code = strtoupper(trim((string) ($input['code'] ?? '')));
$newStatus = (string) ($input['status'] ?? '');

try {
    $pdo->beginTransaction();

    $stmt = $pdo->prepare(
        'SELECT id, status FROM orders WHERE public_code = :code FOR UPDATE'
    );
    $stmt->execute(['code' => $code]);
    $order = $stmt->fetch();

    if (!$order) {
        $pdo->rollBack();
        json_response(['error' => 'order not found'], 404);
    }

    if (!in_array($newStatus, allowed_next_statuses($order['status']), true)) {
        $pdo->rollBack();
        json_response(['error' => 'invalid status change'], 422);
    }

    if ($newStatus === 'cancelled') {
        $itemsStmt = $pdo->prepare(
            'SELECT variant_id, quantity
             FROM order_items
             WHERE order_id = :order_id AND variant_id IS NOT NULL
             ORDER BY variant_id'
        );
        $itemsStmt->execute(['order_id' => $order['id']]);

        $restoreStmt = $pdo->prepare(
            'UPDATE product_variants
             SET stock = stock + :quantity
             WHERE id = :id'
        );

        foreach ($itemsStmt->fetchAll() as $item) {
            $restoreStmt->execute([
                'quantity' => (int) $item['quantity'],
                'id' => (int) $item['variant_id'],
            ]);
        }
    }

    $updateStmt = $pdo->prepare('UPDATE orders SET status = :status WHERE id = :id');
    $updateStmt->execute(['status' => $newStatus, 'id' => $order['id']]);

    $pdo->commit();
} catch (Throwable $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    error_log($e->getMessage());
    json_response(['error' => 'server error'], 500);
}

json_response([
    'status' => $newStatus,
    'allowed_next' => allowed_next_statuses($newStatus),
]);