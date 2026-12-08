<?php
/**
 * Thread & Stitch — Optional PHP Inquiries, Quotes & Orders Endpoint
 *
 * IMPORTANT: For cPanel / Apache / XAMPP hosting only. Ignored on GitHub Pages.
 *
 * - POST   php/inquiries.php        : Public quote / contact / order submission
 * - GET    php/inquiries.php        : Admin list with optional ?type=&status=&q=
 * - PATCH  php/inquiries.php        : Admin update status / adminNotes
 * - DELETE php/inquiries.php?id=... : Admin delete inquiry
 */

declare(strict_types=1);

require_once __DIR__ . '/config.php';

const TS_SL_MOBILE_REGEX = '/^(?:(?:\+?94|0)7(?:0|1|2|4|5|6|7|8))[\s-]?\d{3}[\s-]?\d{4}$/';

function ts_normalize_sl_phone(string $phone): string
{
    $digits = preg_replace('/[^\d]/', '', $phone) ?? '';
    if (str_starts_with($digits, '94') && strlen($digits) === 11) {
        return '0' . substr($digits, 2);
    }
    return $digits;
}

function ts_estimate_quote_pricing(array $input): array
{
    $qty = max(1, (int)round((float)($input['quantity'] ?? 20)));
    $styleLower = strtolower((string)($input['garmentStyle'] ?? $input['category'] ?? ''));
    $methodLower = strtolower((string)($input['printMethod'] ?? ''));

    $baseBlank = 1650;
    if (str_contains($styleLower, 'hoodie') || str_contains($styleLower, '320')) $baseBlank = 3900;
    elseif (str_contains($styleLower, 'polo') || str_contains($styleLower, '220')) $baseBlank = 2350;
    elseif (str_contains($styleLower, '240') || str_contains($styleLower, 'oversized')) $baseBlank = 2450;
    elseif (str_contains($styleLower, 'oxford') || str_contains($styleLower, 'uniform')) $baseBlank = 3100;
    elseif (str_contains($styleLower, 'cap')) $baseBlank = 850;
    elseif (str_contains($styleLower, 'jersey') || str_contains($styleLower, 'sublimation')) $baseBlank = 1750;
    elseif (str_contains($styleLower, 'tote') || str_contains($styleLower, 'bag')) $baseBlank = 750;

    $printUnit = 650;
    $turnaroundLabel = '5 to 8 working days';
    if (str_contains($methodLower, 'embroid')) {
        $printUnit = 750;
        $turnaroundLabel = '6 to 9 working days';
    } elseif (str_contains($methodLower, 'dtf')) {
        $printUnit = 800;
        $turnaroundLabel = '4 to 6 working days';
    } elseif (str_contains($methodLower, 'sublim')) {
        $printUnit = 550;
        $turnaroundLabel = '6 to 8 working days';
    } elseif (str_contains($methodLower, 'blank') || str_contains($methodLower, 'no print')) {
        $printUnit = 0;
        $turnaroundLabel = '2 to 4 working days';
    }

    $placements = isset($input['placements']) && is_array($input['placements']) ? $input['placements'] : [];
    $extraPlacements = max(0, (count($placements) ?: 1) - 1);
    $placementCost = $extraPlacements * 300;

    $discountPercent = 0;
    if ($qty >= 500) $discountPercent = 35;
    elseif ($qty >= 250) $discountPercent = 28;
    elseif ($qty >= 100) $discountPercent = 22;
    elseif ($qty >= 50) $discountPercent = 14;
    elseif ($qty >= 25) $discountPercent = 8;

    $grossUnit = $baseBlank + $printUnit + $placementCost;
    $discountedUnit = (int)round($grossUnit * (1 - $discountPercent / 100));
    $unitLowLkr = max(500, (int)round(($discountedUnit * 0.92) / 10) * 10);
    $unitHighLkr = max($unitLowLkr, (int)round(($discountedUnit * 1.1) / 10) * 10);

    return [
        'unitLowLkr' => $unitLowLkr,
        'unitHighLkr' => $unitHighLkr,
        'totalLowLkr' => $unitLowLkr * $qty,
        'totalHighLkr' => $unitHighLkr * $qty,
        'discountPercent' => $discountPercent,
        'turnaroundLabel' => $turnaroundLabel,
    ];
}

