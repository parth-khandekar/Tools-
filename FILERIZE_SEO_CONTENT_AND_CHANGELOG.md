# FileRize — SEO Content & Implementation Changelog

**Brand:** FileRize  
**Tagline:** Smart Tools. Simple Files. (`[SUPPLIED MATERIAL]`)  
**Preferred Canonical Host:** `https://www.filerize.online/` (`[LIVE VERIFIED]` — `https://filerize.online/` permanently `308` redirects to `https://www.filerize.online/`)  
**Audit Date:** 25 December 2026  

## Evidence Labels Used in This Document

- **`[LIVE VERIFIED]`**: Directly observed against `https://filerize.online/` / `https://www.filerize.online/` or locally rendered browser verification.
- **`[SOURCE VERIFIED]`**: Confirmed directly in repository source code, tool algorithms, configuration, or tests.
- **`[SUPPLIED MATERIAL]`**: Provided directly in owner-supplied prompt/brief or logo asset sheet (`public/assets/aistudio/FileRize_Logo_Variations_Sheet__1__db000a0d.png`).
- **`[EDITORIAL JUDGMENT]`**: Content, UX, or SEO editorial assessment based on page clarity and usability.
- **`[INFERENCE]`**: Reasonable technical/search deduction from verified signals, pending direct Search Console or analytics confirmation.
- **`[UNVERIFIED]`**: Requires owner legal/operational confirmation.
- **`[ANALYTICS REQUIRED]`**: Requires Google Search Console, GA4, or real-user CrUX/field data (never fabricated).

---

## 1. Executive Summary

- **Platform Stack (`[SOURCE VERIFIED]`):** React 19 SPA on Vite 8 + TypeScript, styled with Tailwind CSS v4, Express 4 + Drizzle ORM + PostgreSQL + Firebase Auth backend (serverless handler at `api/index.ts` and local dev entry at `server.ts`).
- **Live Domain & Deployment Findings (`[LIVE VERIFIED]`):**
  - `https://filerize.online/` issues an HTTP `308` permanent redirect to `https://www.filerize.online/`.
  - At audit start, `https://www.filerize.online/` served an older pre-rebrand deployment (`/assets/index-BjRqd2dA.js`) containing legacy brand references and returned `500 FUNCTION_INVOCATION_FAILED` on `/robots.txt` and `/sitemap.xml`.
- **Key Technical & Content Improvements Applied Locally (`[SOURCE VERIFIED]`):**
  1. Built static `public/robots.txt`, `public/sitemap.xml` (26 canonical `https://www.filerize.online/...` URLs), and `public/site.webmanifest`, updating `vercel.json` so static SEO/icon assets serve directly from `dist/` without invoking serverless functions.
  2. Generated the complete FileRize logo and icon pack (`public/filerize-logo-horizontal.png`, `public/filerize-icon-192.png`, `public/filerize-icon-512.png`, `public/apple-touch-icon.png`, `public/favicon-16.png`, `public/favicon-32.png`, `public/favicon-48.png`, `public/favicon.ico`, `favicon.ico`) preserving aspect ratio and transparency.
  3. Updated `index.html`, `src/lib/seo.ts`, `src/pages/HomePage.tsx`, `Header.tsx`, and `Footer.tsx` for consistent FileRize branding, `og:image`/`twitter:image`, dynamic canonical URLs, `Organization`/`WebSite` JSON-LD, and accessible logo link labels (`FileRize`).
  4. Added `ToolNotFoundState` (`noindex, nofollow`) on unknown `/tools/<slug>` URLs in `src/pages/ToolDetailPage.tsx` to eliminate soft-404 indexability.
  5. Expanded all 14 tool pages (`src/config/tools.ts`) and all 5 category pages (`src/pages/CatalogPage.tsx`) with accurate UI-matched steps, source-verified formats/limits, distinctive editorial guides, non-repeating FAQs, and contextual cross-links.
- **Analytics & Field Data Limitation (`[ANALYTICS REQUIRED]`):** No Google Search Console export, GA4/Tag Manager script, or CrUX field dataset is present in the repository or session. Search volumes, keyword difficulty, impressions, clicks, and Core Web Vitals field numbers are intentionally omitted.

