<?php
/**
 * Thread & Stitch — Optional PHP Media Upload & Delete Endpoint
 *
 * IMPORTANT: For cPanel / Apache / XAMPP hosting only. Ignored on GitHub Pages.
 *
 * - POST   php/upload.php        : Multipart file upload -> assets/uploads/ + mediaLibrary
 *                                  OR JSON { action: "register_external", url, alt, filename }
 * - DELETE php/upload.php?id=... : Unlinks references in data/cms.json & deletes file
 */

declare(strict_types=1);

require_once __DIR__ . '/config.php';

ts_require_admin();

$method = $_SERVER['REQUEST_METHOD'] ?? 'POST';

function ts_sanitize_stem(string $filename): string
{
    $base = preg_replace('/\.[^.]+$/', '', $filename) ?? '';
    $clean = strtolower($base);
    $clean = preg_replace('/[^a-z0-9-_]+/', '-', $clean) ?? '';
    $clean = trim($clean, '-');
    return substr($clean ?: 'upload', 0, 60);
}

function ts_unlink_url_in_cms(array &$cms, string $targetUrl): array
{
    $unlinked = [];
    if ($targetUrl === '') return $unlinked;

    $singleRefs = [
        ['siteSettings', 'logoImageUrl'],
        ['siteSettings', 'faviconUrl'],
        ['siteSettings', 'seoDefaults', 'ogImageUrl'],
        ['homeSections', 'welcomeAbout', 'primaryImageUrl'],
        ['homeSections', 'welcomeAbout', 'secondaryImageUrl'],
        ['homeSections', 'midPageCtaBanner', 'backgroundImageUrl'],
        ['homeSections', 'quoteBanner', 'backgroundImageUrl'],
        ['pages', 'about', 'bannerImageUrl'],
        ['pages', 'contact', 'bannerImageUrl'],
        ['pages', 'customOrders', 'bannerImageUrl'],
        ['pages', 'getAQuote', 'bannerImageUrl'],
        ['pages', 'faq', 'bannerImageUrl'],
        ['pages', 'gallery', 'bannerImageUrl'],
    ];

    foreach ($singleRefs as $path) {
        if (count($path) === 2 && ($cms[$path[0]][$path[1]] ?? null) === $targetUrl) {
            $cms[$path[0]][$path[1]] = '';
            $unlinked[] = implode('.', $path);
        } elseif (count($path) === 3 && ($cms[$path[0]][$path[1]][$path[2]] ?? null) === $targetUrl) {
            $cms[$path[0]][$path[1]][$path[2]] = '';
            $unlinked[] = implode('.', $path);
        }
    }

    foreach (['heroSlides', 'mobilePromoCards', 'categories', 'clientLogos'] as $listKey) {
        if (!empty($cms[$listKey]) && is_array($cms[$listKey])) {
            foreach ($cms[$listKey] as &$item) {
                if (($item['imageUrl'] ?? '') === $targetUrl) {
                    $item['imageUrl'] = '';
                    $unlinked[] = $listKey . ':' . ($item['id'] ?? $item['slug'] ?? '');
                }
            }
            unset($item);
        }
    }

    if (!empty($cms['testimonials']) && is_array($cms['testimonials'])) {
        foreach ($cms['testimonials'] as &$t) {
            if (($t['avatarUrl'] ?? '') === $targetUrl) {
                $t['avatarUrl'] = '';
                $unlinked[] = 'testimonials:' . ($t['id'] ?? '');
            }
        }
        unset($t);
    }

    if (!empty($cms['products']) && is_array($cms['products'])) {
        foreach ($cms['products'] as &$prod) {
            if (($prod['imageUrl'] ?? '') === $targetUrl) {
                $prod['imageUrl'] = '';
                $unlinked[] = 'products:' . ($prod['slug'] ?? '') . '.imageUrl';
            }
            if (!empty($prod['galleryImages']) && is_array($prod['galleryImages'])) {
                $filtered = array_values(array_filter($prod['galleryImages'], static fn($u) => $u !== $targetUrl));
                if (count($filtered) !== count($prod['galleryImages'])) {
                    $prod['galleryImages'] = $filtered;
                    $unlinked[] = 'products:' . ($prod['slug'] ?? '') . '.galleryImages';
                }
            }
        }
        unset($prod);
    }

    if (!empty($cms['pages']['gallery']['items']) && is_array($cms['pages']['gallery']['items'])) {
        foreach ($cms['pages']['gallery']['items'] as &$gItem) {
            if (($gItem['imageUrl'] ?? '') === $targetUrl) {
                $gItem['imageUrl'] = '';
                $unlinked[] = 'pages.gallery.items:' . ($gItem['id'] ?? '');
            }
        }
        unset($gItem);
    }

    return $unlinked;
}

