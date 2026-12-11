<?php

require __DIR__ . '/cors.php';
require __DIR__ . '/db.php';
require __DIR__ . '/auth.php';

const SHIPPING_COST = 0; // TODO: ask the customer about shipping cost
const MAX_ITEMS = 50;
const MAX_QUANTITY = 20;

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['error' => 'method not allowed'], 405);
}

$input = read_json();
$customer = is_array($input['customer'] ?? null) ? $input['customer'] : [];
$rawItems = is_array($input['items'] ?? null) ? $input['items'] : [];

$fullName = trim((string) ($customer['full_name'] ?? ''));
$phone = normalize_digits(trim((string) ($customer['phone'] ?? '')));
$province = trim((string) ($customer['province'] ?? ''));
$city = trim((string) ($customer['city'] ?? ''));
$address = trim((string) ($customer['address'] ?? ''));
$postalCode = normalize_digits(trim((string) ($customer['postal_code'] ?? '')));
$note = trim((string) ($customer['note'] ?? ''));

$errors = [];

if (mb_strlen($fullName) < 3 || mb_strlen($fullName) > 100) {
    $errors['full_name'] = 'نام و نام خانوادگی باید بین ۳ تا ۱۰۰ حرف باشد';
}

if (!preg_match('/^09\d{9}$/D', $phone)) {
    $errors['phone'] = 'شماره‌ی موبایل معتبر نیست';
}

if (mb_strlen($province) < 2 || mb_strlen($province) > 50) {
    $errors['province'] = 'استان را وارد کنید';
}

if (mb_strlen($city) < 2 || mb_strlen($city) > 50) {
    $errors['city'] = 'شهر را وارد کنید';
}

if (mb_strlen($address) < 10 || mb_strlen($address) > 500) {
    $errors['address'] = 'آدرس باید بین ۱۰ تا ۵۰۰ حرف باشد';
}

if ($postalCode !== '' && !preg_match('/^\d{10}$/D', $postalCode)) {
    $errors['postal_code'] = 'کد پستی باید ۱۰ رقم باشد';
}

if (mb_strlen($note) > 500) {
    $errors['note'] = 'توضیحات حداکثر ۵۰۰ حرف می‌تواند باشد';
}

if ($errors) {
    json_response(['errors' => $errors], 422);
}

$quantities = [];

foreach ($rawItems as $item) {
    $variantId = is_array($item) ? (int) ($item['variant_id'] ?? 0) : 0;
    $quantity = is_array($item) ? (int) ($item['quantity'] ?? 0) : 0;

    if ($variantId < 1 || $quantity < 1 || $quantity > MAX_QUANTITY) {
        json_response(['error' => 'invalid items'], 422);
    }

    $quantities[$variantId] = ($quantities[$variantId] ?? 0) + $quantity;
}

if (!$quantities || count($quantities) > MAX_ITEMS) {
    json_response(['error' => 'invalid items'], 422);
}

ksort($quantities);

try {
    $pdo->beginTransaction();

    $ids = array_keys($quantities);
    $placeholders = implode(',', array_fill(0, count($ids), '?'));

    $stmt = $pdo->prepare(
        "SELECT v.id, v.size, v.color_name, v.stock, p.name, p.price
         FROM product_variants v
         JOIN products p ON p.id = v.product_id
         WHERE v.id IN ($placeholders) AND p.is_active = 1
         ORDER BY v.id
         FOR UPDATE"
    );
    $stmt->execute($ids);

    $variants = [];
    foreach ($stmt->fetchAll() as $row) {
        $variants[(int) $row['id']] = $row;
    }

    $problems = [];
    foreach ($quantities as $variantId => $quantity) {
        if (!isset($variants[$variantId])) {
            $problems[] = [
                'variant_id' => $variantId,
                'reason' => 'not_found',
                'available' => 0,
            ];
        } elseif ((int) $variants[$variantId]['stock'] < $quantity) {
            $problems[] = [
                'variant_id' => $variantId,
                'reason' => 'insufficient_stock',
                'available' => (int) $variants[$variantId]['stock'],
            ];
        }
    }

    if ($problems) {
        $pdo->rollBack();
        json_response(['error' => 'items unavailable', 'items' => $problems], 409);
    }

    $subtotal = 0;
    foreach ($quantities as $variantId => $quantity) {
        $subtotal += (int) $variants[$variantId]['price'] * $quantity;
    }
    $total = $subtotal + SHIPPING_COST;

    $user = current_user($pdo);
    $userId = $user ? (int) $user['id'] : null;

    $orderStmt = $pdo->prepare(
        'INSERT INTO orders
            (public_code, user_id, customer_name, customer_phone, province, city,
             address, postal_code, note, subtotal, shipping_cost, total)
         VALUES
            (:public_code, :user_id, :customer_name, :customer_phone, :province, :city,
             :address, :postal_code, :note, :subtotal, :shipping_cost, :total)'
    );

    $orderId = null;
    $code = '';

    for ($attempt = 0; $attempt < 5 && $orderId === null; $attempt++) {
        $code = 'AR-' . strtoupper(bin2hex(random_bytes(4)));

        try {
            $orderStmt->execute([
                'public_code' => $code,
                'user_id' => $userId,
                'customer_name' => $fullName,
                'customer_phone' => $phone,
                'province' => $province,
                'city' => $city,
                'address' => $address,
                'postal_code' => $postalCode !== '' ? $postalCode : null,
                'note' => $note !== '' ? $note : null,
                'subtotal' => $subtotal,
                'shipping_cost' => SHIPPING_COST,
                'total' => $total,
            ]);
            $orderId = (int) $pdo->lastInsertId();
        } catch (PDOException $e) {
            if ($e->getCode() !== '23000') {
                throw $e;
            }
        }
    }

    if ($orderId === null) {
        throw new RuntimeException('could not generate a unique order code');
    }

    $itemStmt = $pdo->prepare(
        'INSERT INTO order_items
            (order_id, variant_id, product_name, size, color_name, unit_price, quantity)
         VALUES
            (:order_id, :variant_id, :product_name, :size, :color_name, :unit_price, :quantity)'
    );
    $stockStmt = $pdo->prepare(
        'UPDATE product_variants
         SET stock = stock - :quantity
         WHERE id = :id AND stock >= :min_quantity'
    );

    foreach ($quantities as $variantId => $quantity) {
        $variant = $variants[$variantId];

        $itemStmt->execute([
            'order_id' => $orderId,
            'variant_id' => $variantId,
            'product_name' => $variant['name'],
            'size' => $variant['size'],
            'color_name' => $variant['color_name'],
            'unit_price' => (int) $variant['price'],
            'quantity' => $quantity,
        ]);

        $stockStmt->execute([
            'quantity' => $quantity,
            'id' => $variantId,
            'min_quantity' => $quantity,
        ]);

        if ($stockStmt->rowCount() !== 1) {
            throw new RuntimeException('stock update failed');
        }
    }

    $pdo->commit();
} catch (Throwable $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    error_log($e->getMessage());
    json_response(['error' => 'server error'], 500);
}

json_response([
    'order' => [
        'code' => $code,
        'total' => $total,
        'status' => 'pending_payment',
    ],
], 201);