---

## 2. Verified Route Inventory (26 Indexable + 1 Noindex Account + Soft-404 Guard)

| Route | Type | Tool Status | Primary Task | Verified Inputs | Verified Outputs | Verified Limits | Processing | Indexability |
|---|---|---|---|---|---|---|---|---|
| `/` | Home | Working | Discover FileRize tools, search registry, browse categories | Search query | Navigable tool/category links | 14 tools indexed in search | Browser JS | `index, follow` |
| `/tools` | Directory | Working | Filter all 14 working utilities by category or query | Filter query / category | Filtered tool cards | 14 tools, 5 categories | Browser JS | `index, follow` |
| `/pdf-tools` | Category | Working | Browse 6 PDF utilities and compare capabilities | Filter query | Links to 6 PDF tools | 6 active PDF tools | Browser JS | `index, follow` |
| `/image-tools` | Category | Working | Browse 4 image utilities and compare workflows | Filter query | Links to 4 image tools | 4 active image tools | Browser JS | `index, follow` |
| `/text-tools` | Category | Working | Browse text analysis utility | Filter query | Link to Word Counter | 1 active text tool | Browser JS | `index, follow` |
| `/developer-tools` | Category | Working | Browse developer utilities | Filter query | Links to JSON Formatter, QR Generator | 2 active developer tools | Browser JS | `index, follow` |
| `/calculators` | Category | Working | Browse percentage/tax calculator | Filter query | Link to Percentage Calculator | 1 active calculator | Browser JS | `index, follow` |
| `/tools/image-to-pdf` | Tool | Working | Combine photos/scans into ordered PDF | `PNG`, `JPG/JPEG` | `PDF` (`filerize-images.pdf`) | Max 30 files, 25 MB/file; A4/Letter/Fit; margin 0/24/48 pt | Browser (`pdf-lib`) | `index, follow` |
| `/tools/merge-pdf` | Tool | Working | Join multiple PDFs in custom order | `PDF` (unencrypted) | `PDF` | 2–20 files, 50 MB/file | Browser (`pdf-lib`) | `index, follow` |
| `/tools/split-pdf` | Tool | Working | Extract page ranges or split every page | `PDF` (unencrypted) | `PDF` or `ZIP` (PDFs) | 1 file, max 50 MB | Browser (`pdf-lib`, `jszip`) | `index, follow` |
| `/tools/rotate-pdf` | Tool | Working | Rotate all or selected PDF pages by 90°/180°/270° | `PDF` (unencrypted) | `PDF` (`<name>-rotated.pdf`) | 1 file, max 50 MB | Browser (`pdf-lib`) | `index, follow` |
| `/tools/pdf-to-image` | Tool | Working | Render PDF pages to PNG or JPG images | `PDF` (unencrypted) | `PNG`, `JPG`, `ZIP` | 1 file, max 50 MB; max 25 pages/run; 1x/1.5x/2x scale | Browser (`pdfjs-dist`, Canvas, `jszip`) | `index, follow` |
| `/tools/pdf-compressor` | Tool | Working | Reduce PDF file size with presets/target/DPI controls | `PDF` (unencrypted) | `PDF` | 1 file, max 100 MB; quality 10–100; target is goal, not guarantee | Browser (`pdfjs-dist`, `pdf-lib`, `CompressionStream`) | `index, follow` |
| `/tools/image-compressor` | Tool | Working | Reduce image file size with quality & dimension caps | `PNG`, `JPG/JPEG`, `WebP` | `JPG`, `PNG`, `WebP` | 1 file, max 25 MB; quality 20%–95%; max dim Original/1920/1280/800 | Browser (`browser-image-compression`, Canvas) | `index, follow` |
| `/tools/image-resizer` | Tool | Working | Scale image pixel width and height | `PNG`, `JPG/JPEG`, `WebP` | Same as input (`PNG`, `JPG`, `WebP`) | 1 file, max 25 MB; width/height 1–8000 px | Browser (HTML5 Canvas) | `index, follow` |
| `/tools/image-converter` | Tool | Working | Convert images across WebP, PNG, and JPG | `PNG`, `JPG/JPEG`, `WebP`, `GIF` | `PNG` (lossless), `JPG`, `WebP` | 1 file, max 25 MB; animated GIF exports static frame | Browser (HTML5 Canvas) | `index, follow` |
| `/tools/image-cropper` | Tool | Working | Crop image pixels visually or by aspect ratio | `PNG`, `JPG/JPEG`, `WebP` | Same as input (`PNG`, `JPG`, `WebP`) | 1 file, max 25 MB; Freeform, 1:1, 4:3, 16:9 | Browser (HTML5 Canvas) | `index, follow` |
| `/tools/word-counter` | Tool | Working | Live text counts, reading time, and case cleanups | Plain text | Metrics + transformed text | Reading time estimates at 200 wpm | Browser JS | `index, follow` |
| `/tools/json-formatter` | Tool | Working | Format, validate, sort keys, and minify JSON | JSON string | Formatted/Minified `.json` | Strict RFC 8259 syntax; browser RAM bounded | Browser (`JSON.parse/stringify`) | `index, follow` |
| `/tools/qr-code-generator` | Tool | Working | Generate static PNG or SVG QR codes | URL / Plain text | `PNG`, `SVG` | 256/320/512/1024 px; EC L/M/Q/H; contrast affects scan | Browser (`qrcode`) | `index, follow` |
| `/tools/percentage-calculator` | Tool | Working | Compute % shares, % change, and discounts/tax | Numeric inputs | Breakdown values | Division-by-zero guarded | Browser JS | `index, follow` |
| `/about` | Info | Working | Explain FileRize purpose and browser approach | — | Static content + links | Owner details unexpanded | Static/SPA | `index, follow` |
| `/contact` | Support | Working | Submit tool questions, suggestions, or bug reports | Message, category rating | Saved feedback entry (`/api/feedback`) | Min 3 chars, max 1000 chars; requires DB for API write | Express + Postgres | `index, follow` |
| `/faq` | Support | Working | Answer platform-level usage, format, and privacy questions | — | FAQ cards + policy/tool links | — | Static/SPA | `index, follow` |
| `/privacy` | Policy | Working | Detail browser processing, optional accounts, feedback storage | — | Policy text | Operator legal specifics flagged `[UNVERIFIED]` | Static/SPA | `index, follow` |
| `/terms` | Legal | Working | Outline service scope, backups, and as-is disclaimer | — | Terms text | Governing-law wording flagged `[UNVERIFIED]` | Static/SPA | `index, follow` |
| `/dashboard` | Account | Auth-gated | Manage profile, preferences, and tool metadata history | Auth token, profile edits | User dashboard data | Requires Firebase/session auth + DB | Express + Postgres + Firebase | `noindex, nofollow` |
| `/tools/:unknown` | Soft-404 Guard | N/A | Recover users from mistyped tool URLs | — | Link to `/tools` | Renders `ToolNotFoundState` | Client router | `noindex, nofollow` |

