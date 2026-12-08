# Backend API Architecture & Data Contracts Specification — Ceylon Tee Co.

- **Project:** Ceylon Tee Co. (`H:\web developments\tshrits`)
- **Phase:** Phase 3 — Backend Architecture & Data Contracts
- **Owner:** Backend Dev
- **Date:** 2026-12-07
- **Canonical Contracts & Seed Data:**
  - `data/contracts.ts` — Shared TypeScript interfaces, enums, validation regexes, and pricing constants
  - `data/catalog.json` — Normalized product catalog, size guide (`XS`–`XXL` in `cm`/`in`), store shipping config, and custom printing tier seed data
- **Upstream Dependencies:** `docs/PROJECT_PLAN.md`, `docs/00-devops-plan.md`, `docs/02-ui-ux-spec.md`, `docs/03-copy-content.json`, `docs/04-seo-spec.md`

---

## 1. Architecture Overview & Runtime Strategy

Ceylon Tee Co. targets **Next.js App Router (Vercel-recommended per `docs/00-devops-plan.md`)** with TypeScript Route Handlers under `src/app/api/**` backed by canonical JSON seed data (`data/catalog.json`) and a repository abstraction (`CatalogRepository`, `OrderRepository`, `QuoteRepository`, `InquiryRepository`).

### 1.1 Deployment Modes
1. **Full-Stack Server Mode (Default — Vercel / Node.js):**
   - `GET /api/products`, `POST /api/orders`, `POST /api/custom-quotes`, `POST /api/contact`, and `POST /api/payments/payhere/notify` run as Next.js Route Handlers.
   - Server performs authoritative LKR integer calculations, stock checks, Sri Lanka `07X` phone validation, quote estimation, and PayHere IPN signature verification.
   - MVP persistence uses structured JSON/KV or lightweight database adapter (e.g., PostgreSQL / Supabase / Vercel KV) behind repository interfaces so zero API contract changes are needed when upgrading storage.
2. **Static Export Fallback Mode (GitHub Pages / Static Hosting):**
   - If deployed purely static (`output: 'export'`), frontend imports `data/catalog.json` directly for read-only catalog/size-guide rendering and executes `WhatsApp Payload Builder` helpers (`https://wa.me/94741134881?text=...`) client-side with identical validation and pricing logic.

### 1.2 Route Alignment & Cross-Doc Reconciliation
- **Canonical Frontend Routes (`docs/PROJECT_PLAN.md` & `docs/04-seo-spec.md`):**
  - Catalog pages: `/shop` and `/shop/[category]` (`oversized`, `graphic`, `essentials`, `bundles`)
  - Product Detail Page: `/products/[slug]`
  - Custom & Bulk Orders: `/custom-orders`
  - Size Guide: `/size-guide`
  - About & Contact: `/about`, `/contact`
  - Checkout: `/checkout`
- **Shipping Rate Reconciliation:**
  - `docs/02-ui-ux-spec.md` cited Rs. 350 / Rs. 400 and `docs/03-copy-content.json` cited Rs. 350 / Rs. 450.
  - **Authoritative Backend Default:** `FREE_DELIVERY_THRESHOLD_LKR = 7500`, `COLOMBO_DELIVERY_FEE_LKR = 350`, `OUTSTATION_DELIVERY_FEE_LKR = 550` (configured in `data/catalog.json` -> `storeConfig.shipping`, and overridable via `SHIPPING_COLOMBO_LKR`, `SHIPPING_OUTSTATION_LKR`, `FREE_DELIVERY_THRESHOLD_LKR` env vars without code changes).

---

## 2. Canonical Data Models & TypeScript Contracts

All shared types are exported from `data/contracts.ts`. Every monetary field uses **integer LKR** (no decimal cents).

