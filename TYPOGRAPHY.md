# CouponVault — Frontend Typography Direction

> **Status:** Frontend not yet initialized. This document records the approved typography system to apply when frontend development begins.

## Visual & Editorial Reference
Inspired by the clean editorial hierarchy of the reference screenshot:
- **Display & Headings (`DM Serif Display`):** Large, calm, high-contrast serif headlines with selective *italic* emphasis on key phrases (similar to *"Don't decode alone, **just speak.**"*).
- **UI & Body (`DM Sans`):** Crisp, modern geometric/humanist sans-serif for paragraphs, tracked uppercase kickers/eyebrows, navigation pills, buttons, form labels, inputs, and coupon metadata.

---

## Font Pairing & Loading

- **Headings / Display:** `'DM Serif Display', Georgia, serif`
  - Weights/styles to load: `400` (Regular) and `400 italic` (Italic)
  - Note: `DM Serif Display` is naturally expressive at weight `400`; do not apply synthetic bold (`font-weight: 700+`).
- **Body & UI:** `'DM Sans', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`
  - Weights to load: `400` (Regular), `500` (Medium), `600` (SemiBold)
  - Avoid `700`/`800` heavy weights except where strictly needed; establish hierarchy through scale, spacing, and serif/sans contrast.

### Google Fonts Reference (for future `index.html` or CSS/Next font config)
```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400..600;1,9..40,400..600&family=DM+Serif+Display:ital@0;1&display=swap"
  rel="stylesheet"
/>
```

---

## Responsive Type Scale & Hierarchy

| Role | Font Family | Style / Weight | Responsive Size (`clamp`) | Line Height | Letter Spacing | Usage in CouponVault |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Hero / Display (`h1`)** | `DM Serif Display` | `400` (+ selective `italic`) | `clamp(2.25rem, 4.8vw, 3.75rem)` | `1.10` | `-0.02em` | Main landing/dashboard headline with 1–2 italicized emphasis words |
| **Section Heading (`h2`)** | `DM Serif Display` | `400` (+ selective `italic`) | `clamp(1.75rem, 3vw, 2.5rem)` | `1.15` | `-0.015em` | Page sections (e.g., Vault Overview, Expiring Soon) |
| **Card / Subheading (`h3`)** | `DM Serif Display` | `400` | `clamp(1.25rem, 2vw, 1.625rem)` | `1.22` | `-0.01em` | Featured coupon titles, modal headers |
| **Eyebrow / Kicker** | `DM Sans` | `500`–`600` (Uppercase) | `0.75rem` (`12px`) | `1.3` | `0.09em` | Section labels, card step/category headers (e.g., `EXPIRES IN 3 DAYS`) |
| **Body Lead** | `DM Sans` | `400` | `clamp(1.0625rem, 1.4vw, 1.1875rem)` | `1.6` | `0` | Hero subcopy & introductory descriptions (`max-width: 62ch`) |
| **Body Default** | `DM Sans` | `400` | `1rem` (`16px`) | `1.55` | `0` | Descriptions, coupon terms, notes |
| **UI / Nav / Buttons / Inputs** | `DM Sans` | `500` (buttons/nav) / `400` (inputs) | `0.9375rem` (`15px`) – `1rem` (`16px`) | `1.4` | `0` | Navbar links, action buttons, form inputs, filters |
| **Labels & Metadata** | `DM Sans` | `500` | `0.8125rem` (`13px`) – `0.875rem` (`14px`) | `1.4` | `0.01em` | Form labels, store tags, expiry dates, coupon codes |

---

## Implementation Rules for CouponVault Frontend

1. **Global Application:** Set `DM Sans` on `html, body` and explicitly inherit `font-family: inherit` on `button, input, select, textarea` so browser defaults never leak into form controls.
2. **Heading Consistency:** Apply `DM Serif Display` (`font-weight: 400`) across `h1, h2, h3` (and `.font-display` utility). Use `<em>` or an italic span selectively for 1–3 highlighted words per display heading rather than italicizing entire paragraphs.
3. **Numerical Clarity:** Use `font-variant-numeric: tabular-nums` on `DM Sans` for discount percentages, prices, savings totals, and expiry dates so coupon cards align cleanly.
4. **Restrained Weight:** Keep UI weights at `400`, `500`, and `600`. Avoid `700`/`800` bold clutter.
5. **Accessibility & Readability:**
   - Maintain a minimum `16px` (`1rem`) base body size and `>= 12px` for uppercase kickers.
   - Ensure WCAG AA contrast (`>= 4.5:1` for body/UI, `>= 3:1` for large serif display text).
   - Preserve existing layout structure and interactive behavior when applying these tokens to future frontend components.
