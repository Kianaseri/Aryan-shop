<?php

require __DIR__ . '/../cors.php';
require __DIR__ . '/../db.php';
require __DIR__ . '/../auth.php';

const MAX_FILE_SIZE = 8 * 1024 * 1024;
const MAX_PIXELS = 16000000;
const MAX_WIDTH = 1200;
const UPLOAD_DIR = __DIR__ . '/../uploads';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['error' => 'method not allowed'], 405);
}

require_admin($pdo);

$file = $_FILES['image'] ?? null;

if (!is_array($file)) {
    json_response(['error' => 'no file uploaded'], 400);
}

if ($file['error'] === UPLOAD_ERR_INI_SIZE || $file['error'] === UPLOAD_ERR_FORM_SIZE) {
    json_response(['error' => 'file too large'], 413);
}

if ($file['error'] !== UPLOAD_ERR_OK || !is_uploaded_file($file['tmp_name'])) {
    json_response(['error' => 'upload failed'], 400);
}

if ($file['size'] > MAX_FILE_SIZE) {
    json_response(['error' => 'file too large'], 413);
}

$mime = (new finfo(FILEINFO_MIME_TYPE))->file($file['tmp_name']);

$loaders = [
    'image/jpeg' => 'imagecreatefromjpeg',
    'image/png' => 'imagecreatefrompng',
    'image/webp' => 'imagecreatefromwebp',
];

if (!isset($loaders[$mime]) || !function_exists($loaders[$mime])) {
    json_response(['error' => 'unsupported file type'], 415);
}

$info = @getimagesize($file['tmp_name']);

if (!$info || $info[0] * $info[1] > MAX_PIXELS) {
    json_response(['error' => 'invalid or too large image'], 413);
}

if (!is_dir(UPLOAD_DIR) || !is_writable(UPLOAD_DIR)) {
    error_log('uploads directory is missing or not writable');
    json_response(['error' => 'server error'], 500);
}

try {
    $source = @$loaders[$mime]($file['tmp_name']);

    if (!$source) {
        json_response(['error' => 'unreadable image'], 415);
    }

    if ($mime === 'image/jpeg' && function_exists('exif_read_data')) {
        $exif = @exif_read_data($file['tmp_name']);
        $angle = [3 => 180, 6 => -90, 8 => 90][$exif['Orientation'] ?? 1] ?? 0;

        if ($angle !== 0) {
            $rotated = imagerotate($source, $angle, 0);
            if ($rotated) {
                $source = $rotated;
            }
        }
    }

    if (imagesx($source) > MAX_WIDTH) {
        $scaled = imagescale($source, MAX_WIDTH);
        if ($scaled) {
            $source = $scaled;
        }
    }

    $width = imagesx($source);
    $height = imagesy($source);

    $canvas = imagecreatetruecolor($width, $height);
    imagefill($canvas, 0, 0, imagecolorallocate($canvas, 255, 255, 255));
    imagecopy($canvas, $source, 0, 0, 0, 0, $width, $height);

    $filename = bin2hex(random_bytes(16)) . '.jpg';

    if (!imagejpeg($canvas, UPLOAD_DIR . '/' . $filename, 82)) {
        throw new RuntimeException('could not save image');
    }
} catch (Throwable $e) {
    error_log($e->getMessage());
    json_response(['error' => 'server error'], 500);
}

json_response(['filename' => $filename], 201);