### 2.1 Core Enumerations & Constants
- `SIZE_ORDER`: `['XS', 'S', 'M', 'L', 'XL', 'XXL']` (`SizeCode`)
- `FitType`: `'Regular' | 'Oversized' | 'Boxy'`
- `CategorySlug`: `'oversized' | 'graphic' | 'essentials' | 'bundles'`
- `PaymentMethod`: `'COD' | 'BANK_TRANSFER' | 'PAYHERE_READY'`
- `OrderStatus`: `'PENDING_CONFIRMATION' | 'CONFIRMED' | 'AWAITING_BANK_SLIP' | 'PAYMENT_PENDING' | 'PAID' | 'DISPATCHED' | 'CANCELLED'`
- `DeliveryZone`: `'COLOMBO' | 'OUTSTATION'`
- `PrintMethod`: `'DTF' | 'SCREEN_PRINT' | 'EMBROIDERY'`
- `PrintPlacement`: `'LEFT_CHEST' | 'FULL_FRONT' | 'FULL_BACK' | 'SLEEVE_LEFT' | 'SLEEVE_RIGHT'`
- `GarmentStyleId`: `'everyday-180' | 'midweight-200' | 'oversized-220' | 'heavyweight-240' | 'polo-220'`

### 2.2 Entity Shapes (Summary — see `data/contracts.ts` for exact definitions)

| Model | Key Fields | Notes |
| --- | --- | --- |
| **`SizeStock`** | `Record<'XS' \| 'S' \| 'M' \| 'L' \| 'XL' \| 'XXL', number>` | Non-negative integer inventory per size; `0` renders size pill disabled/crossed out on Frontend |
| **`ColorVariant`** | `id`, `name`, `hex`, `primaryImage`, `images[]`, `sizeStock`, `isDefault?` | Each colorway carries its own 4:5 gallery images and `XS`–`XXL` inventory map |
| **`Product`** | `id`, `sku`, `slug`, `name`, `category`, `categorySlug`, `fit`, `gsm`, `gsmLabel`, `fabricComposition`, `priceLkr`, `compareAtPriceLkr`, `badge`, `shortCardCopy`, `description`, `fitNotes`, `careInstructions`, `modelWearNote`, `highlights[]`, `colors[]`, `sizes[]`, `isBestseller`, `isFeatured`, `isBundle`, `bundleCount?`, `createdAt`, `updatedAt` | Normalized retail SKU + 3-pack bundle model |
| **`CartItem`** | `productId`, `sku`, `slug`, `name`, `colorId`, `colorName`, `colorHex`, `size`, `quantity`, `unitPriceLkr`, `lineTotalLkr`, `image`, `gsmLabel`, `fit` | Client cart line item; server re-resolves `unitPriceLkr` from `catalog.json` during checkout |
| **`CheckoutOrder`** | `orderId`, `orderNumber`, `status`, `paymentMethod` (`COD` \| `BANK_TRANSFER` \| `PAYHERE_READY`), `items[]`, `subtotalLkr`, `deliveryZone`, `deliveryFeeLkr`, `totalLkr`, `freeDeliveryApplied`, `currency: 'LKR'`, `customer`, `whatsappSummaryUrl`, `bankTransferDetails?`, `payherePayload?`, `createdAt` | Full persisted order confirmation record |
| **`CustomBulkQuote`** | `quoteId`, `quoteNumber`, `status`, `request` (`CustomBulkQuoteRequest`), `estimate` (`CustomBulkEstimateBreakdown`), `whatsappSummaryUrl`, `createdAt` | 4-step estimator & artwork quote record |
| **`ContactInquiry`** | `inquiryId`, `status`, `name`, `phone`, `email?`, `topic`, `orderId?`, `message`, `createdAt` | Contact & 7-day size exchange inquiry record |

---

## 3. Sri Lanka Validation & LKR Pricing Rules

### 3.1 Sri Lanka `07X` Mobile Number Validation & Normalization
Sri Lankan mobile numbers use 10 digits starting with `07` followed by a valid operator prefix (`070`, `071`, `072`, `074`, `075`, `076`, `077`, `078`).

- **Input Acceptance Regex (`SL_MOBILE_INPUT_REGEX`):**
  ```ts
  /^(?:(?:\+?94|0)7(?:0|1|2|4|5|6|7|8))[\s-]?\d{3}[\s-]?\d{4}$/
  ```
- **Canonical Local Regex (`SL_MOBILE_CANONICAL_REGEX`):**
  ```ts
  /^07[01245678]\d{7}$/
  ```
