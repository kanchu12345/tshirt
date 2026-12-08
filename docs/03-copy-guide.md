# Copywriting & Editorial Guide — Ceylon Tee Co.

- **Project:** Ceylon Tee Co. (Working Placeholder — `H:\web developments\tshrits`)
- **Phase:** Phase 2 — Copywriting & Content
- **Prepared By:** Copywriter
- **Date:** 2026-12-07
- **Upstream Input:** `docs/01-research.md`, `docs/PROJECT_PLAN.md`
- **Machine-Readable Copy Source:** `docs/03-copy-content.json`

---

## 1. Brand Voice & Sri Lankan Positioning

**Voice Profile:** Confident, straightforward, warm, and locally grounded—never overly corporate or stuffed with artificial streetwear hype.

- **Clarity Over Jargon:** Sri Lankan buyers make fast decisions on mobile screens. Lead with tangible proof: exact fabric weight (`180 GSM` vs. `240 GSM`), fit silhouette (`Boxy Oversized` vs. `Regular`), LKR price (`Rs. 1,950`), and delivery speed (`Colombo 1–2 days`).
- **Natural Local Grounding:** Reference real Sri Lankan contexts naturally—Colombo humidity, daily commutes, university tech fests, Peradeniya/Kandy/Galle/Nugegoda delivery realities, and the local courier no-open-box rule—while keeping the English crisp, international-ready, and easy to scan.
- **Dual-Audience Tone Balance:**
  - **Retail D2C Shoppers:** Tactile, visual, and fit-reassuring (*"thick 2.5 cm ribbed collar that never sags"*).
  - **Custom & Bulk Buyers (Corporate, Uni Clubs, Events):** Transparent, educational, and speed-focused (*"DTF vs. Screen Print explained before you quote; digital mockup on WhatsApp before printing"*).

---

## 2. Formatting & Localization Rules

1. **Currency (`LKR` / `Rs.`):**
   - Always format whole rupees cleanly without trailing decimals on product cards and tier ranges: `Rs. 3,450`, `Rs. 7,500`, `Rs. 1,190 – 1,550 / tee`.
   - Use comma thousand separators consistently.
2. **Measurements (`cm` & `in`):**
   - Always provide both `cm` and `in` in the Size Guide, paired with the flat-lay pit-to-pit measurement tip.
   - Keep garment measurements explicitly labelled as *finished garment measurements*, distinct from body size.
3. **Contact & WhatsApp (`074 113 4881`):**
   - Display format for UI readability: `074 113 4881`.
   - Deep-link international format (`wa.me`): `94741134881` (from raw `0741134881`).
   - Pre-filled WhatsApp templates in `03-copy-content.json` use URL-encoded line breaks (`%0A`) and clear `{placeholder}` tokens for direct Frontend integration.
4. **Spelling & Mechanics:**
   - Standard Sri Lankan / Commonwealth English (`colour`, `colourfast`, `centimetres`, `organisation`, `favourite`) is used consistently across all customer-facing copy.

---

## 3. Mobile-First Copy Length Guardrails (`360px` Android Viewports)

To prevent horizontal overflow, awkward wrapping, or clipped CTAs on `360px`–`412px` Android Chrome screens:

- **Announcement Bar:** Use `announcementBar.mobileCompact` (`Islandwide COD · Free Delivery Rs. 7,500+` — 41 chars) on narrow mobile screens, and `primary` / `secondary` on `sm:`/`md:` and wider.
- **Hero Headline & CTAs:** Kept to 6 words (`Heavyweight Comfort. Built for the Island.`) so it wraps cleanly into 2–3 lines above the fold with dual button labels under 20 characters (`Shop Collection`, `Custom & Bulk Orders`).
- **Product Card Copy:** `shortCardCopy` is capped at 1 concise sentence (~65–85 characters) so 2-column mobile product grids keep uniform card heights.
- **Nav Labels:** Short single- or two-word labels (`Shop All`, `Oversized`, `Graphic Tees`, `Essentials`, `Custom & Bulk`, `Size Guide`, `Quality`, `FAQ`).

---

## 4. Conversion & Trust Copy Strategy

- **Addressing Fit Anxiety (Journey C):** Every SKU pairs `fitNotes` + `modelWearNote` with the `sizeGuide` flat-lay tip and a visible **7-Day Easy Size Exchange** reassurance.
- **Addressing Sri Lankan Courier Friction:** Both the FAQ and Returns section proactively state that local couriers do not allow open-box try-ons at the doorstep before payment, turning a potential surprise into trust via transparent flat-lay sizing and reverse-pickup swaps.
- **COD RTO Protection:** Checkout COD copy explicitly states that Ceylon Tee Co. sends a quick WhatsApp/SMS confirmation to the buyer's `07X` mobile number prior to dispatch.
- **AOV Lift:** The Cart Drawer free-shipping progress bar anchors at **Rs. 7,500**, pairing naturally with the **Everyday Essentials 3-Pack Bundle (Rs. 5,250)** or two oversized tees (`Rs. 3,450 + Rs. 3,650 = Rs. 7,100` -> one basic away from free shipping).
- **Custom & Bulk Education:** Print methods clearly differentiate **DTF** (10+ pcs / full colour / zero screen fee), **Screen Print** (20+ pcs / 1–4 solid colours / lowest bulk cost), and **Embroidery** (6+ pcs / corporate stitched finish) so buyers self-qualify before tapping WhatsApp.

---

## 5. Placeholder & Unverified Data Inventory (Confirm Before Production)

The following items in `03-copy-content.json` are working Sri Lanka-tailored placeholders created from `docs/PROJECT_PLAN.md` and `docs/01-research.md`:

| Item | Current Placeholder Value | Action Needed Before Launch |
| :--- | :--- | :--- |
| **Brand Name** | `Ceylon Tee Co.` | Confirm final registered brand name & domain. |
| **WhatsApp / Phone** | `0741134881` (`074 113 4881`) | Confirm active business WhatsApp number. |
| **Sample SKUs & Prices** | 8 SKUs (`CTC-OVS-001` to `CTC-BND-001`, Rs. 1,950–5,250) | Replace with actual inventory SKUs, stock counts, and product photos. |
| **Size Chart Numbers** | Realistic industry-standard `XS`–`XXL` flat-lay cm/in specs | Verify against physical factory garment measurements before printing hangtags/launch. |
| **Bulk LKR Tier Rates** | Indicative bands (Rs. 1,190–2,650 / tee) | Confirm final printer & blank garment cost margins. |
| **Bank Transfer Details** | `[Placeholder]` bank/account fields | Insert real business bank account name, bank, branch, and account number. |
| **Testimonials** | 3 sample Sri Lankan customer quotes | Replace with real verified customer reviews post-launch. |
| **Design Credit** | `Infinite Design` (`https://infiniteweb.dev/`) | Keep active in footer as requested. |