---

## 3. Keyword & Search-Intent Map (25 Dec 2026)

*Scope/Limitation (`[ANALYTICS REQUIRED]`): Search volume, CPC, and Google Search Console impressions/clicks are unavailable. Query targeting below reflects task/intent disambiguation (`[EDITORIAL JUDGMENT]` / `[INFERENCE]`) rather than fabricated volume figures.*

| URL | Primary Intent | Primary Query Target | Secondary Terms | Confidence |
|---|---|---|---|---|
| `/` | Navigational / Overview | `filerize online file tools` | `browser file tools`, `pdf and image tools online` | `[INFERENCE]` |
| `/tools` | Directory / Task Discovery | `online pdf image text tools directory` | `browser utility tools list` | `[INFERENCE]` |
| `/pdf-tools` | Category Exploration | `online pdf tools` | `compress merge split rotate pdf` | `[INFERENCE]` |
| `/image-tools` | Category Exploration | `online image tools` | `compress resize crop convert images` | `[INFERENCE]` |
| `/text-tools` | Category Exploration | `online text tools` | `word and character counter tool` | `[INFERENCE]` |
| `/developer-tools` | Category Exploration | `online developer tools` | `json formatter and qr code generator` | `[INFERENCE]` |
| `/calculators` | Category Exploration | `online percentage calculator` | `discount and tax percentage tools` | `[INFERENCE]` |
| `/tools/image-to-pdf` | Transactional Utility | `image to pdf converter` | `jpg to pdf`, `png to pdf`, `combine photos to pdf` | `[SOURCE VERIFIED]` |
| `/tools/merge-pdf` | Transactional Utility | `merge pdf files online` | `combine pdf`, `join pdf documents` | `[SOURCE VERIFIED]` |
| `/tools/split-pdf` | Transactional Utility | `split pdf online` | `extract pdf pages`, `pdf page range extractor` | `[SOURCE VERIFIED]` |
| `/tools/rotate-pdf` | Transactional Utility | `rotate pdf pages online` | `fix sideways pdf permanently`, `turn pdf 90 degrees` | `[SOURCE VERIFIED]` |
| `/tools/pdf-to-image` | Transactional Utility | `pdf to png and jpg converter` | `export pdf pages as images`, `pdf to image` | `[SOURCE VERIFIED]` |
| `/tools/pdf-compressor` | Transactional Utility | `compress pdf online` | `reduce pdf file size`, `shrink pdf to target size` | `[SOURCE VERIFIED]` |
| `/tools/image-compressor` | Transactional Utility | `compress images online` | `reduce jpg png webp size`, `shrink photo file` | `[SOURCE VERIFIED]` |
| `/tools/image-resizer` | Transactional Utility | `image resizer online` | `resize image dimensions pixels`, `lock aspect ratio resize` | `[SOURCE VERIFIED]` |
| `/tools/image-converter` | Transactional Utility | `image format converter online` | `png to webp`, `webp to jpg`, `png to jpg background color` | `[SOURCE VERIFIED]` |
| `/tools/image-cropper` | Transactional Utility | `crop image online` | `aspect ratio photo cropper`, `1:1 square image crop` | `[SOURCE VERIFIED]` |
| `/tools/word-counter` | Transactional Utility | `word and character counter` | `characters without spaces count`, `reading time calculator` | `[SOURCE VERIFIED]` |
| `/tools/json-formatter` | Transactional Utility | `json formatter and validator` | `pretty print json`, `minify json`, `sort json keys` | `[SOURCE VERIFIED]` |
| `/tools/qr-code-generator` | Transactional Utility | `qr code generator png svg` | `url to qr code`, `static svg qr maker` | `[SOURCE VERIFIED]` |
| `/tools/percentage-calculator` | Transactional Utility | `percentage and discount calculator` | `percentage change formula`, `discount plus tax calculator` | `[SOURCE VERIFIED]` |