- **Normalization Helper (`normalizeSriLankaPhone`):**
  1. Strip spaces, hyphens, and parentheses.
  2. If value starts with `+94`, replace `+94` with `0`.
  3. Else if value starts with `94` (11 digits), replace leading `94` with `0`.
  4. Validate against `/^07[01245678]\d{7}$/`. Reject invalid numbers with HTTP `400` `VALIDATION_ERROR`.
  5. Derive international WhatsApp format by replacing leading `0` with `94` (e.g., `0741134881` -> `94741134881`).

### 3.2 LKR Integer Pricing & Shipping Rules
All calculations operate strictly on integer rupees (`Math.round` / `Math.trunc`). Never use floating-point currency values or `.00` sub-units in API arithmetic.

1. **Line Total:** `lineTotalLkr = product.priceLkr * quantity` (where `quantity` is integer `1 <= quantity <= 50` per line item).
2. **Subtotal:** `subtotalLkr = sum(items.map(i => i.lineTotalLkr))`.
3. **Delivery Zone Classification:**
   - `district === 'Colombo'` -> `COLOMBO` (`colomboFeeLkr`, default `350`)
   - Any other valid Sri Lankan district (from the 25 districts in `SRI_LANKA_DISTRICTS`) -> `OUTSTATION` (`outstationFeeLkr`, default `550`)
4. **Free Delivery Threshold:**
   - If `subtotalLkr >= FREE_DELIVERY_THRESHOLD_LKR` (`7500`):
     - `freeDeliveryApplied = true`
     - `deliveryFeeLkr = 0`
   - Else:
     - `freeDeliveryApplied = false`
     - `deliveryFeeLkr = zone === 'COLOMBO' ? colomboFeeLkr : outstationFeeLkr`
5. **Grand Total:**
   - `totalLkr = subtotalLkr + deliveryFeeLkr`
6. **Zero-Trust Client Pricing:**
   - `POST /api/orders` accepts only `{ productId, colorId, size, quantity }` per line item. Any client-supplied price, discount, or shipping fee is ignored; the server computes `unitPriceLkr`, `subtotalLkr`, `deliveryFeeLkr`, and `totalLkr` exclusively from `data/catalog.json` and `storeConfig`.

---

## 4. Server-Side Custom Bulk Tier Pricing Formula

Used both on `/custom-orders` (shared calculation helper) and authoritatively inside `POST /api/custom-quotes`.

### 4.1 MOQ & Color Constraints
| Print Method | Minimum Qty (`moqRequired`) | Max Colors | Setup Fee per Color (LKR) | Base Print Cost / Unit (LKR) |
| --- | ---: | ---: | ---: | ---: |
| `DTF` | `1` (bulk tiers at `10+`) | Unlimited (`99`) | `0` | `850` |
| `SCREEN_PRINT` | `20` | `4` | `2,500` | `600` (`+150` per extra color above 1) |
| `EMBROIDERY` | `6` | `8` | `1,500` (digitizing) | `750` |

If `quantity < method.minQty`, `POST /api/custom-quotes` returns HTTP `422` `MOQ_NOT_MET`.

### 4.2 Garment Blank Base Rates (`baseBlankLkr`)
- `everyday-180` (180 GSM Combed): `Rs. 1,450`
- `midweight-200` (200 GSM Combed): `Rs. 1,750`
- `oversized-220` (220 GSM Oversized): `Rs. 2,150`
- `heavyweight-240` (240 GSM Heavyweight): `Rs. 2,450`
- `polo-220` (220 GSM Piqué Polo): `Rs. 2,350`

### 4.3 Placement Surcharges (`placementSurchargesLkr`)
- `LEFT_CHEST`: `+0`
- `FULL_FRONT`: `+0`
- `FULL_BACK`: `+380`
- `SLEEVE_LEFT`: `+220`
- `SLEEVE_RIGHT`: `+220`

*(If a user selects both `FULL_FRONT` and `LEFT_CHEST`, the server deduplicates to `FULL_FRONT` or charges normal placement sum; standard 1-location front print has surcharge `0`.)*

