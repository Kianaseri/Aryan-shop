<?php

require __DIR__ . '/../cors.php';
require __DIR__ . '/../db.php';
require __DIR__ . '/../auth.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['error' => 'method not allowed'], 405);
}

require_admin($pdo);

$input = read_json();
$image = basename(trim((string) ($input['image'] ?? '')));

if ($image === '' || !preg_match('/^[a-f0-9]{32}\.jpg$/', $image)) {
    json_response(['error' => 'invalid image'], 422);
}

$imagePath = __DIR__ . '/../uploads/' . $image;
if (!is_file($imagePath)) {
    json_response(['error' => 'image not found'], 404);
}

try {
    $pdo->beginTransaction();

    // Serialize banner additions so concurrent requests cannot exceed the limit.
    $lock = $pdo->query("SELECT GET_LOCK('aryan_banners_write', 5)")->fetchColumn();
    if ((int) $lock !== 1) {
        $pdo->rollBack();
        json_response(['error' => 'could not lock banners'], 503);
    }
    $count = (int) $pdo->query('SELECT COUNT(*) FROM banners')->fetchColumn();

    if ($count >= 5) {
        $pdo->rollBack();
        $pdo->query("SELECT RELEASE_LOCK('aryan_banners_write')");
        if (is_file($imagePath)) {
            @unlink($imagePath);
        }
        json_response(['error' => 'banner limit reached'], 409);
    }

    $stmt = $pdo->prepare(
        'INSERT INTO banners (image, sort_order) VALUES (:image, :sort_order)'
    );
    $stmt->execute(['image' => $image, 'sort_order' => $count]);
    $id = (int) $pdo->lastInsertId();

    $pdo->commit();
    $pdo->query("SELECT RELEASE_LOCK('aryan_banners_write')");
} catch (Throwable $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    $pdo->query("SELECT RELEASE_LOCK('aryan_banners_write')");
    error_log($e->getMessage());
    json_response(['error' => 'server error'], 500);
}

json_response(['id' => $id, 'image' => $image], 201);