function ts_read_inquiries_store(): array
{
    $store = ts_read_json_file(TS_INQUIRIES_FILE, [
        'inquiries' => [],
        'updatedAt' => gmdate('c'),
    ]);
    if (!isset($store['inquiries']) || !is_array($store['inquiries'])) {
        $store['inquiries'] = [];
    }
    return $store;
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'POST') {
    $body = ts_read_json_body();
    $type = (string)($body['type'] ?? 'contact');
    if (!in_array($type, ['quote', 'contact', 'order'], true)) {
        ts_json_error('VALIDATION_ERROR', 'Invalid inquiry type.', 400);
    }

    $name = trim((string)($body['name'] ?? ''));
    if (strlen($name) < 2 || strlen($name) > 120) {
        ts_json_error('VALIDATION_ERROR', 'Name must be between 2 and 120 characters.', 400);
    }

    $rawPhone = trim((string)($body['phone'] ?? ''));
    if (!preg_match(TS_SL_MOBILE_REGEX, $rawPhone)) {
        ts_json_error('VALIDATION_ERROR', 'Invalid Sri Lankan mobile number.', 400);
    }
    $phone = ts_normalize_sl_phone($rawPhone);

    $cms = ts_read_json_file(TS_CMS_FILE);
    $waIntl = preg_replace('/[^\d]/', '', (string)($cms['siteSettings']['whatsappInternational'] ?? '94741134881')) ?: '94741134881';
    $brandName = (string)($cms['siteSettings']['brandName'] ?? 'Thread & Stitch');

    $now = gmdate('c');
    $prefix = $type === 'quote' ? 'TSQ' : ($type === 'order' ? 'TSO' : 'TSC');
    $ref = $prefix . '-' . gmdate('Ymd') . '-' . random_int(1000, 9999);
    $estimate = $type === 'quote' ? ts_estimate_quote_pricing($body) : null;

    $message = trim((string)($body['message'] ?? ''));
    if ($message === '' && $type === 'order') {
        $message = "Checkout order {$ref}";
    }

    $record = [
        'id' => ts_make_id('inq'),
        'referenceNumber' => $ref,
        'type' => $type,
        'status' => 'NEW',
        'name' => $name,
        'phone' => $phone,
        'message' => $message,
        'createdAt' => $now,
        'updatedAt' => $now,
    ];

    $optionalStrings = [
        'email', 'company', 'topic', 'orderId', 'category', 'garmentStyle',
        'printMethod', 'quantityRange', 'productSlug', 'targetDate',
        'deliveryCity', 'artworkUrl', 'district', 'city', 'address', 'paymentMethod',
    ];
    foreach ($optionalStrings as $field) {
        if (isset($body[$field]) && is_string($body[$field]) && trim($body[$field]) !== '') {
            $record[$field] = trim($body[$field]);
        }
    }

    if (isset($body['placements']) && is_array($body['placements'])) {
        $record['placements'] = array_values($body['placements']);
    }
    if (isset($body['quantity']) && is_numeric($body['quantity'])) {
        $record['quantity'] = (int)$body['quantity'];
    }
    if (isset($body['needsDesignHelp'])) {
        $record['needsDesignHelp'] = (bool)$body['needsDesignHelp'];
    }
    if (isset($body['sizeBreakdown']) && is_array($body['sizeBreakdown'])) {
        $record['sizeBreakdown'] = $body['sizeBreakdown'];
    }
    if (isset($body['items']) && is_array($body['items'])) {
        $record['items'] = $body['items'];
    }
    foreach (['subtotalLkr', 'deliveryFeeLkr', 'grandTotalLkr'] as $numField) {
        if (isset($body[$numField]) && is_numeric($body[$numField])) {
            $record[$numField] = (float)$body[$numField];
        }
    }
    if ($estimate !== null) {
        $record['estimate'] = $estimate;
    }

    $waText = "Hi {$brandName}, I submitted {$ref} ({$type}):\nName: {$name}\nMobile: {$phone}\n{$message}";
    $record['whatsappSummaryUrl'] = 'https://wa.me/' . $waIntl . '?text=' . rawurlencode($waText);

    $store = ts_read_inquiries_store();
    array_unshift($store['inquiries'], $record);
    $store['updatedAt'] = $now;

    if (!ts_atomic_write_json(TS_INQUIRIES_FILE, $store)) {
        ts_json_error('INTERNAL_ERROR', 'Failed to save inquiry.', 500);
    }

    ts_json_ok($record, 201);
}