### 4.4 Volume Discount Curve (`volumeDiscountRate`)
| Quantity Range | `discountRate` |
| --- | ---: |
| `1 – 9` | `0.00` (0%) |
| `10 – 24` | `0.02` (2%) |
| `25 – 49` | `0.16` (16%) |
| `50 – 99` | `0.24` (24%) |
| `100 – 249` | `0.34` (34%) |
| `250+` | `0.40` (40%) |

### 4.5 Deterministic Formula (Integer LKR)
```ts
const placementTotalLkr = placements.reduce(
  (sum, p) => sum + placementSurchargesLkr[p],
  0
);

const extraColorUnitLkr =
  printMethod === 'SCREEN_PRINT' && screenColorCount > 1
    ? (screenColorCount - 1) * method.extraColorUnitLkr
    : 0;

const printUnitBeforeDiscountLkr =
  method.basePrintUnitLkr + placementTotalLkr + extraColorUnitLkr;

const setupFeeTotalLkr =
  printMethod === 'SCREEN_PRINT'
    ? method.setupFeePerColorLkr * screenColorCount
    : printMethod === 'EMBROIDERY'
      ? method.setupFeePerColorLkr
      : 0;

const discountedUnitLkr = Math.round(
  (style.baseBlankLkr + printUnitBeforeDiscountLkr) * (1 - volumeDiscountRate)
);

const amortizedSetupPerUnitLkr = Math.round(setupFeeTotalLkr / quantity);
const midUnitLkr = discountedUnitLkr + amortizedSetupPerUnitLkr;

// Indicative ±8% band rounded to nearest Rs. 10 to reflect artwork complexity
const roundTo10 = (n: number) => Math.round(n / 10) * 10;
const estimatedUnitLowLkr = roundTo10(midUnitLkr * 0.92);
const estimatedUnitHighLkr = roundTo10(midUnitLkr * 1.08);
const estimatedTotalLowLkr = estimatedUnitLowLkr * quantity;
const estimatedTotalHighLkr = estimatedUnitHighLkr * quantity;
```

**Formula Verification (180 GSM Blank + 1 Front Print):**
- **DTF, 15 pcs:** `(1450 + 850) * 0.98 = 2254` -> `Rs. 2,070 – 2,430 / tee` (aligns with `docs/03-copy-content.json` `10–24`: `Rs. 2,150 – 2,650`).
- **DTF, 30 pcs:** `(1450 + 850) * 0.84 = 1932` -> `Rs. 1,780 – 2,090 / tee` (aligns with `25–49`: `Rs. 1,750 – 2,200`).
- **Screen Print (1-color), 50 pcs:** `(1450 + 600) * 0.76 + (2500 / 50) = 1608` -> `Rs. 1,480 – 1,740 / tee` (aligns with `50–99`: `Rs. 1,450 – 1,850`).
- **Screen Print (1-color), 100 pcs:** `(1450 + 600) * 0.66 + (2500 / 100) = 1378` -> `Rs. 1,270 – 1,490 / tee` (aligns with `100+`: `Rs. 1,190 – 1,550`).

---

## 5. Next.js App Router `/api/*` Endpoint Contracts

All endpoints live under `src/app/api/`, return `Content-Type: application/json`, and wrap responses in:
- Success: `{ "ok": true, "data": ... }`
- Error: `{ "ok": false, "error": { "code": "...", "message": "...", "details"?: [...] } }`

### 5.1 `GET /api/products`
Query the retail catalog with facet counts for `/shop` and `/shop/[category]`.

- **Query Parameters (`ProductsQueryParams`):**
  - `category`: `'oversized' | 'graphic' | 'essentials' | 'bundles' | 'all'` (optional)
  - `fit`: `'Regular' | 'Oversized' | 'Boxy'` (optional; comma-separated values allowed)
  - `size`: `'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL'` (optional; matches products where **at least one** color variant has `sizeStock[size] > 0`)
  - `color`: string color `id` or partial `name` (optional, case-insensitive)
  - `minPrice`: integer LKR (optional, `>= 0`)
  - `maxPrice`: integer LKR (optional, `>= minPrice`)
  - `q`: search string matching `name`, `sku`, `gsmLabel`, `shortCardCopy`, `description` (optional, max 80 chars)
  - `bestseller`: `'true' | 'false'` (optional)
  - `sort`: `'featured' | 'price-asc' | 'price-desc' | 'newest'` (default `'featured'`)
  - `page`: integer `>= 1` (default `1`)
  - `limit`: integer `1..50` (default `24`)

