<?php
/**
 * Thread & Stitch — Optional PHP CMS & Auth Endpoint
 *
 * IMPORTANT: For cPanel / Apache / XAMPP hosting only. Ignored on GitHub Pages.
 *
 * Endpoints:
 * - GET  php/cms.php?auth=status : Check current PHP admin session
 * - POST php/cms.php?auth=login  : Sign in with username + password
 * - POST php/cms.php?auth=logout : Sign out
 * - GET  php/cms.php             : Public CMS snapshot (reads data/cms.json)
 * - POST php/cms.php             : Admin section update ({ section, data })
 * - PUT  php/cms.php             : Admin full snapshot update
 */

declare(strict_types=1);

require_once __DIR__ . '/config.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$authAction = $_GET['auth'] ?? '';

if ($authAction !== '') {
    if ($authAction === 'status' && $method === 'GET') {
        ts_json_ok([
            'authenticated' => ts_is_admin_authenticated(),
            'username' => $_SESSION['ts_admin']['username'] ?? null,
        ]);
    }

    if ($authAction === 'login' && $method === 'POST') {
        if (strpos(TS_ADMIN_PASS_HASH, 'REPLACE_WITH_') === 0) {
            ts_json_error(
                'CONFIG_REQUIRED',
                'Set a bcrypt TS_ADMIN_PASS_HASH in php/config.php before using PHP admin login.',
                500
            );
        }
        $body = ts_read_json_body();
        $username = trim((string)($body['username'] ?? $body['email'] ?? ''));
        $password = (string)($body['password'] ?? '');

        if (
            $username !== '' &&
            hash_equals(strtolower(TS_ADMIN_USERNAME), strtolower($username)) &&
            password_verify($password, TS_ADMIN_PASS_HASH)
        ) {
            session_regenerate_id(true);
            $_SESSION['ts_admin'] = [
                'authenticated' => true,
                'username' => TS_ADMIN_USERNAME,
                'loggedInAt' => gmdate('c'),
            ];
            ts_json_ok([
                'authenticated' => true,
                'username' => TS_ADMIN_USERNAME,
            ]);
        }

        ts_json_error('UNAUTHORIZED', 'Invalid admin username or password.', 401);
    }

    if ($authAction === 'logout' && $method === 'POST') {
        $_SESSION = [];
        if (ini_get('session.use_cookies')) {
            $params = session_get_cookie_params();
            setcookie(
                session_name(),
                '',
                time() - 42000,
                $params['path'],
                $params['domain'],
                $params['secure'],
                $params['httponly']
            );
        }
        session_destroy();
        ts_json_ok(['authenticated' => false]);
    }

    ts_json_error('VALIDATION_ERROR', 'Unsupported auth action.', 400);
}

if ($method === 'GET') {
    $snapshot = ts_read_json_file(TS_CMS_FILE);
    if (empty($snapshot)) {
        ts_json_error('NOT_FOUND', 'data/cms.json was not found or is empty.', 404);
    }
    ts_json_ok($snapshot);
}

if ($method === 'POST' || $method === 'PUT') {
    ts_require_admin();
    $body = ts_read_json_body();
    $current = ts_read_json_file(TS_CMS_FILE);
    if (empty($current)) {
        ts_json_error('NOT_FOUND', 'data/cms.json was not found.', 404);
    }

    $now = gmdate('c');

    if ($method === 'PUT' && !isset($body['section'])) {
        $next = $body;
        $next['updatedAt'] = $now;
        if (!ts_atomic_write_json(TS_CMS_FILE, $next)) {
            ts_json_error('INTERNAL_ERROR', 'Failed to write data/cms.json.', 500);
        }
        ts_json_ok($next);
    }

    $section = (string)($body['section'] ?? '');
    $data = $body['data'] ?? null;
    if ($section === '' || $data === null) {
        ts_json_error('VALIDATION_ERROR', 'Expected { section, data } payload.', 400);
    }

    $docSectionKeys = [
        'site' => ['schemaVersion', 'siteSettings', 'navigation'],
        'home' => ['heroSlides', 'mobilePromoCards', 'homeSections'],
        'catalog' => ['categories', 'products'],
        'content' => ['clientLogos', 'testimonials', 'faqs'],
        'pages' => ['pages'],
    ];

    if (array_key_exists($section, $docSectionKeys) && is_array($data)) {
        foreach ($docSectionKeys[$section] as $field) {
            if (array_key_exists($field, $data)) {
                $current[$field] = $data[$field];
            }
        }
    } else {
        $allowedTopKeys = [
            'schemaVersion', 'siteSettings', 'navigation', 'heroSlides',
            'mobilePromoCards', 'homeSections', 'categories', 'products',
            'clientLogos', 'testimonials', 'faqs', 'pages', 'mediaLibrary',
        ];
        if (!in_array($section, $allowedTopKeys, true)) {
            ts_json_error('VALIDATION_ERROR', 'Unknown CMS section key: ' . $section, 400);
        }
        $current[$section] = $data;
    }

    $current['updatedAt'] = $now;
    if (!ts_atomic_write_json(TS_CMS_FILE, $current)) {
        ts_json_error('INTERNAL_ERROR', 'Failed to write data/cms.json.', 500);
    }

    ts_json_ok($current);
}

ts_json_error('VALIDATION_ERROR', 'Method not allowed.', 405);