---

## 4. Claim & Evidence Ledger

| Claim ID | Page(s) | Claim Published | Verification Evidence | Status | Required Action |
|---|---|---|---|---|---|
| `CLM-01` | Home, Privacy, Tool Shell | Files and text in all 14 current tools are processed locally in the browser without server upload. | Inspected all 14 components in `src/features/*`; zero file-upload `fetch` calls exist; tools use `pdf-lib`, `pdfjs-dist`, `jszip`, `browser-image-compression`, HTML5 Canvas, `qrcode`, and native JS. | Verified (`[SOURCE VERIFIED]`) | Maintain separation if adding future server-processed tools. |
| `CLM-02` | Home, FAQ, Privacy, Dashboard | Signed-in accounts store profile display name, email, theme/language prefs, feedback messages, and tool activity metadata (`toolSlug`, `toolName`, `status`, timestamp)—never file contents. | Verified Express routes and schema in `src/server/createApp.ts` and `src/db/schema.ts`. | Verified (`[SOURCE VERIFIED]`) | None. |
| `CLM-03` | Home, FAQ | Public browser tools currently on FileRize require no payment or mandatory registration. | Checked `src/App.tsx` and `src/features/*`: all 14 routes render directly without paywalls or auth walls; `/dashboard` is optional. | Verified (`[SOURCE VERIFIED]`) | Update copy if paid tiers are ever introduced. |
| `CLM-04` | Tool Pages (`src/config/tools.ts`) | Exact file limits (PDF Compressor 100 MB; Merge/Split/Rotate/PDF-to-Image 50 MB; Image tools & Image-to-PDF 25 MB, max 30 files; PDF-to-Image max 25 rendered pages; Resizer 1–8000 px). | Checked `src/utils/fileValidation.ts` and each feature file (`MergePdfTool.tsx` had max 20 files / 50 MB per file—corrected copy from prior "15 files" mismatch). | Verified (`[SOURCE VERIFIED]`) | None. |
| `CLM-05` | PDF Compressor, Image Compressor | Target size and percentage settings act as guidance rather than guaranteed exact byte outputs. | Checked `pdfCompressorMath.ts` / `PdfCompressorTool.tsx` and `ImageCompressorTool.tsx`; recompression depends on source encoding and quality floor. | Verified (`[SOURCE VERIFIED]`) | None. |
| `CLM-06` | Home / Hero / Meta | Brand name is `FileRize` and tagline is `Smart Tools. Simple Files.` | Owner prompt + `FileRize_Logo_Variations_Sheet__1__db000a0d.png`. | Verified (`[SUPPLIED MATERIAL]`) | Deploy build to update live site. |
| `CLM-07` | Privacy & Terms | Legal operator identity, physical jurisdiction, governing law, and GDPR/CCPA data-processor disclosures. | Checked `InfoPages.tsx`—explicit operator notes retained because business legal details were not supplied. | Unverified (`[UNVERIFIED]`) | Owner/counsel must review and populate entity & contact details. |