ts_require_admin();

if ($method === 'GET') {
    $store = ts_read_inquiries_store();
    $items = $store['inquiries'];

    $type = trim((string)($_GET['type'] ?? ''));
    $status = trim((string)($_GET['status'] ?? ''));
    $q = strtolower(trim((string)($_GET['q'] ?? '')));

    $filtered = array_values(array_filter($items, static function (array $item) use ($type, $status, $q): bool {
        if ($type !== '' && ($item['type'] ?? '') !== $type) return false;
        if ($status !== '' && ($item['status'] ?? '') !== $status) return false;
        if ($q !== '') {
            $haystack = strtolower(
                ($item['referenceNumber'] ?? '') . ' ' .
                ($item['name'] ?? '') . ' ' .
                ($item['phone'] ?? '') . ' ' .
                ($item['email'] ?? '') . ' ' .
                ($item['company'] ?? '') . ' ' .
                ($item['message'] ?? '')
            );
            if (!str_contains($haystack, $q)) return false;
        }
        return true;
    }));

    usort($filtered, static fn(array $a, array $b): int => strcmp((string)($b['createdAt'] ?? ''), (string)($a['createdAt'] ?? '')));
    ts_json_ok($filtered);
}

if ($method === 'PATCH') {
    $body = ts_read_json_body();
    $id = trim((string)($body['id'] ?? ''));
    if ($id === '') {
        ts_json_error('VALIDATION_ERROR', 'Inquiry id is required.', 400);
    }

    $store = ts_read_inquiries_store();
    $updated = null;
    foreach ($store['inquiries'] as &$item) {
        if (($item['id'] ?? '') === $id) {
            if (!empty($body['status'])) {
                $item['status'] = (string)$body['status'];
            }
            if (array_key_exists('adminNotes', $body)) {
                $item['adminNotes'] = (string)$body['adminNotes'];
            }
            $item['updatedAt'] = gmdate('c');
            $updated = $item;
            break;
        }
    }
    unset($item);

    if ($updated === null) {
        ts_json_error('NOT_FOUND', 'Inquiry not found.', 404);
    }

    $store['updatedAt'] = gmdate('c');
    if (!ts_atomic_write_json(TS_INQUIRIES_FILE, $store)) {
        ts_json_error('INTERNAL_ERROR', 'Failed to update inquiry.', 500);
    }

    ts_json_ok($updated);
}

if ($method === 'DELETE') {
    $id = trim((string)($_GET['id'] ?? ''));
    if ($id === '') {
        $body = ts_read_json_body();
        $id = trim((string)($body['id'] ?? ''));
    }
    if ($id === '') {
        ts_json_error('VALIDATION_ERROR', 'Inquiry id is required.', 400);
    }

    $store = ts_read_inquiries_store();
    $removed = null;
    $remaining = [];
    foreach ($store['inquiries'] as $item) {
        if (($item['id'] ?? '') === $id && $removed === null) {
            $removed = $item;
            continue;
        }
        $remaining[] = $item;
    }

    if ($removed === null) {
        ts_json_error('NOT_FOUND', 'Inquiry not found.', 404);
    }

    $store['inquiries'] = $remaining;
    $store['updatedAt'] = gmdate('c');
    if (!ts_atomic_write_json(TS_INQUIRIES_FILE, $store)) {
        ts_json_error('INTERNAL_ERROR', 'Failed to delete inquiry.', 500);
    }

    ts_json_ok($removed);
}

ts_json_error('VALIDATION_ERROR', 'Method not allowed.', 405);