if ($method === 'POST') {
    $contentType = $_SERVER['CONTENT_TYPE'] ?? '';
    if (str_contains(strtolower($contentType), 'application/json')) {
        $body = ts_read_json_body();
        $url = trim((string)($body['url'] ?? ''));
        if ($url === '' || (!preg_match('#^https?://#i', $url) && !str_starts_with($url, '/images/') && !str_starts_with($url, './assets/images/'))) {
            ts_json_error('VALIDATION_ERROR', 'Invalid external image URL.', 400);
        }
        $cms = ts_read_json_file(TS_CMS_FILE);
        if (empty($cms)) {
            ts_json_error('NOT_FOUND', 'data/cms.json not found.', 404);
        }

        $asset = [
            'id' => ts_make_id('media'),
            'url' => $url,
            'filename' => (string)($body['filename'] ?? basename(parse_url($url, PHP_URL_PATH) ?: 'external-image')),
            'sourceType' => 'external_url',
            'mimeType' => 'image/jpeg',
            'alt' => trim((string)($body['alt'] ?? 'Thread & Stitch media')),
            'createdAt' => gmdate('c'),
        ];

        $cms['mediaLibrary'] = $cms['mediaLibrary'] ?? [];
        array_unshift($cms['mediaLibrary'], $asset);
        $cms['updatedAt'] = gmdate('c');

        if (!ts_atomic_write_json(TS_CMS_FILE, $cms)) {
            ts_json_error('INTERNAL_ERROR', 'Failed to update data/cms.json.', 500);
        }

        ts_json_ok($asset, 201);
    }

    if (empty($_FILES['file']) || !is_array($_FILES['file'])) {
        ts_json_error('VALIDATION_ERROR', 'No image file uploaded under field "file".', 400);
    }

    $file = $_FILES['file'];
    if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
        ts_json_error('VALIDATION_ERROR', 'File upload error code: ' . (int)$file['error'], 400);
    }

    if ((int)$file['size'] > TS_MAX_UPLOAD_BYTES) {
        ts_json_error('PAYLOAD_TOO_LARGE', 'Maximum upload size is 5 MB.', 413);
    }

    $origName = (string)($file['name'] ?? 'upload.png');
    $ext = strtolower(pathinfo($origName, PATHINFO_EXTENSION));
    $allowedExts = ['png', 'jpg', 'jpeg', 'webp', 'svg', 'gif', 'ico'];
    if (!in_array($ext, $allowedExts, true)) {
        ts_json_error('UNSUPPORTED_MEDIA_TYPE', 'Unsupported file extension.', 415);
    }

    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $detectedMime = (string)$finfo->file($file['tmp_name']);
    $allowedMimes = [
        'image/png',
        'image/jpeg',
        'image/webp',
        'image/svg+xml',
        'text/plain', // some SVGs without xml header
        'image/gif',
        'image/x-icon',
        'image/vnd.microsoft.icon',
    ];
    if (!in_array($detectedMime, $allowedMimes, true)) {
        ts_json_error('UNSUPPORTED_MEDIA_TYPE', 'Unsupported image MIME type: ' . $detectedMime, 415);
    }

    if (!is_dir(TS_UPLOADS_DIR) && !mkdir(TS_UPLOADS_DIR, 0755, true)) {
        ts_json_error('INTERNAL_ERROR', 'Could not create assets/uploads directory.', 500);
    }

    $safeStem = ts_sanitize_stem($origName);
    $storedName = time() . '-' . bin2hex(random_bytes(3)) . '-' . $safeStem . '.' . $ext;
    $destPath = TS_UPLOADS_DIR . '/' . $storedName;

    if (!move_uploaded_file($file['tmp_name'], $destPath)) {
        ts_json_error('INTERNAL_ERROR', 'Failed to store uploaded image.', 500);
    }

    $cms = ts_read_json_file(TS_CMS_FILE);
    if (empty($cms)) {
        ts_json_error('NOT_FOUND', 'data/cms.json not found.', 404);
    }

    $asset = [
        'id' => ts_make_id('media'),
        'url' => './assets/uploads/' . $storedName,
        'filename' => $storedName,
        'sourceType' => 'upload',
        'mimeType' => $detectedMime === 'text/plain' && $ext === 'svg' ? 'image/svg+xml' : $detectedMime,
        'sizeBytes' => (int)$file['size'],
        'alt' => trim((string)($_POST['alt'] ?? $safeStem)),
        'createdAt' => gmdate('c'),
    ];

    $cms['mediaLibrary'] = $cms['mediaLibrary'] ?? [];
    array_unshift($cms['mediaLibrary'], $asset);
    $cms['updatedAt'] = gmdate('c');

    if (!ts_atomic_write_json(TS_CMS_FILE, $cms)) {
        ts_json_error('INTERNAL_ERROR', 'Failed to register asset in data/cms.json.', 500);
    }

    ts_json_ok($asset, 201);
}