---

## 5. Content & Metadata Specifications Implemented

### Core & Info Pages
- **Home (`/`)**
  - **Title:** `FileRize – Online File Tools for PDF, Images & Text`
  - **Meta Description:** `Use FileRize to compress PDFs, optimize and convert images, format JSON, generate QR codes, and handle everyday digital file tasks directly in your browser.`
  - **Canonical:** `https://www.filerize.online/`
  - **H1:** `Simple Online Tools for Everyday File Tasks` (Eyebrow: `SMART TOOLS. SIMPLE FILES.`)
  - **JSON-LD:** `Organization` (with `logo: https://www.filerize.online/filerize-logo-horizontal.png`) + `WebSite`
- **All Tools Directory (`/tools`)**
  - **Title:** `All Online Tools – PDF, Image, Text & Calculators | FileRize`
  - **Meta Description:** `Browse every working browser-based utility on FileRize for PDF documents, images, text analysis, JSON formatting, QR codes, and calculations.`
  - **Canonical:** `https://www.filerize.online/tools`
  - **H1:** `All Online Tools`
  - **JSON-LD:** `BreadcrumbList`
- **Category Pages (`/pdf-tools`, `/image-tools`, `/text-tools`, `/developer-tools`, `/calculators`)**
  - Rendered via `CatalogPage.tsx` with unique category SEO titles/descriptions, H1s matching category names, intro paragraphs, interactive search, tool cards, **"How to Choose a [Category] Tool"**, **"Supported Formats & Limits"**, category-specific **Questions**, cross-category links, and `BreadcrumbList` JSON-LD.
- **About (`/about`)** — Title: `About FileRize – Practical Online Tools for Everyday Tasks`; Canonical: `/about`; H1: `About FileRize`.
- **Contact (`/contact`)** — Title: `Contact FileRize – Questions, Feedback and Support`; Canonical: `/contact`; H1: `Contact FileRize`. Working feedback submission form wired to `/api/feedback` (`toolSlug: 'general-contact'`) with clear field labels and privacy guidance.
- **FAQ (`/faq`)** — Title: `FileRize FAQ – Help with Online PDF and Image Tools`; Canonical: `/faq`; H1: `Frequently Asked Questions`. Covers platform, installation, free usage, format limits, failure troubleshooting, quality trade-offs, local vs. account storage, and support.
- **Privacy Policy (`/privacy`)** — Title: `Privacy Policy – FileRize`; Canonical: `/privacy`; H1: `Privacy Policy`.
- **Terms of Service (`/terms`)** — Title: `Terms of Service – FileRize`; Canonical: `/terms`; H1: `Terms of Service`.
- **Dashboard (`/dashboard`)** — Title: `Account Dashboard | FileRize`; `robots: noindex, nofollow`.
- **Unknown Tool Guard (`/tools/<unknown>`)** — Title: `Tool Not Found | FileRize`; `robots: noindex, nofollow`; canonical `/tools`.

