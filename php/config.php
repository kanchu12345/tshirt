<?php
/**
 * Thread & Stitch — Optional PHP Backend Configuration
 *
 * IMPORTANT: This php/ folder is strictly OPTIONAL for cPanel / Apache / XAMPP hosting.
 * GitHub Pages serves static files only and ignores php/ completely (using Firebase instead).
 * To activate PHP mode, set `export const BACKEND_MODE = "php";` in assets/js/firebase-config.js.
 */

declare(strict_types=1);

define('TS_ROOT_DIR', dirname(__DIR__));
define('TS_CMS_FILE', TS_ROOT_DIR . '/data/cms.json');
define('TS_INQUIRIES_FILE', TS_ROOT_DIR . '/data/inquiries.json');
define('TS_UPLOADS_DIR', TS_ROOT_DIR . '/assets/uploads');
define('TS_MAX_UPLOAD_BYTES', 5 * 1024 * 1024); // 5 MB

// Admin login configuration for PHP Mode:
// Generate a bcrypt hash on any PHP CLI with:
//   php -r 'echo password_hash("YourStrongPassword", PASSWORD_BCRYPT) . PHP_EOL;'
// Then set TS_ADMIN_PASS_HASH in Apache/cPanel env or replace the placeholder below.
define('TS_ADMIN_USERNAME', getenv('TS_ADMIN_USER') ?: 'admin@threadandstitch.lk');
define('TS_ADMIN_PASS_HASH', getenv('TS_ADMIN_PASS_HASH') ?: 'REPLACE_WITH_BCRYPT_HASH');

if (session_status() === PHP_SESSION_NONE) {
    $isHttps = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
    session_name('ts_php_admin');
    session_set_cookie_params([
        'lifetime' => 86400,
        'path' => '/',
        'secure' => $isHttps,
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
}

function ts_send_json(array $payload, int $status = 200): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

function ts_json_ok($data, int $status = 200): void
{
    ts_send_json(['ok' => true, 'data' => $data], $status);
}

function ts_json_error(string $code, string $message, int $status = 400): void
{
    ts_send_json([
        'ok' => false,
        'error' => [
            'code' => $code,
            'message' => $message,
        ],
    ], $status);
}

function ts_read_json_body(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }
    $decoded = json_decode($raw, true);
    if (!is_array($decoded)) {
        ts_json_error('VALIDATION_ERROR', 'Invalid JSON request body.', 400);
    }
    return $decoded;
}

function ts_is_admin_authenticated(): bool
{
    return !empty($_SESSION['ts_admin']['authenticated'])
        && !empty($_SESSION['ts_admin']['username']);
}

function ts_require_admin(): void
{
    if (!ts_is_admin_authenticated()) {
        ts_json_error('UNAUTHORIZED', 'Admin sign-in is required.', 401);
    }
}

function ts_read_json_file(string $path, array $default = []): array
{
    if (!file_exists($path)) {
        return $default;
    }
    $raw = file_get_contents($path);
    if ($raw === false || trim($raw) === '') {
        return $default;
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : $default;
}

function ts_atomic_write_json(string $path, array $data): bool
{
    $dir = dirname($path);
    if (!is_dir($dir) && !mkdir($dir, 0755, true)) {
        return false;
    }

    $json = json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    if ($json === false) {
        return false;
    }

    $lockFile = $path . '.lock';
    $lockHandle = fopen($lockFile, 'c');
    if ($lockHandle === false) {
        return false;
    }

    $ok = false;
    try {
        if (flock($lockHandle, LOCK_EX)) {
            $tmp = $path . '.tmp-' . getmypid() . '-' . uniqid('', true);
            if (file_put_contents($tmp, $json) !== false) {
                if (@rename($tmp, $path)) {
                    $ok = true;
                } else {
                    $ok = file_put_contents($path, $json) !== false;
                    @unlink($tmp);
                }
            }
            flock($lockHandle, LOCK_UN);
        }
    } finally {
        fclose($lockHandle);
    }

    return $ok;
}

function ts_make_id(string $prefix = 'id'): string
{
    return $prefix . '-' . bin2hex(random_bytes(5));
}