- **Response `200 OK`:** `ApiSuccessResponse<ProductsResponse>`
  ```json
  {
    "ok": true,
    "data": {
      "items": [ "...Product[]" ],
      "total": 8,
      "page": 1,
      "limit": 24,
      "facets": {
        "categories": { "oversized": 2, "graphic": 3, "essentials": 2, "bundles": 1 },
        "fits": { "Regular": 4, "Oversized": 3, "Boxy": 1 },
        "sizes": { "XS": 8, "S": 8, "M": 8, "L": 8, "XL": 8, "XXL": 8 },
        "colors": [
          { "name": "Jet Black", "hex": "#161618", "count": 3 }
        ],
        "priceBoundsLkr": { "min": 1950, "max": 5250 }
      }
    }
  }
  ```
- **Error `400 Bad Request`:** Returned if `minPrice > maxPrice` or invalid enum filter value.
- **Caching:** `Cache-Control: public, s-maxage=60, stale-while-revalidate=300` when reading static seed catalog.

*(Optional companion endpoint `GET /api/products/[slug]` returns `ApiSuccessResponse<Product>` or `404 NOT_FOUND` for client-side quick-view / PDP refresh.)*

---

### 5.2 `POST /api/orders`
Validates cart items against live catalog & stock, computes authoritative LKR totals, generates order reference `CTC-YYYYMMDD-XXXX`, and prepares payment-specific next steps (`COD`, `BANK_TRANSFER`, or `PAYHERE_READY`).

- **Request Body (`CheckoutOrderRequest`):**
  ```json
  {
    "items": [
      {
        "productId": "prod-ovs-001",
        "colorId": "jet-black",
        "size": "L",
        "quantity": 2
      }
    ],
    "customer": {
      "fullName": "Kavinda Perera",
      "phone": "0741134881",
      "email": "kavinda@example.com",
      "streetAddress": "No. 24, Temple Road",
      "city": "Nugegoda",
      "district": "Colombo",
      "notes": "Call before arriving"
    },
    "paymentMethod": "COD",
    "source": "WEB_CHECKOUT"
  }
  ```

- **Server Validation Rules:**
  1. `items`: non-empty array (`1..25` line items); each `quantity` must be an integer `1..50`.
  2. Each `(productId, colorId, size)` must exist in `data/catalog.json` and satisfy `variant.sizeStock[size] >= quantity`. If insufficient stock, return `409 Conflict` (`OUT_OF_STOCK`).
  3. `customer.fullName`: `2..100` chars.
  4. `customer.phone`: must match `SL_MOBILE_INPUT_REGEX` and normalize to `07XXXXXXXX`.
  5. `customer.email`: optional; if present and non-empty, valid email format.
  6. `customer.streetAddress`: `5..200` chars; `customer.city`: `2..80` chars.
  7. `customer.district`: must be one of the 25 values in `SRI_LANKA_DISTRICTS`.
  8. `paymentMethod`: `'COD' | 'BANK_TRANSFER' | 'PAYHERE_READY'`.

- **Payment Method Behavior:**
  - `COD`: sets `status = 'PENDING_CONFIRMATION'`.
  - `BANK_TRANSFER`: sets `status = 'AWAITING_BANK_SLIP'`, attaches `bankTransferDetails` from `storeConfig.bankTransfer` with `reference: orderNumber`.
  - `PAYHERE_READY`: sets `status = 'PAYMENT_PENDING'`. If `NEXT_PUBLIC_PAYHERE_MERCHANT_ID` and `PAYHERE_MERCHANT_SECRET` are configured, computes the PayHere MD5 checkout hash server-side and returns `payherePayload` (`enabled: true`); otherwise returns `payherePayload` with `enabled: false` and clear setup note so Frontend shows graceful PayHere-ready fallback without crashing.