### All 14 Tool Pages (`src/config/tools.ts` + `ToolPageShell.tsx`)
Every tool page emits `SoftwareApplication` + `BreadcrumbList` JSON-LD, unique title & meta description, browser-first privacy notice, UI-exact `howToSteps`, verified `limitations`, 2–3 distinct `editorialSections`, 2–7 non-repeating `faqs`, contextual `crossLinks`, `relatedTools` cards, and a tool feedback form:
1. `/tools/image-to-pdf` — `Image to PDF Converter – Combine JPG & PNG | FileRize` (H1: `Image to PDF`)
2. `/tools/merge-pdf` — `Merge PDF Files Online – Combine Documents | FileRize` (H1: `Merge PDF`)
3. `/tools/split-pdf` — `Split PDF Online – Extract Pages & Ranges | FileRize` (H1: `Split PDF`)
4. `/tools/rotate-pdf` — `Rotate PDF Pages Online – Fix Orientation | FileRize` (H1: `Rotate PDF`)
5. `/tools/pdf-to-image` — `PDF to PNG & JPG Converter – Export Pages | FileRize` (H1: `PDF to PNG / JPG`)
6. `/tools/pdf-compressor` — `Compress PDF Online – Reduce PDF File Size | FileRize` (H1: `Compress PDF Online`)
7. `/tools/image-compressor` — `Compress Images Online – Reduce Image Size | FileRize` (H1: `Compress Images Online`)
8. `/tools/image-resizer` — `Image Resizer – Change Image Dimensions Online | FileRize` (H1: `Image Resizer`)
9. `/tools/image-converter` — `Image Converter Online – Convert Image Formats | FileRize` (H1: `Convert Images Online`)
10. `/tools/image-cropper` — `Image Cropper – Crop Photos Online by Aspect Ratio | FileRize` (H1: `Image Cropper`)
11. `/tools/word-counter` — `Word & Character Counter – Online Text Analyzer | FileRize` (H1: `Word Counter`)
12. `/tools/json-formatter` — `JSON Formatter & Validator – Pretty Print & Minify | FileRize` (H1: `JSON Formatter`)
13. `/tools/qr-code-generator` — `QR Code Generator – PNG & SVG QR Maker | FileRize` (H1: `QR Code Generator`)
14. `/tools/percentage-calculator` — `Percentage & Discount Calculator – Online Math Tool | FileRize` (H1: `Percentage & Discount Calculator`)

---

## 6. Internal Linking Matrix (`[SOURCE VERIFIED]`)

| Source Page | Destination Pages | Anchor Patterns | Purpose | Status |
|---|---|---|---|---|
| Header Navigation | `/`, `/pdf-tools`, `/image-tools`, `/tools`, `/about`, `/contact`, (`/developer-tools` on mobile) | Exact category/page names; logo link `aria-label="FileRize"` | Primary site navigation & crawlability | Active |
| Footer Navigation | `/tools`, all 5 categories, 6 featured tools, `/about`, `/faq`, `/contact`, `/privacy`, `/terms` | Category names, tool names, platform links | Site-wide crawl paths & legal/support discovery | Active |
| Home (`/`) | `/tools`, `/pdf-tools`, `/image-tools`, all 5 categories, featured & quick-start tool links, `/faq`, `/privacy`, `/contact`, `/about` | `Explore All Tools`, `Browse PDF Tools`, `Compress PDF online`, etc. | Route discovery across core tasks | Active |
| Category Pages (`/:categorySlug`) | `/`, `/tools`, tools within category, sibling 4 category pages | Breadcrumbs, tool cards, `All 14 Tools`, category names | Hub-and-spoke discovery | Active |
| Each Tool Page (`/tools/:slug`) | `/`, `/:categorySlug`, 2 `crossLinks`, 3 `relatedTools`, `/faq` | Task-descriptive next-step links (e.g. `Extract pages > 25 first`) | Next-step workflow linking without indiscriminate sitewide stuffing | Active |
| Tool Not Found (`/tools/:unknown`) | `/tools` | `Browse All Tools` | Recover mistyped links without indexing soft-404s | Active |

