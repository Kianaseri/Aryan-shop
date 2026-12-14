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
$imageProvided = array_key_exists('image', $input);
$image = $imageProvided ? trim((string) ($input['image'] ?? '')) : null;

$errors = [];

if (mb_strlen($name) < 2 || mb_strlen($name) > 100) {
    $errors['name'] = 'نام دسته باید بین ۲ تا ۱۰۰ حرف باشد';
}

if (strlen($slug) > 100 || !preg_match('/^[a-z0-9]+(?:-[a-z0-9]+)*$/D', $slug)) {
    $errors['slug'] = 'نامک باید انگلیسی و با خط تیره باشد (مثال: women-bag)';
}

if ($imageProvided && $image !== '' && !preg_match('/^[a-f0-9]{32}\.jpg$/D', $image)) {
    $errors['image'] = 'تصویر انتخاب‌شده معتبر نیست';
}

if ($errors) {
    json_response(['errors' => $errors], 422);
}

$uploadsDir = __DIR__ . '/../uploads';

if ($imageProvided && $image !== '' && !is_file($uploadsDir . '/' . $image)) {
    json_response(['errors' => ['image' => 'فایل تصویر پیدا نشد']], 422);
}

$oldImage = null;

try {
    if ($id > 0) {
        $check = $pdo->prepare('SELECT id, image FROM categories WHERE id = :id');
        $check->execute(['id' => $id]);
        $existing = $check->fetch();

        if (!$existing) {
            json_response(['error' => 'category not found'], 404);
        }

        $oldImage = $existing['image'];

        if (!$imageProvided) {
            $image = $oldImage;
        } elseif ($image === '') {
            $image = null;
        }

        $stmt = $pdo->prepare(
            'UPDATE categories SET name = :name, slug = :slug, image = :image WHERE id = :id'
        );
        $stmt->execute([
            'name' => $name,
            'slug' => $slug,
            'image' => $image,
            'id' => $id,
        ]);
    } else {
        $image = ($imageProvided && $image !== '') ? $image : null;

        $stmt = $pdo->prepare(
            'INSERT INTO categories (name, slug, image) VALUES (:name, :slug, :image)'
        );
        $stmt->execute(['name' => $name, 'slug' => $slug, 'image' => $image]);
        $id = (int) $pdo->lastInsertId();
    }
} catch (PDOException $e) {
    if ($e->getCode() === '23000') {
        json_response(['errors' => ['slug' => 'این نامک قبلاً استفاده شده است']], 409);
    }

    error_log($e->getMessage());
    json_response(['error' => 'server error'], 500);
}

if ($oldImage && $oldImage !== $image && preg_match('/^[a-f0-9]{32}\.jpg$/D', $oldImage)) {
    $oldImagePath = $uploadsDir . '/' . $oldImage;
    if (is_file($oldImagePath)) {
        @unlink($oldImagePath);
    }
}

json_response([
    'category' => [
        'id' => $id,
        'name' => $name,
        'slug' => $slug,
        'image' => $image,
    ],
]);