- **Response `201 Created`:** `ApiSuccessResponse<CheckoutOrder>`
  ```json
  {
    "ok": true,
    "data": {
      "orderId": "ord_01jex8k2p9",
      "orderNumber": "CTC-20261207-4821",
      "status": "PENDING_CONFIRMATION",
      "paymentMethod": "COD",
      "items": [
        {
          "productId": "prod-ovs-001",
          "sku": "CTC-OVS-001",
          "slug": "colombo-heavyweight-oversized-tee",
          "name": "Colombo Heavyweight Oversized Tee",
          "colorId": "jet-black",
          "colorName": "Jet Black",
          "colorHex": "#161618",
          "size": "L",
          "quantity": 2,
          "unitPriceLkr": 3450,
          "lineTotalLkr": 6900,
          "image": "/images/products/colombo-heavyweight-oversized-tee/jet-black-front.webp",
          "gsmLabel": "240 GSM Heavyweight",
          "fit": "Oversized"
        }
      ],
      "subtotalLkr": 6900,
      "deliveryZone": "COLOMBO",
      "deliveryFeeLkr": 350,
      "totalLkr": 7250,
      "freeDeliveryApplied": false,
      "currency": "LKR",
      "customer": {
        "fullName": "Kavinda Perera",
        "phone": "0741134881",
        "email": "kavinda@example.com",
        "streetAddress": "No. 24, Temple Road",
        "city": "Nugegoda",
        "district": "Colombo",
        "notes": "Call before arriving"
      },
      "whatsappSummaryUrl": "https://wa.me/94741134881?text=...",
      "createdAt": "2026-12-07T20:35:00+05:30"
    }
  }
  ```

- **Error Responses:** `400 VALIDATION_ERROR`, `404 NOT_FOUND`, `409 OUT_OF_STOCK`.

---

### 5.3 `POST /api/custom-quotes`
Logs a custom/bulk printing quote request (`DTF`, `SCREEN_PRINT`, or `EMBROIDERY`) and returns the server-computed LKR estimate breakdown and WhatsApp pre-filled quote URL.

- **Accepted Content-Types:**
  - `application/json` (`CustomBulkQuoteRequest` — artwork already uploaded or `needsDesignHelp: true` / filename metadata)
  - `multipart/form-data` (fields as JSON `payload` string + optional `artwork` file)
- **Artwork File Constraints (when file attached):**
  - Extensions: `.png`, `.svg`, `.pdf`, `.ai`, `.eps`
  - Allowed MIME types: `image/png`, `image/svg+xml`, `application/pdf`, `application/postscript`, `application/illustrator`
  - Max file size: `15 MB` (`15 * 1024 * 1024` bytes; configurable up to 25 MB). Exceeding returns `413 PAYLOAD_TOO_LARGE`.
  - If `artwork` is omitted and `needsDesignHelp` is `false`, server allows quote submission with `artworkStatus = 'Pending / Will share on WhatsApp'` or validates per UI flow; never reject a valid contactable quote just for missing vector art when `needsDesignHelp: true`.
- **Validation Rules:**
  - `garmentStyleId` in `customPrinting.garmentStyles`.
  - `printMethod` in `['DTF', 'SCREEN_PRINT', 'EMBROIDERY']`.
  - `quantity`: integer `1..10000`, and `quantity >= method.minQty` (else `422 MOQ_NOT_MET`).
  - `placements`: non-empty array of valid `PrintPlacement` values.
  - `screenColorCount`: integer `1..4` when `SCREEN_PRINT` (default `1`).
  - `contactName`: `2..100` chars; `deliveryCity`: `2..80` chars.
  - `phone`: validated & normalized via `SL_MOBILE_INPUT_REGEX`.
  - `sizeBreakdown` (optional): if provided, sum of breakdown values must not exceed `quantity` (or must equal `quantity` if all sizes filled).
- **Response `201 Created`:** `ApiSuccessResponse<CustomBulkQuote>` (generates `quoteNumber` like `QT-20261207-104`).

---

### 5.4 `POST /api/contact`
Handles general inquiries, order status checks, and 7-day size exchange requests from `/contact`.