---

## 7. Prioritized Audit & Changelog

| ID | Priority | Page / File | Finding | Evidence | Change Made / Status | Completion Test |
|---|---|---|---|---|---|---|
| `CHG-01` | **P0** | `public/robots.txt`, `public/sitemap.xml`, `vercel.json` | Live `https://www.filerize.online/robots.txt` & `sitemap.xml` returned Vercel `500 FUNCTION_INVOCATION_FAILED`; canonical host is `https://www.filerize.online/` (`308` from apex). | `[LIVE VERIFIED]` (`curl -sIL`) | Added static `public/robots.txt` & `public/sitemap.xml` anchored to `https://www.filerize.online` (26 URLs, excluding `/dashboard` & `/api/`) and excluded them from API/SPA rewrite in `vercel.json`. | Local build + HTTP fetch verified |
| `CHG-02` | **P0** | `src/config/tools.ts` (`merge-pdf`) | `merge-pdf` limitations stated "max 15 files" while `MergePdfTool.tsx` enforces `20` files (`50 MB` each). | `[SOURCE VERIFIED]` (`MergePdfTool.tsx`) | Corrected limitation copy to `2 to 20 PDF files with a 50 MB limit per file`. | `tools.test.ts` + inspection |
| `CHG-03` | **P1** | `src/pages/ToolDetailPage.tsx` | Unknown `/tools/<unknown>` URLs rendered a 200 SPA shell without `noindex`, creating soft-404 indexability risk. | `[SOURCE VERIFIED]` | Extracted `ToolNotFoundState` with `noindex: true` and canonical `/tools`. | Browser check on `/tools/nonexistent-tool` |
| `CHG-04` | **P1** | `index.html`, `src/lib/seo.ts`, `public/*` | Missing complete FileRize icon pack, `site.webmanifest`, `og:image`, and `twitter:image` social tags; stale legacy references possible in older deployment. | `[LIVE VERIFIED]` & `[SOURCE VERIFIED]` | Generated complete FileRize asset pack from supplied logo sheet, added `site.webmanifest`, wired icons + `og:image`/`twitter:image` + `Organization.logo` JSON-LD, set `aria-label="FileRize"`. | Visual inspection + DOM head check |
| `CHG-05` | **P1** | `src/config/tools.ts`, `src/pages/CatalogPage.tsx` | 11 remaining tool pages lacked `editorialSections` and `crossLinks`; 5 category pages lacked choosing guides, compatibility notes, and FAQs. | `[SOURCE VERIFIED]` | Populated bespoke UI-accurate `howToSteps`, `limitations`, `editorialSections`, non-repeating `faqs`, and `crossLinks` on all 14 tools and category guidance blocks in `CatalogPage.tsx`. | `tools.test.ts` + browser check |
| `CHG-06` | **P2** | `src/pages/HomePage.tsx`, `index.html` | Homepage H1/hero/CTA and metadata needed tightening around the FileRize brief (`Simple Online Tools for Everyday File Tasks`, `Smart Tools. Simple Files.`). | `[SUPPLIED MATERIAL]` & `[EDITORIAL JUDGMENT]` | Updated homepage title, description, H1, eyebrow, hero copy, and CTAs. | Live browser verification |
| `CHG-07` | **P3** | `src/pages/InfoPages.tsx` | Privacy/Terms require formal operator identity and legal entity review before full legal reliance. | `[UNVERIFIED]` | Preserved transparent placeholder note; surfaced as owner action item. | Owner review pending |