if ($method === 'DELETE') {
    $id = trim((string)($_GET['id'] ?? ''));
    if ($id === '') {
        ts_json_error('VALIDATION_ERROR', 'Media asset id is required.', 400);
    }

    $cms = ts_read_json_file(TS_CMS_FILE);
    if (empty($cms)) {
        ts_json_error('NOT_FOUND', 'data/cms.json not found.', 404);
    }

    $mediaList = $cms['mediaLibrary'] ?? [];
    $removed = null;
    $remaining = [];
    foreach ($mediaList as $item) {
        if (($item['id'] ?? '') === $id && $removed === null) {
            $removed = $item;
            continue;
        }
        $remaining[] = $item;
    }

    if ($removed === null) {
        ts_json_error('NOT_FOUND', 'Media asset not found.', 404);
    }

    $cms['mediaLibrary'] = $remaining;
    $unlinked = ts_unlink_url_in_cms($cms, (string)($removed['url'] ?? ''));
    $cms['updatedAt'] = gmdate('c');

    if (($removed['sourceType'] ?? '') === 'upload') {
        $url = (string)($removed['url'] ?? '');
        $prefix = './assets/uploads/';
        if (str_starts_with($url, $prefix)) {
            $relName = substr($url, strlen($prefix));
            $safeName = basename($relName);
            $uploadsRoot = realpath(TS_UPLOADS_DIR);
            $targetPath = $uploadsRoot ? realpath($uploadsRoot . DIRECTORY_SEPARATOR . $safeName) : false;
            if ($uploadsRoot && $targetPath && str_starts_with($targetPath, $uploadsRoot . DIRECTORY_SEPARATOR)) {
                @unlink($targetPath);
            }
        }
    }

    if (!ts_atomic_write_json(TS_CMS_FILE, $cms)) {
        ts_json_error('INTERNAL_ERROR', 'Failed to update data/cms.json.', 500);
    }

    ts_json_ok([
        'deleted' => $removed,
        'unlinkedLocations' => $unlinked,
    ]);
}

ts_json_error('VALIDATION_ERROR', 'Method not allowed.', 405);