- **Request Body (`ContactInquiryRequest`):**
  ```json
  {
    "name": "Dineth Rajapaksa",
    "phone": "077 234 5678",
    "email": "dineth@example.com",
    "topic": "SIZE_EXCHANGE",
    "orderId": "CTC-20261207-4821",
    "message": "Need to swap size L to M on my unworn tee."
  }
  ```
- **Validation Rules:**
  - `name`: `2..100` chars.
  - `phone`: validated & normalized via `SL_MOBILE_INPUT_REGEX`.
  - `email`: optional valid email.
  - `topic`: `'ORDER_STATUS' | 'SIZE_EXCHANGE' | 'CUSTOM_BULK' | 'GENERAL'`.
  - `orderId`: optional string (`3..40` chars).
  - `message`: `10..2000` chars.
- **Response `201 Created`:** `ApiSuccessResponse<ContactInquiry>` with `inquiryId` (e.g., `INQ-20261207-009`).

---

### 5.5 `POST /api/payments/payhere/notify` (Webhook Stub)
PayHere Instant Payment Notification (IPN) endpoint called server-to-server by PayHere after online checkout.

- **Content-Type:** `application/x-www-form-urlencoded` (PayHere standard) or `application/json` in local test harnesses.
- **Payload (`PayHereNotifyPayload`):** `merchant_id`, `order_id`, `payment_id`, `payhere_amount`, `payhere_currency`, `status_code`, `md5sig`, `method`, `status_message`.
- **Signature Verification Algorithm (PayHere Standard):**
  ```ts
  // Uppercase MD5 hex helper
  const md5Upper = (input: string) =>
    crypto.createHash('md5').update(input).digest('hex').toUpperCase();

  const localSig = md5Upper(
    merchant_id +
      order_id +
      payhere_amount +
      payhere_currency +
      status_code +
      md5Upper(process.env.PAYHERE_MERCHANT_SECRET ?? '')
  );

  const isValid =
    Boolean(process.env.PAYHERE_MERCHANT_SECRET) &&
    merchant_id === process.env.NEXT_PUBLIC_PAYHERE_MERCHANT_ID &&
    localSig === md5sig.toUpperCase();
  ```
- **Stub & Status Mapping Behavior:**
  1. If `PAYHERE_MERCHANT_SECRET` is not configured, return `501 Not Implemented` (or `202 Accepted` `{ stub: true }` only when `PAYHERE_SANDBOX=true` in dev — never mark an order `PAID` without valid `md5sig`).
  2. If `isValid === false`, return `401 Unauthorized` (`INVALID_SIGNATURE`).
  3. Verify `payhere_currency === 'LKR'` and `Math.round(Number(payhere_amount)) === order.totalLkr`.
  4. Map PayHere `status_code`:
     - `'2'` (Success) -> update order `status = 'PAID'` (idempotent if already `'PAID'`).
     - `'0'` (Pending) -> keep `'PAYMENT_PENDING'`.
     - `'-1'` (Cancelled) / `'-2'` (Failed) / `'-3'` (Chargedback) -> set `'CANCELLED'` or log failure without marking paid.
  5. Return `200 OK` `{ "ok": true, "received": true }`.

---

## 6. WhatsApp Payload Builder Helper Specification

All WhatsApp order and quote links target the configurable Sri Lanka number (`WHATSAPP_NUMBER_INTL = '94741134881'` from `0741134881`, `NEXT_PUBLIC_WHATSAPP_NUMBER`).

### 6.1 Base URL Construction
```ts
export function buildWhatsAppUrl(
  message: string,
  phoneIntl: string = WHATSAPP_NUMBER_INTL
): string {
  const cleanDigits = phoneIntl.replace(/\D/g, '');
  return `https://wa.me/${cleanDigits}?text=${encodeURIComponent(message)}`;
}
```
> **Implementation Note:** Build plain unencoded newline strings (`\n`) and pass the full message once through `encodeURIComponent(message)`. Never double-encode `%0A` inside template literals. Keep payload length under `1,800` characters so Android/iOS WhatsApp deep links never truncate.

### 6.2 `buildWhatsAppRetailOrderUrl(order)`
Formats cart or confirmed order details matching `docs/03-copy-content.json` (`whatsappTemplates.retailOrder`):
```text
Hi Ceylon Tee Co.! I'd like to place an order:
Order Ref: #CTC-20261207-4821

