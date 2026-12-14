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
    $lock = $pdo->query("SELECT GET_LOCK('aryan_banners_write', 5)")->fetchColumn();
    if ((int) $lock !== 1) {
        $pdo->rollBack();
        json_response(['error' => 'could not lock banners'], 503);
    }
    $stmt = $pdo->prepare('SELECT id, image FROM banners WHERE id = :id FOR UPDATE');
    $stmt->execute(['id' => $id]);
    $banner = $stmt->fetch();

    if (!$banner) {
        $pdo->rollBack();
        $pdo->query("SELECT RELEASE_LOCK('aryan_banners_write')");
        json_response(['error' => 'banner not found'], 404);
    }

    $delete = $pdo->prepare('DELETE FROM banners WHERE id = :id');
    $delete->execute(['id' => $id]);
    $pdo->exec('UPDATE banners SET sort_order = sort_order + 10');
    $remaining = $pdo->query('SELECT id FROM banners ORDER BY sort_order ASC, id ASC')->fetchAll(PDO::FETCH_COLUMN);
    $reorder = $pdo->prepare('UPDATE banners SET sort_order = :sort_order WHERE id = :id');
    foreach ($remaining as $index => $bannerId) {
        $reorder->execute(['sort_order' => $index, 'id' => $bannerId]);
    }
    $pdo->commit();
    $pdo->query("SELECT RELEASE_LOCK('aryan_banners_write')");

    $imagePath = __DIR__ . '/../uploads/' . basename($banner['image']);
    if (is_file($imagePath) && preg_match('/^[a-f0-9]{32}\.jpg$/', $banner['image'])) {
        @unlink($imagePath);
    }
} catch (Throwable $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    $pdo->query("SELECT RELEASE_LOCK('aryan_banners_write')");
    error_log($e->getMessage());
    json_response(['error' => 'server error'], 500);
}

json_response(['ok' => true]);
