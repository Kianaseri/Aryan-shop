<?php

require __DIR__ . '/../cors.php';
require __DIR__ . '/../db.php';
require __DIR__ . '/../auth.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['error' => 'method not allowed'], 405);
}

require_admin($pdo);

$input = read_json();
$id = (int) ($input['id'] ?? 0);

if ($id < 1) {
    json_response(['error' => 'id is required'], 400);
}

try {
    $pdo->beginTransaction();

    $check = $pdo->prepare('SELECT id, image FROM categories WHERE id = :id FOR UPDATE');
    $check->execute(['id' => $id]);

    $category = $check->fetch();

    if (!$category) {
        $pdo->rollBack();
        json_response(['error' => 'category not found'], 404);
    }

    $countStmt = $pdo->prepare(
        'SELECT COUNT(*) FROM products WHERE category_id = :id'
    );
    $countStmt->execute(['id' => $id]);

    if ((int) $countStmt->fetchColumn() > 0) {
        $pdo->rollBack();
        json_response(['error' => 'category has products'], 409);
    }

    $deleteStmt = $pdo->prepare('DELETE FROM categories WHERE id = :id');
    $deleteStmt->execute(['id' => $id]);

    $pdo->commit();

    if (!empty($category['image']) && preg_match('/^[a-f0-9]{32}\\.jpg$/D', $category['image'])) {
        $imagePath = __DIR__ . '/../uploads/' . $category['image'];
        if (is_file($imagePath)) {
            @unlink($imagePath);
        }
    }
} catch (PDOException $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    if ($e->getCode() === '23000') {
        json_response(['error' => 'category has products'], 409);
    }

    error_log($e->getMessage());
    json_response(['error' => 'server error'], 500);
} catch (Throwable $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    error_log($e->getMessage());
    json_response(['error' => 'server error'], 500);
}

json_response(['ok' => true]);