*Items:*
- 2x Colombo Heavyweight Oversized Tee (Jet Black · Size L) — Rs. 6,900

*Subtotal:* Rs. 6,900
*Delivery (Colombo):* Rs. 350
*Total:* Rs. 7,250

*Delivery Details:*
Name: Kavinda Perera
Phone: 0741134881
Address: No. 24, Temple Road, Nugegoda (Colombo)
Payment: Cash on Delivery (COD)
```
- When `deliveryFeeLkr === 0`, format `*Delivery ({zone}):* FREE`.
- Format LKR numbers with `Intl.NumberFormat('en-LK')` (e.g., `Rs. 7,250`, zero decimals).

### 6.3 `buildWhatsAppProductInquiryUrl({ productName, sku, size, color, priceLkr, city })`
```text
Hi Ceylon Tee Co.! I'm interested in the *Colombo Heavyweight Oversized Tee* (SKU: CTC-OVS-001) in Size *L*, Colour *Jet Black* (Rs. 3,450). Is it available for delivery to Colombo?
```

### 6.4 `buildWhatsAppCustomQuoteUrl(quote)`
```text
Hi Ceylon Tee Co. Custom Print Team! I'd like a quote:
Quote Ref: #QT-20261207-104

*Garment:* Boxy Oversized Tee (220 GSM Combed Cotton)
*Method:* Screen Printing (2-Color)
*Quantity:* 50 pcs
*Est. Unit Band:* Rs. 1,480 – Rs. 1,740 / tee
*Placement:* Full Front, Full Back
*Target Date:* 2026-12-20
*Location:* Colombo
*Artwork Ready:* logo.svg (142 KB)
*Notes:* 15x M, 20x L, 15x XL

Contact: Achini S. (0771234567)
```

### 6.5 `buildWhatsAppBankSlipUrl({ orderNumber, totalLkr })`
Used on the `/checkout` Bank Transfer confirmation card:
```text
Hi Ceylon Tee Co.! Here is my bank transfer slip for Order #CTC-20261207-4821 (Total: Rs. 7,250).
```

---

## 7. Security, Rate Limiting & Environment Variables

### 7.1 Server-Only vs. Public Environment Variables (Aligned with `docs/00-devops-plan.md`)
- **Public (`NEXT_PUBLIC_*`):**
  - `NEXT_PUBLIC_SITE_URL` (`https://ceylonteeco.lk`)
  - `NEXT_PUBLIC_BRAND_NAME` (`Ceylon Tee Co.`)
  - `NEXT_PUBLIC_WHATSAPP_NUMBER` (`94741134881`)
  - `NEXT_PUBLIC_CURRENCY` (`LKR`)
  - `NEXT_PUBLIC_PAYHERE_MERCHANT_ID` (optional until live)
- **Server-Only (never prefixed with `NEXT_PUBLIC_`):**
  - `PAYHERE_MERCHANT_SECRET`
  - `PAYHERE_SANDBOX` (`true` | `false`)
  - `SHIPPING_COLOMBO_LKR` (default `350`)
  - `SHIPPING_OUTSTATION_LKR` (default `550`)
  - `FREE_DELIVERY_THRESHOLD_LKR` (default `7500`)
  - `ORDER_NOTIFY_EMAIL` / `SMTP_*`
  - `UPLOAD_STORAGE_URL` / `UPLOAD_TOKEN`

### 7.2 Abuse & Input Hardening
- Validate and strip unknown fields on every `POST` route (`zod` or explicit schema parser recommended in `src/lib/validation.ts`).
- Sanitize filenames on artwork uploads (`path.basename`, strip non-alphanumeric chars except `._-`, check extension + magic bytes/MIME).
- Enforce per-IP sliding-window rate limits on `POST /api/orders`, `POST /api/custom-quotes`, and `POST /api/contact` (e.g., max 15 requests/minute per IP) before production launch.
- Never log `PAYHERE_MERCHANT_SECRET`, full bank account numbers, or raw customer addresses in client-visible error responses.
