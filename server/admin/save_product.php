<?php

require __DIR__ . '/../cors.php';
require __DIR__ . '/../db.php';
require __DIR__ . '/../auth.php';

const UPLOAD_DIR = __DIR__ . '/../uploads';
const MAX_VARIANTS = 100;

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['error' => 'method not allowed'], 405);
}

require_admin($pdo);

$input = read_json();

$id = (int) ($input['id'] ?? 0);
$name = trim((string) ($input['name'] ?? ''));
$slug = strtolower(trim((string) ($input['slug'] ?? '')));
$categoryId = (int) ($input['category_id'] ?? 0);
$description = trim((string) ($input['description'] ?? ''));
$priceRaw = normalize_digits(trim((string) ($input['price'] ?? '')));
$image = trim((string) ($input['image'] ?? ''));
$isActive = !empty($input['is_active']) ? 1 : 0;
$rawVariants = is_array($input['variants'] ?? null) ? $input['variants'] : [];

$errors = [];

if (mb_strlen($name) < 3 || mb_strlen($name) > 150) {
    $errors['name'] = 'نام محصول باید بین ۳ تا ۱۵۰ حرف باشد';
}

if (strlen($slug) > 100 || !preg_match('/^[a-z0-9]+(?:-[a-z0-9]+)*$/D', $slug)) {
    $errors['slug'] = 'نامک باید انگلیسی و با خط تیره باشد (مثال: black-cotton-manteau)';
}

if ($categoryId < 1) {
    $errors['category_id'] = 'دسته‌بندی را انتخاب کنید';
}

if (!ctype_digit($priceRaw) || (int) $priceRaw < 1 || (int) $priceRaw > 1000000000) {
    $errors['price'] = 'قیمت معتبر نیست';
}

if (mb_strlen($description) > 5000) {
    $errors['description'] = 'توضیحات حداکثر ۵۰۰۰ حرف می‌تواند باشد';
}

if ($image !== '') {
    $validName = preg_match('/^[A-Za-z0-9][A-Za-z0-9._-]{0,254}$/D', $image)
        && !str_contains($image, '..');

    if (!$validName || !is_file(UPLOAD_DIR . '/' . $image)) {
        $errors['image'] = 'تصویر معتبر نیست';
    }
}

$variants = [];
$seen = [];

if (count($rawVariants) < 1 || count($rawVariants) > MAX_VARIANTS) {
    $errors['variants'] = 'حداقل یک ترکیب سایز و رنگ لازم است';
} else {
    foreach ($rawVariants as $index => $raw) {
        $row = $index + 1;
        $raw = is_array($raw) ? $raw : [];

        $size = trim((string) ($raw['size'] ?? ''));
        $colorName = trim((string) ($raw['color_name'] ?? ''));
        $colorHex = strtolower(trim((string) ($raw['color_hex'] ?? '')));
        $stockRaw = normalize_digits(trim((string) ($raw['stock'] ?? '')));
        $variantImage = trim((string) ($raw['image'] ?? ''));
        if ($variantImage !== '' && (!preg_match('/^[A-Za-z0-9][A-Za-z0-9._-]{0,254}$/D', $variantImage) || str_contains($variantImage, '..') || !is_file(UPLOAD_DIR . '/' . $variantImage))) {
            $errors['variants'] = "ردیف {$row}: تصویر رنگ معتبر نیست";
            break;
        }

        if (mb_strlen($size) < 1 || mb_strlen($size) > 20) {
            $errors['variants'] = "ردیف {$row}: سایز معتبر نیست";
            break;
        }

        if (mb_strlen($colorName) < 1 || mb_strlen($colorName) > 50) {
            $errors['variants'] = "ردیف {$row}: نام رنگ معتبر نیست";
            break;
        }

        if (!preg_match('/^#[0-9a-f]{6}$/D', $colorHex)) {
            $errors['variants'] = "ردیف {$row}: کد رنگ معتبر نیست";
            break;
        }

        if (!ctype_digit($stockRaw) || (int) $stockRaw > 100000) {
            $errors['variants'] = "ردیف {$row}: موجودی معتبر نیست";
            break;
        }

        $combo = mb_strtolower($size) . '|' . mb_strtolower($colorName);
        if (isset($seen[$combo])) {
            $errors['variants'] = "ردیف {$row}: این ترکیب سایز و رنگ تکراری است";
            break;
        }
        $seen[$combo] = true;

        $variants[] = [
            'id' => (int) ($raw['id'] ?? 0),
            'size' => $size,
            'color_name' => $colorName,
            'color_hex' => $colorHex,
            'image' => $variantImage !== '' ? $variantImage : null,
            'stock' => (int) $stockRaw,
        ];
    }
}

