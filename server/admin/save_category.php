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
$name = trim((string) ($input['name'] ?? ''));
$slug = strtolower(trim((string) ($input['slug'] ?? '')));

$errors = [];

if (mb_strlen($name) < 2 || mb_strlen($name) > 100) {
    $errors['name'] = 'نام دسته باید بین ۲ تا ۱۰۰ حرف باشد';
}

if (strlen($slug) > 100 || !preg_match('/^[a-z0-9]+(?:-[a-z0-9]+)*$/D', $slug)) {
    $errors['slug'] = 'نامک باید انگلیسی و با خط تیره باشد (مثال: women-bag)';
}

if ($errors) {
    json_response(['errors' => $errors], 422);
}

try {
    if ($id > 0) {
        $check = $pdo->prepare('SELECT id FROM categories WHERE id = :id');
        $check->execute(['id' => $id]);

        if (!$check->fetch()) {
            json_response(['error' => 'category not found'], 404);
        }

        $stmt = $pdo->prepare(
            'UPDATE categories SET name = :name, slug = :slug WHERE id = :id'
        );
        $stmt->execute(['name' => $name, 'slug' => $slug, 'id' => $id]);
    } else {
        $stmt = $pdo->prepare(
            'INSERT INTO categories (name, slug) VALUES (:name, :slug)'
        );
        $stmt->execute(['name' => $name, 'slug' => $slug]);
        $id = (int) $pdo->lastInsertId();
    }
} catch (PDOException $e) {
    if ($e->getCode() === '23000') {
        json_response(['errors' => ['slug' => 'این نامک قبلاً استفاده شده است']], 409);
    }

    error_log($e->getMessage());
    json_response(['error' => 'server error'], 500);
}

json_response(['category' => ['id' => $id, 'name' => $name, 'slug' => $slug]]);