if ($errors) {
    json_response(['errors' => $errors], 422);
}

try {
    $pdo->beginTransaction();

    $productData = [
        'category_id' => $categoryId,
        'name' => $name,
        'slug' => $slug,
        'description' => $description !== '' ? $description : null,
        'price' => (int) $priceRaw,
        'image' => $image !== '' ? $image : null,
        'is_active' => $isActive,
    ];

    if ($id > 0) {
        $check = $pdo->prepare('SELECT id FROM products WHERE id = :id FOR UPDATE');
        $check->execute(['id' => $id]);

        if (!$check->fetch()) {
            $pdo->rollBack();
            json_response(['error' => 'product not found'], 404);
        }

        $stmt = $pdo->prepare(
            'UPDATE products
             SET category_id = :category_id, name = :name, slug = :slug,
                 description = :description, price = :price,
                 image = :image, is_active = :is_active
             WHERE id = :id'
        );
        $stmt->execute($productData + ['id' => $id]);
    } else {
        $stmt = $pdo->prepare(
            'INSERT INTO products
                (category_id, name, slug, description, price, image, is_active)
             VALUES
                (:category_id, :name, :slug, :description, :price, :image, :is_active)'
        );
        $stmt->execute($productData);
        $id = (int) $pdo->lastInsertId();
    }

    $existingStmt = $pdo->prepare(
        'SELECT id FROM product_variants WHERE product_id = :product_id ORDER BY id FOR UPDATE'
    );
    $existingStmt->execute(['product_id' => $id]);
    $existingIds = array_map('intval', array_column($existingStmt->fetchAll(), 'id'));

    $keepIds = [];
    foreach ($variants as $variant) {
        if ($variant['id'] > 0 && in_array($variant['id'], $existingIds, true)) {
            $keepIds[] = $variant['id'];
        }
    }

    $deleteStmt = $pdo->prepare(
        'DELETE FROM product_variants WHERE id = :id AND product_id = :product_id'
    );
    foreach (array_diff($existingIds, $keepIds) as $deleteId) {
        $deleteStmt->execute(['id' => $deleteId, 'product_id' => $id]);
    }

    $updateVariantStmt = $pdo->prepare(
        'UPDATE product_variants
         SET size = :size, color_name = :color_name,
             color_hex = :color_hex, image = :image, stock = :stock
         WHERE id = :id AND product_id = :product_id'
    );
    $insertVariantStmt = $pdo->prepare(
        'INSERT INTO product_variants
            (product_id, size, color_name, color_hex, image, stock)
         VALUES
            (:product_id, :size, :color_name, :color_hex, :image, :stock)'
    );

    foreach ($variants as $variant) {
        $values = [
            'size' => $variant['size'],
            'color_name' => $variant['color_name'],
            'color_hex' => $variant['color_hex'],
            'image' => $variant['image'],
            'stock' => $variant['stock'],
        ];

        if (in_array($variant['id'], $keepIds, true)) {
            $updateVariantStmt->execute(
                $values + ['id' => $variant['id'], 'product_id' => $id]
            );
        } else {
            $insertVariantStmt->execute($values + ['product_id' => $id]);
        }
    }

    $pdo->commit();
} catch (PDOException $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    if ($e->getCode() === '23000') {
        $message = $e->getMessage();

        if (str_contains($message, 'foreign key')) {
            json_response(['errors' => ['category_id' => 'دسته‌بندی نامعتبر است']], 422);
        }

        if (preg_match("/for key '([^']+)'/", $message, $match) && str_contains($match[1], 'slug')) {
            json_response(['errors' => ['slug' => 'این نامک قبلاً استفاده شده است']], 409);
        }

        json_response(['errors' => ['variants' => 'ترکیب سایز و رنگ تکراری است']], 409);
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

json_response(['product' => ['id' => $id, 'slug' => $slug]]);