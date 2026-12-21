# All-in-One Online Tools Platform

## Product plan, technical architecture, UX specification, SEO strategy and master build prompt

**Document purpose:** A complete implementation brief for Google AI
Studio or Antigravity.

**Working product name:** `ToolSpace` (replace with your chosen brand)

**Product concept:** A mobile-first, SEO-friendly collection of useful
online tools for PDF, images, text, developer utilities, calculators,
and eventually audio/video.

------------------------------------------------------------------------

# 1. Executive summary

Build a reliable online tools platform where visitors can complete
common digital tasks without installing software or creating an account.

The platform should:

-   Let guests use public tools without registration.
-   Offer optional accounts through Supabase Authentication.
-   Process files locally in the browser wherever practical.
-   Avoid uploading user files to the platform by default.
-   Store only account details, preferences, and tool-usage metadata in
    Supabase.
-   Give every public tool a dedicated, indexable page.
-   Be mobile-first, accessible, fast, and easy to understand.
-   Use a reusable architecture so new tools can be added without
    redesigning the whole application.
-   Never display a tool as working until its actual functionality has
    been implemented and tested.

## Product decisions already selected

  -----------------------------------------------------------------------
  Decision                            Requirement
  ----------------------------------- -----------------------------------
  Frontend                            Next.js App Router

  Language                            TypeScript

  Styling                             Tailwind CSS

  UI components                       shadcn/ui, Radix primitives where
                                      appropriate

  Backend / user data                 Supabase

  Authentication                      Supabase Auth

  Database                            Supabase PostgreSQL

  Row security                        Supabase Row Level Security (RLS)

  File processing                     Browser-first

  File storage                        Temporary only; do not persist
                                      uploaded or generated files

  Access                              Guests and registered users

  Guest experience                    Use tools without signing in

  Registered experience               Dashboard, profile, preferences,
                                      usage history

  Hosting                             Vercel is the recommended initial
                                      option

  Development                         Google AI Studio or Antigravity
  -----------------------------------------------------------------------

------------------------------------------------------------------------

# 2. Product vision and positioning

## 2.1 Mission

Make everyday digital tasks simple, fast, accessible, and
privacy-conscious.

## 2.2 Target audiences

1.  Students converting assignments, compressing images, or preparing
    documents.
2.  Office workers combining, splitting, and converting files.
3.  Creators resizing, compressing, and converting images.
4.  Developers formatting JSON, encoding text, and generating
    identifiers.
5.  General users who need quick calculators and simple utilities.

## 2.3 Product principles

-   **Utility first:** The tool action must be more prominent than
    marketing content.
-   **No forced signup:** Registration must not block ordinary public
    tool usage.
-   **Privacy by default:** Files remain in the browser for
    browser-based tools.
-   **Honest functionality:** Do not claim a feature is supported unless
    it works.
-   **Progressive disclosure:** Show advanced settings only when they
    are relevant.
-   **Mobile-first:** Design for small touch screens first, then enhance
    for larger screens.
-   **Accessible:** Support keyboard use, screen readers, clear focus
    states, and readable contrast.
-   **Fast:** Load only the code required for the current page and tool.
-   **Consistent:** Use shared components, interaction patterns, and
    design tokens.

## 2.4 Product scope

### MVP categories

1.  PDF tools
2.  Image tools
3.  Text tools
4.  Developer tools
5.  Calculators

Audio and video should be later phases because browser processing can be
memory-intensive and needs more testing.

------------------------------------------------------------------------

# 3. Recommended technology stack

  -----------------------------------------------------------------------------
  Layer                   Technology                    Reason
  ----------------------- ----------------------------- -----------------------
  Framework               Next.js App Router            Server rendering,
                                                        routing, metadata,
                                                        static generation

  Language                TypeScript                    Safer refactoring and
                                                        explicit interfaces

  Styling                 Tailwind CSS                  Responsive design
                                                        system

  UI primitives           shadcn/ui + Radix UI          Accessible, composable
                                                        components

  Icons                   Lucide React                  Consistent icon set

  Forms                   React Hook Form               Form state and
                                                        validation

  Validation              Zod                           Runtime validation

  Authentication          Supabase Auth                 Email/password and
                                                        OAuth

  Database                Supabase PostgreSQL           Profiles, preferences,
                                                        history, feedback

  Server/client Supabase  `@supabase/ssr`,              Cookie-aware Next.js
                          `@supabase/supabase-js`       integration

  PDF creation/editing    `pdf-lib`                     Browser-side PDF
                                                        operations

  PDF rendering           `pdfjs-dist`                  PDF preview and page
                                                        rendering

  Image processing        Canvas API,                   Browser-side image
                          `browser-image-compression`   tools

  ZIP output              `jszip`                       Package multiple
                                                        generated files

  QR codes                `qrcode`                      QR code generation

  OCR (later)             Tesseract.js                  Browser-based OCR
                                                        option

  Testing                 Vitest, Testing Library,      Unit, component, and
                          Playwright                    end-to-end testing

  Hosting                 Vercel                        Next.js deployment

  Analytics               Privacy-conscious analytics,  Measure page and tool
                          optional                      usage

  Error monitoring        Sentry or equivalent,         Production error
                          optional                      visibility
  -----------------------------------------------------------------------------

### Important architecture notes

-   Do not use a database for operations that can run locally in the
    browser.
-   Do not upload files to Supabase Storage in the MVP.
-   Do not use a paid API if a suitable, reliable browser library can
    perform the task.
-   Some advanced operations, especially high-quality PDF compression
    and Office conversion, may require a server-side engine. Do not
    pretend a basic PDF rewrite is equivalent to true compression.
-   `Sharp` is primarily a server-side image-processing library. It is
    not the default browser-processing choice.
-   FFmpeg WebAssembly and OCR can be large and memory-intensive. Add
    them only after testing performance on mobile devices.
-   Never expose server secrets in browser code or `NEXT_PUBLIC_`
    variables.

------------------------------------------------------------------------

# 4. Information architecture and sitemap

## 4.1 Public routes

``` text
/
 /tools
 /pdf-tools
 /image-tools
 /text-tools
 /developer-tools
 /calculators

 /tools/image-to-pdf
 /tools/merge-pdf
 /tools/split-pdf
 /tools/rotate-pdf
 /tools/pdf-to-image
 /tools/image-compressor
 /tools/image-resizer
 /tools/image-converter
 /tools/image-cropper
 /tools/word-counter
 /tools/json-formatter
 /tools/qr-code-generator

 /about
 /contact
 /faq
 /privacy
 /terms
```

## 4.2 Authentication routes

``` text
/login
/signup
/forgot-password
/reset-password
/auth/callback
```

## 4.3 Private account routes

``` text
/dashboard
/dashboard/history
/dashboard/settings
/dashboard/profile
```

Protect private routes on the server and enforce authorization in the
database. Hiding a link or adding `noindex` is not access control.

## 4.4 Navigation

### Desktop header

-   Brand logo
-   All Tools
-   PDF Tools
-   Image Tools
-   More Tools dropdown
-   Search
-   Theme switcher
-   Sign In or user avatar

### Mobile header

-   Compact logo
-   Search icon
-   Account icon
-   Menu button

Use a simple mobile menu or drawer. Avoid crowding the header with every
category.

### Footer

-   Product description
-   Tool categories
-   Popular tools
-   About
-   Contact
-   Privacy Policy
-   Terms of Service
-   Copyright
-   Social links only if real and maintained

------------------------------------------------------------------------

# 5. Homepage specification

The homepage should help users find a tool quickly. It must not feel
like a generic SaaS dashboard.

## 5.1 Section order

1.  Header and navigation
2.  Hero heading and concise description
3.  Search bar
4.  Popular tools
5.  Tool category grid
6.  Recently added tools (only when applicable)
7.  How it works
8.  Privacy and product benefits
9.  Helpful FAQs
10. Footer

## 5.2 Hero section

Suggested copy:

**Headline:** Everyday tasks. Made easier.

**Description:** Free online tools to convert, compress, organize, and
simplify your files and everyday work.

**Search placeholder:** Search for a tool...

Add a few popular tool shortcuts below the search field.

## 5.3 Search behavior

-   Search by tool name, category, and common synonym.
-   Example: "reduce photo size" should return Image Compressor.
-   Support keyboard navigation.
-   Show a clear empty state.
-   Do not require a server request for a small static catalogue.
-   Use a central tool registry as the search source.
-   Include a clear action to view all tools.

## 5.4 Popular tools

Show a small, curated set of genuinely implemented tools. Do not show
placeholder tools as popular.

## 5.5 Category cards

Each card should contain:

-   Icon
-   Category name
-   Short description
-   Number of available tools, calculated from the actual registry
-   Link to the category page

## 5.6 Homepage performance

-   Render primary text and links on the server.
-   Avoid large client-side animation libraries.
-   Use optimized images only when images add real value.
-   Avoid loading PDF, OCR, and image-processing libraries on the
    homepage.
-   Keep layout stable to prevent cumulative layout shift.

------------------------------------------------------------------------

# 6. Individual tool page specification

Each tool must have a dedicated public route and use a shared page
template.

Example:

`/tools/image-to-pdf`

## 6.1 Page structure

1.  Breadcrumb navigation
2.  Tool title
3.  Short, unique description
4.  Privacy note
5.  Upload or input area
6.  Selected file list or input preview
7.  Tool settings
8.  Primary action
9.  Processing status
10. Result preview
11. Download action
12. Reset / start again action
13. How-to instructions
14. Supported formats and limitations
15. Related tools
16. Tool-specific FAQ

## 6.2 Reusable tool components

  Component             Responsibility
  --------------------- ----------------------------------------
  `ToolPageShell`       Shared page width and layout
  `Breadcrumbs`         Navigation context
  `ToolHeader`          Title, description, badge
  `PrivacyNotice`       Accurate file-processing explanation
  `FileDropzone`        Drag/drop and file picker
  `FileList`            File name, size, type, remove action
  `FilePreview`         Preview when supported
  `ToolSettings`        Tool-specific settings
  `PrimaryToolAction`   Main processing action
  `ProcessingStatus`    Actual progress or indeterminate state
  `ResultPanel`         Result details and preview
  `DownloadButton`      Save generated output
  `ResetToolButton`     Clear the current task
  `HowToUse`            Step-by-step guide
  `SupportedFormats`    Supported input and output formats
  `RelatedTools`        Internal links to useful tools
  `ToolFAQ`             Tool-specific answers

## 6.3 Processing states

Use a clearly defined state model:

``` text
idle
selected
validating
ready
processing
completed
error
resetting
```

Behavior:

-   `idle`: no input selected.
-   `selected`: files selected, not yet validated.
-   `validating`: type and size checks running.
-   `ready`: valid input and settings.
-   `processing`: actual work is in progress.
-   `completed`: output is available.
-   `error`: actionable error message is displayed.
-   `resetting`: resources are being released and state cleared.

Do not fake percentage progress. If the library does not expose
progress, show an indeterminate loading indicator and a meaningful
status message.

## 6.4 File validation

For every file tool:

-   Validate allowed MIME types and extensions.
-   Do not trust the extension alone.
-   Set sensible per-tool file-count and size limits.
-   Handle zero-byte files.
-   Handle corrupt or malformed files.
-   Handle unsupported formats.
-   Handle duplicate filenames safely.
-   Handle memory errors gracefully.
-   Prevent accidental repeated processing.
-   Provide a remove-file action.
-   Keep keyboard operation possible.

Client-side validation improves UX but is not a security boundary for
any future server endpoint.

## 6.5 Browser file lifecycle

-   Keep input files in memory only while needed.
-   Generate object URLs for previews or downloads.
-   Revoke object URLs when replaced or no longer needed.
-   Clear references and component state on reset.
-   Do not save file contents in localStorage, sessionStorage,
    IndexedDB, or Supabase.
-   Explain that the website does not upload files for browser-based
    tools.
-   Do not claim that files are deleted from the user's device; the
    browser only releases the app's references and temporary resources.

------------------------------------------------------------------------

# 7. Tool catalogue and implementation plan

## 7.1 MVP tools

  Tool                Suggested implementation
  ------------------- --------------------------------------
  Image to PDF        `pdf-lib`
  Merge PDF           `pdf-lib`
  Split PDF           `pdf-lib`
  Rotate PDF          `pdf-lib`
  PDF to PNG/JPG      `pdfjs-dist` + Canvas
  Image Compressor    Canvas / `browser-image-compression`
  Image Resizer       Canvas API
  Image Converter     Canvas API
  Image Cropper       Canvas API
  Word Counter        JavaScript
  JSON Formatter      JavaScript
  QR Code Generator   `qrcode`

## 7.2 Later tools

### PDF

-   Remove PDF pages
-   Reorder PDF pages
-   Add page numbers
-   Add watermark
-   PDF metadata viewer
-   PDF password protection, only with a suitable audited implementation
-   Advanced compression, after selecting and testing an appropriate
    engine

### Image

-   Image rotator
-   Image flipper
-   Image to Base64
-   Base64 to image
-   Color picker
-   Favicon generator
-   Metadata viewer/remover
-   Passport photo layout tool

### Text

-   Character counter
-   Case converter
-   Remove extra spaces
-   Duplicate line remover
-   Text sorter
-   Text reverser
-   Lorem Ipsum generator
-   Slug generator

### Developer

-   JSON validator
-   JSON to CSV
-   CSV to JSON
-   Base64 encoder/decoder
-   URL encoder/decoder
-   UUID generator
-   HTML formatter
-   CSS minifier
-   JavaScript minifier
-   Regex tester

### Calculators

-   Age calculator
-   Percentage calculator
-   GST calculator
-   Discount calculator
-   Date difference calculator
-   Unit converter
-   EMI calculator

### Audio and video

Add later after performance and memory testing:

-   Audio cutter
-   Audio converter
-   Video trimmer
-   Video to GIF
-   Video compressor

------------------------------------------------------------------------

# 8. Central tool registry

Build a central typed registry. It should be the source of truth for:

-   Tool name
-   Slug
-   Category
-   Short description
-   Search keywords
-   Icon
-   Input formats
-   Output formats
-   Availability status
-   Featured/popular status
-   SEO title
-   SEO description
-   FAQ content
-   Related tool slugs
-   Tool implementation component

Suggested interface:

``` ts
export type ToolCategory =
  | "pdf"
  | "image"
  | "text"
  | "developer"
  | "calculator";

export type ToolDefinition = {
  slug: string;
  name: string;
  category: ToolCategory;
  description: string;
  keywords: string[];
  icon: string;
  inputFormats?: string[];
  outputFormats?: string[];
  isAvailable: boolean;
  isFeatured?: boolean;
  seo: {
    title: string;
    description: string;
  };
  relatedTools: string[];
};
```

Do not use a string slug to dynamically import arbitrary code without a
safe registry mapping. Map approved slugs to known components.

The registry must not mark a tool as available until its real
implementation and tests are complete.

------------------------------------------------------------------------

# 9. Design system and visual direction

## 9.1 Overall visual style

Use a clean, premium productivity aesthetic:

-   Light neutral background
-   White or subtly tinted cards
-   Dark slate typography
-   Indigo or blue primary action
-   Subtle borders
-   Soft shadows used sparingly
-   Rounded corners
-   Consistent spacing
-   Minimal decorative graphics

Avoid excessive gradients, glassmorphism, oversized illustrations, and
distracting animation.

## 9.2 Typography

Recommended:

-   Geist or Inter
-   Clear type hierarchy
-   Readable body size
-   Comfortable line height
-   Avoid very small text on mobile

## 9.3 Colors

Create design tokens rather than hardcoding colors throughout
components.

Suggested semantic tokens:

``` text
background
foreground
surface
surface-muted
border
primary
primary-foreground
secondary
muted
success
warning
destructive
focus-ring
```

Support light, dark, and system theme modes.

## 9.4 Spacing and layout

-   Use a consistent 4px-based spacing scale.
-   Use a centered content container.
-   Avoid very wide reading text lines.
-   Keep tool actions visually close to their settings.
-   Use consistent card padding.
-   Reserve image and preview dimensions to prevent layout shifts.

## 9.5 Mobile-first breakpoints

Design for small screens first.

  Screen          Expected layout
  --------------- ------------------------------------------------
  Small mobile    Single-column tool page
  Larger mobile   Single column with compact settings
  Tablet          Two-column sections where useful
  Desktop         Main tool area plus optional sidebar
  Wide desktop    Wider category grids, restrained content width

All interactive controls should have comfortable touch targets, visible
focus, and clear disabled states.

## 9.6 Motion

Use small, purposeful transitions:

-   Button hover/focus
-   Menu opening
-   Accordion expansion
-   File removal
-   Processing state changes

Respect `prefers-reduced-motion`.

------------------------------------------------------------------------

# 10. Supabase architecture

## 10.1 Supabase services

Use:

-   Supabase Auth
-   PostgreSQL
-   Row Level Security
-   Database migrations
-   Optional Edge Functions for future server-side API integrations

Do not create a Storage bucket in the MVP because files are not intended
to be stored.

## 10.2 Tables

### `profiles`

``` text
id UUID primary key references auth.users(id)
full_name TEXT
avatar_url TEXT nullable
created_at TIMESTAMPTZ
updated_at TIMESTAMPTZ
```

### `tool_history`

``` text
id UUID primary key
user_id UUID references auth.users(id)
tool_slug TEXT
tool_name TEXT
status TEXT
created_at TIMESTAMPTZ
```

Allowed statuses should be constrained, for example:

``` text
completed
failed
```

History stores metadata only, not file content or private document
names.

### `user_preferences`

``` text
id UUID primary key
user_id UUID unique references auth.users(id)
theme TEXT
language TEXT
created_at TIMESTAMPTZ
updated_at TIMESTAMPTZ
```

### `feedback`

``` text
id UUID primary key
user_id UUID nullable references auth.users(id)
tool_slug TEXT
rating INTEGER
message TEXT
created_at TIMESTAMPTZ
```

## 10.3 RLS policies

Enable RLS on every table exposed through the Supabase API.

Rules:

-   Authenticated users can read only their own profile.
-   Authenticated users can update only their own profile.
-   Authenticated users can read only their own history.
-   Authenticated users can insert history only with their own verified
    user ID.
-   Authenticated users can delete only their own history.
-   Authenticated users can read and update only their own preferences.
-   Feedback insertion must validate that a supplied user ID matches the
    authenticated user.
-   Public users must not read private user data.
-   Do not expose administrative operations to normal clients.

Use database migrations committed to the repository. Do not rely on
manually editing production tables without recording the migration.

## 10.4 Authentication

Support:

-   Email/password signup
-   Email verification
-   Login
-   Logout
-   Forgot password
-   Reset password
-   Google OAuth as an optional provider
-   Session refresh
-   Protected account pages
-   Account deletion

Use `@supabase/ssr` for cookie-based Next.js sessions.

Create separate browser and server Supabase clients. Refresh
authentication cookies using the approach appropriate for the installed
Next.js version. Verify claims server-side before granting access to
protected data.

## 10.5 Database permissions

RLS policies are not a replacement for SQL privileges.

Grant only required table operations to `anon` and `authenticated`
roles. Do not grant broad access to every table. Test RLS and SQL grants
together.

Use server-only elevated credentials only when absolutely necessary.
Prefer normal user-scoped operations protected by RLS.

## 10.6 Tool history

Only save activity for authenticated users.

Example record:

``` json
{
  "tool_slug": "image-to-pdf",
  "tool_name": "Image to PDF",
  "status": "completed"
}
```

The client can request that a history record be created after a
successful local operation. Treat client-reported history as activity
metadata, not a trusted proof of processing or billing.

For the MVP, do not store:

-   Original file
-   Processed file
-   Document contents
-   File path
-   Private document title
-   User's extracted OCR text

------------------------------------------------------------------------

# 11. Next.js implementation architecture

## 11.1 Rendering strategy

### Server Components

Use for:

-   Homepage
-   Category pages
-   Tool page headings and descriptions
-   FAQ content
-   About, privacy, and terms pages
-   Public navigation and footer where possible

### Client Components

Use for:

-   File upload
-   Drag and drop
-   File previews
-   Processing logic
-   Progress UI
-   Tool settings
-   Download interactions
-   Theme interactions
-   Search interaction
-   User-specific controls

Do not mark the entire application as a Client Component.

## 11.2 Supabase clients

Suggested files:

``` text
src/lib/supabase/client.ts
src/lib/supabase/server.ts
src/lib/supabase/proxy.ts
```

Use the current official Supabase Next.js SSR guidance and match the
implementation to the installed Next.js version.

## 11.3 Environment variables

Example `.env.example`:

``` env
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

Only public configuration belongs in `NEXT_PUBLIC_` variables.

Do not commit `.env.local` or real secrets. Do not expose Supabase
secret/service-role keys to the browser.

## 11.4 Suggested folder structure

``` text
online-tools/
├── public/
│   ├── logo.svg
│   ├── icons/
│   ├── images/
│   └── og/
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── globals.css
│   │   ├── sitemap.ts
│   │   ├── robots.ts
│   │   ├── (public)/
│   │   │   ├── about/
│   │   │   ├── contact/
│   │   │   ├── faq/
│   │   │   ├── privacy/
│   │   │   └── terms/
│   │   ├── (tools)/
│   │   │   ├── tools/[slug]/
│   │   │   ├── pdf-tools/
│   │   │   ├── image-tools/
│   │   │   ├── text-tools/
│   │   │   ├── developer-tools/
│   │   │   └── calculators/
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   ├── signup/
│   │   │   ├── forgot-password/
│   │   │   └── reset-password/
│   │   └── dashboard/
│   │       ├── page.tsx
│   │       ├── history/
│   │       ├── profile/
│   │       └── settings/
│   ├── components/
│   │   ├── layout/
│   │   ├── navigation/
│   │   ├── tools/
│   │   ├── uploader/
│   │   ├── preview/
│   │   ├── feedback/
│   │   └── ui/
│   ├── features/
│   │   ├── pdf/
│   │   ├── image/
│   │   ├── text/
│   │   ├── developer/
│   │   └── calculators/
│   ├── config/
│   │   ├── site.ts
│   │   ├── navigation.ts
│   │   └── tools.ts
│   ├── lib/
│   │   ├── supabase/
│   │   ├── auth/
│   │   ├── seo/
│   │   └── analytics/
│   ├── hooks/
│   ├── types/
│   └── utils/
├── supabase/
│   ├── migrations/
│   └── tests/
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
├── .env.example
├── next.config.ts
├── package.json
└── README.md
```

Adjust the exact route-group layout as the application develops. Avoid
duplicating route segments or creating conflicting paths.

------------------------------------------------------------------------

# 12. SEO strategy

SEO must be part of the architecture, not something added after the
website is finished.

## 12.1 Technical SEO requirements

-   Unique title for every public page.
-   Unique meta description for every tool page.
-   Canonical URL.
-   Open Graph metadata.
-   Twitter/social metadata where appropriate.
-   XML sitemap.
-   Robots file.
-   Clean, descriptive URLs.
-   Crawlable HTML links.
-   Breadcrumb navigation.
-   Internal links between related tools.
-   Semantic HTML.
-   Mobile-friendly layout.
-   Fast loading.
-   No broken links.
-   No duplicate or thin pages.

## 12.2 Metadata example

``` ts
export const metadata = {
  title: "Image to PDF Converter - Free Online Tool",
  description:
    "Convert JPG and PNG images into a PDF document. " +
    "Arrange images and download your PDF online."
};
```

In production, generate metadata from the tool registry and use a
canonical absolute URL derived from a verified site URL.

## 12.3 Structured data

Use relevant Schema.org JSON-LD:

-   `Organization`
-   `WebSite`
-   `SoftwareApplication`
-   `BreadcrumbList`

Only include information that is visible and factually true. Do not
invent ratings, reviews, prices, or product capabilities.

Structured data does not guarantee rich results or rankings.

## 12.4 Content requirements per tool page

Every indexable tool page should contain original, useful content:

1.  What the tool does.
2.  Who might use it.
3.  How to use it.
4.  Supported input formats.
5.  Output format.
6.  Tool-specific settings.
7.  Actual limitations.
8.  Privacy explanation.
9.  Relevant FAQs.
10. Related tools.

Do not publish dozens of nearly identical pages with only a different
tool name.

## 12.5 Indexing policy

Index:

-   Homepage
-   Public category pages
-   Useful public tool pages
-   About
-   Contact
-   Helpful FAQ content

Normally noindex:

-   Dashboard
-   Profile
-   Settings
-   Login
-   Signup
-   Password reset

Private data must be protected through authentication and authorization,
not merely through robots directives.

## 12.6 Performance targets

Aim for Google's good Core Web Vitals:

  Metric         Good threshold
  -------- --------------------
  LCP             ≤ 2.5 seconds
  INP        ≤ 200 milliseconds
  CLS                     ≤ 0.1

Use:

-   Server Components for public content.
-   Dynamic imports for heavy browser processing libraries.
-   Lazy loading for non-critical components.
-   Optimized fonts and images.
-   Reserved preview dimensions.
-   Small initial JavaScript bundles.
-   No unnecessary animation packages.

## 12.7 SEO monitoring

After launch:

-   Verify the domain in Google Search Console.
-   Submit the sitemap.
-   Monitor indexing and crawl errors.
-   Test mobile usability.
-   Run PageSpeed Insights.
-   Track search queries and landing pages.
-   Fix broken internal links.
-   Review pages with low-value or duplicate content.

------------------------------------------------------------------------

# 13. Privacy, security, and compliance

## 13.1 Privacy promises

Use accurate language.

Suggested notice:

"Your files are processed in your browser for this tool. They are not
uploaded to our servers by the browser-based processing workflow. Tool
usage history, if you are signed in, may be saved without storing your
file contents."

Do not use a blanket claim that every tool is local if a future tool
calls an external API.

## 13.2 Security controls

-   Use HTTPS.
-   Keep secrets server-side.
-   Enable RLS.
-   Use verified authentication claims.
-   Validate all user input.
-   Restrict file size and type.
-   Keep dependencies updated.
-   Avoid unsafe HTML rendering.
-   Add appropriate security headers.
-   Configure OAuth redirect allowlists.
-   Rate-limit public server endpoints.
-   Protect contact and feedback forms against spam.
-   Log errors without recording sensitive file contents.
-   Use least-privilege database grants.
-   Test account isolation.

## 13.3 Future external APIs

If an external API is introduced:

1.  Call it from a trusted server route or Edge Function.
2.  Keep its secret key server-side.
3.  Explain to users when their data leaves the browser.
4.  Send only the minimum necessary information.
5.  Review the provider's privacy and retention policies.
6.  Add rate limits and request-size limits.
7.  Handle provider failures gracefully.
8.  Update the tool's privacy notice.

------------------------------------------------------------------------

# 14. Accessibility requirements

Follow WCAG 2.2 AA as the accessibility target.

-   Semantic headings.
-   Correct labels for inputs.
-   Keyboard-operable menus and dialogs.
-   Visible focus indicators.
-   Sufficient contrast.
-   Screen-reader announcements for processing states.
-   Accessible error messages.
-   Do not rely only on color to indicate status.
-   Respect reduced-motion preferences.
-   Provide accessible file selection, not drag-and-drop alone.
-   Ensure dialogs can be closed with the keyboard.
-   Use descriptive button labels.

------------------------------------------------------------------------

# 15. Testing strategy

## 15.1 Unit tests

Test:

-   File validation.
-   Size formatting.
-   Filename generation.
-   Image-to-PDF conversion.
-   Merge and split behavior.
-   JSON formatting.
-   Calculator functions.
-   Registry consistency.

## 15.2 Component tests

Test:

-   File uploader.
-   Tool settings.
-   Error states.
-   Result panel.
-   Download button.
-   Search.
-   Mobile navigation.
-   Authentication forms.

## 15.3 End-to-end tests

Use Playwright to test:

1.  Guest visits homepage.
2.  Guest searches for a tool.
3.  Guest opens tool page.
4.  Guest selects valid files.
5.  Tool processes files.
6.  Guest downloads output.
7.  Guest resets the tool.
8.  User signs up.
9.  User verifies email and signs in.
10. User views dashboard.
11. User sees usage history.
12. User signs out.
13. User cannot access another user's data.

## 15.4 Device testing

Test at minimum:

-   Small Android phone
-   Large Android phone
-   iPhone-sized viewport
-   Tablet
-   Laptop
-   Wide desktop

Test real devices for memory-intensive file processing where possible.

------------------------------------------------------------------------

# 16. Development roadmap

Do not build the entire product in one AI-agent generation. Use staged
implementation with acceptance criteria.

## Phase 1: Foundation

-   Create Next.js project.
-   Configure TypeScript.
-   Configure Tailwind.
-   Install shadcn/ui.
-   Establish design tokens.
-   Create navigation and layout.
-   Add responsive shell.
-   Add linting and formatting.
-   Add `.env.example`.

**Acceptance:** The application builds, runs, and has responsive
empty-state pages.

## Phase 2: Supabase

-   Create Supabase project.
-   Configure Auth.
-   Configure browser and server clients.
-   Add auth callback and session handling.
-   Create database migrations.
-   Add profiles, history, preferences, feedback tables.
-   Add RLS and grants.
-   Add tests for user isolation.

**Acceptance:** Signup, login, logout, password reset, and protected
dashboard work.

## Phase 3: Public website and SEO

-   Homepage.
-   Category pages.
-   Central tool registry.
-   Search.
-   Individual tool page template.
-   Metadata.
-   Canonicals.
-   Sitemap.
-   Robots.
-   Breadcrumbs.
-   JSON-LD where appropriate.

**Acceptance:** Public pages are crawlable, responsive, and have unique
content and metadata.

## Phase 4: Browser processing engine

-   File validation.
-   File selection and drag/drop.
-   Preview.
-   Processing state machine.
-   Download utilities.
-   Object URL cleanup.
-   Error handling.
-   Memory and file-size safeguards.

**Acceptance:** The shared engine works and is accessible on mobile.

## Phase 5: MVP tools

Implement the 12 MVP tools one at a time.

For each tool:

1.  Implement actual processing.
2.  Add settings.
3.  Add preview.
4.  Add output download.
5.  Test valid inputs.
6.  Test invalid inputs.
7.  Test large inputs.
8.  Test mobile behavior.
9.  Add unique SEO content.
10. Mark it available only after passing tests.

## Phase 6: User dashboard

-   Account overview.
-   Tool history.
-   Profile.
-   Preferences.
-   Delete history.
-   Delete account.

**Acceptance:** User data is private and isolated by RLS.

## Phase 7: Production hardening

-   Accessibility review.
-   Performance review.
-   Security review.
-   RLS tests.
-   E2E tests.
-   Broken-link check.
-   Mobile QA.
-   Error monitoring.
-   Privacy and terms pages.

## Phase 8: Launch

-   Configure domain.
-   Deploy to Vercel.
-   Set production environment variables.
-   Configure Supabase production redirect URLs.
-   Verify Search Console.
-   Submit sitemap.
-   Test production authentication.
-   Monitor errors and performance.

## Phase 9: Growth

-   Add more tools.
-   Improve content based on search demand.
-   Add useful related-tool recommendations.
-   Add optional monetization only after UX and performance are stable.
-   Consider premium features only when they provide real value.

------------------------------------------------------------------------

# 17. Product quality acceptance checklist

Before declaring the product complete:

### Functionality

-   [ ] Every visible tool works.
-   [ ] Every tool has tested input validation.
-   [ ] Downloads work on mobile and desktop.
-   [ ] Reset clears the tool state.
-   [ ] Errors are understandable.
-   [ ] No fake progress indicators.
-   [ ] No placeholder buttons.

### UX

-   [ ] Guest use is frictionless.
-   [ ] Signup is optional.
-   [ ] Mobile layout is polished.
-   [ ] Buttons have loading and disabled states.
-   [ ] Search works.
-   [ ] Empty states are designed.
-   [ ] Keyboard accessibility is supported.

### Security

-   [ ] RLS enabled.
-   [ ] RLS policies tested.
-   [ ] Database grants reviewed.
-   [ ] Secrets are not in client bundles.
-   [ ] Protected routes verify authentication.
-   [ ] Files are not unintentionally uploaded.
-   [ ] Temporary object URLs are cleaned up.

### SEO

-   [ ] Unique titles.
-   [ ] Unique descriptions.
-   [ ] Canonical URLs.
-   [ ] Sitemap.
-   [ ] Robots file.
-   [ ] Internal links.
-   [ ] Structured data is accurate.
-   [ ] No thin placeholder pages.
-   [ ] Mobile performance reviewed.

------------------------------------------------------------------------

# 18. MASTER PROMPT FOR GOOGLE AI STUDIO / ANTIGRAVITY

Copy the full prompt below into your coding agent.

------------------------------------------------------------------------

## ROLE

Act as a senior full-stack architect, Next.js engineer, Supabase
specialist, UI/UX designer, SEO engineer, accessibility specialist, and
software tester.

You are responsible for building a production-oriented, all-in-one
online tools platform.

Do not merely create a visual prototype. Build real functionality with
maintainable code, robust error handling, secure data access, responsive
UX, and proper testing.

## PROJECT

Build a modern online tools website under the working brand name
`ToolSpace`.

The platform provides free browser-based utilities for PDF, image, text,
developer, and calculator tasks.

The product must be mobile-first, SEO-friendly, accessible,
privacy-conscious, fast, and easy to expand.

## NON-NEGOTIABLE PRODUCT REQUIREMENTS

1.  Visitors can use public tools without creating an account.
2.  Supabase authentication is optional.
3.  Registered users can access a dashboard.
4.  Registered users can view tool usage history.
5.  User files are processed in the browser wherever practical.
6.  Do not upload files to Supabase Storage in the MVP.
7.  Do not store original or generated file contents.
8.  Store only necessary account, preference, feedback, and activity
    metadata.
9.  Every published tool must actually work.
10. Do not display unfinished tools as available.
11. Build mobile-first.
12. Use proper Next.js App Router conventions.
13. Use server rendering for public content where appropriate.
14. Keep heavy processing libraries out of the initial homepage bundle.
15. Follow the installed versions' official documentation.

## TECHNOLOGY STACK

Use:

-   Next.js App Router
-   React
-   TypeScript
-   Tailwind CSS
-   shadcn/ui
-   Radix UI primitives where appropriate
-   Lucide React
-   Supabase Auth
-   Supabase PostgreSQL
-   Supabase RLS
-   `@supabase/supabase-js`
-   `@supabase/ssr`
-   Zod
-   React Hook Form where appropriate
-   pdf-lib
-   pdfjs-dist
-   Canvas API
-   browser-image-compression
-   JSZip
-   qrcode
-   Vitest
-   React Testing Library
-   Playwright

Use Vercel as the initial deployment target.

Do not add unnecessary dependencies. Check compatibility before
installation.

## DEVELOPMENT PROCESS

Before coding:

1.  Inspect the existing repository.
2.  Identify existing framework, package manager, dependencies, and
    files.
3.  Preserve working code.
4.  Do not overwrite existing user work without understanding it.
5.  Create an implementation plan.
6.  Identify any missing environment configuration.
7.  Build incrementally.
8.  Run the application and tests after each major phase.
9.  Report actual completed functionality separately from planned
    functionality.

Do not claim that a command, test, deployment, or integration succeeded
unless you actually verified it.

## BRAND AND DESIGN DIRECTION

Create a professional productivity-tool design.

Visual direction:

-   Minimal.
-   Modern.
-   Clean.
-   Premium but approachable.
-   Spacious.
-   Fast and distraction-free.

Use:

-   Geist or Inter typography.
-   Indigo/blue primary actions.
-   Neutral background.
-   White cards in light theme.
-   Dark slate typography.
-   Subtle borders.
-   Restrained shadows.
-   Consistent rounded corners.
-   Lucide icons.
-   Light, dark, and system themes.

Do not create an overly colorful dashboard aesthetic.

Do not overuse gradients, glass effects, animation, or decorative
images.

Use a consistent design token system for colors, typography, spacing,
borders, radius, shadows, and focus states.

## RESPONSIVE REQUIREMENTS

Build mobile-first.

Mobile:

-   Compact header.
-   Easy-to-use search.
-   Single-column tool interface.
-   Full-width primary action.
-   Touch-friendly controls.
-   Readable file list.
-   Accessible dialogs and menus.

Tablet:

-   Two-column layouts where beneficial.
-   Comfortable settings and preview arrangement.

Desktop:

-   Wider content container.
-   Multi-column tool grids.
-   Optional tool settings sidebar.
-   Clear visual hierarchy.

Avoid horizontal scrolling.

Test at small mobile, large mobile, tablet, laptop, and desktop widths.

## GLOBAL APPLICATION STRUCTURE

Create:

-   Header
-   Main navigation
-   Search
-   Category navigation
-   Footer
-   Theme switcher
-   Tool cards
-   Tool page shell
-   Breadcrumbs
-   File uploader
-   File list
-   File preview
-   Settings panel
-   Processing status
-   Result panel
-   Download button
-   Reset button
-   FAQ accordion
-   Related tools section
-   Toast/notification system
-   Accessible dialog system

Use reusable components rather than duplicating markup.

## HOMEPAGE

Build a polished homepage with these sections in order:

1.  Header.
2.  Hero headline.
3.  Short description.
4.  Prominent tool search.
5.  Popular tools.
6.  Category grid.
7.  Recently added tools when applicable.
8.  How it works.
9.  Privacy and product benefits.
10. FAQs.
11. Footer.

Suggested headline:

"Everyday tasks. Made easier."

Suggested description:

"Free online tools to convert, compress, organize, and simplify your
files and everyday work."

Search must support:

-   Tool name.
-   Category.
-   Common synonyms.
-   Keyboard navigation.
-   Empty state.
-   Clear search action.

Use the central tool registry as the search source.

## TOOL CATEGORIES

Create these categories:

1.  PDF Tools
2.  Image Tools
3.  Text Tools
4.  Developer Tools
5.  Calculators

Audio and video may be added in later phases.

Each category page must have:

-   Unique heading.
-   Category description.
-   Search or filter.
-   Responsive tool grid.
-   Useful category-specific content.
-   Links to its tools.
-   SEO metadata.

## TOOL REGISTRY

Create a strongly typed central tool registry.

Each entry should include:

-   Slug.
-   Name.
-   Category.
-   Short description.
-   Search keywords.
-   Icon.
-   Supported inputs.
-   Supported outputs.
-   Availability.
-   Featured status.
-   SEO title.
-   SEO description.
-   Instructions.
-   FAQs.
-   Related tool slugs.
-   Safe mapping to the tool implementation component.

Do not use arbitrary dynamic imports from user-controlled strings.

Only mark tools available when their implementation and tests are
complete.

## TOOL PAGE TEMPLATE

Every tool page must use a reusable template.

Include:

1.  Breadcrumb.
2.  Tool title.
3.  Short description.
4.  Accurate privacy notice.
5.  File uploader or input area.
6.  File list.
7.  Preview where relevant.
8.  Tool settings.
9.  Primary action.
10. Processing status.
11. Result preview.
12. Download action.
13. Reset action.
14. How-to guide.
15. Supported formats.
16. Limitations.
17. Related tools.
18. Tool-specific FAQs.

Use consistent layout and spacing.

Keep the actual tool action prominent.

Do not force signup.

## FILE PROCESSING ENGINE

Implement a reusable browser-based processing architecture.

Responsibilities:

-   Accept files.
-   Validate file types.
-   Validate sizes.
-   Validate file counts.
-   Handle duplicate filenames.
-   Create safe preview URLs.
-   Track processing state.
-   Handle cancellation where supported.
-   Catch errors.
-   Generate output.
-   Create download URLs.
-   Release object URLs.
-   Reset tool state.

Use this state model:

-   idle
-   selected
-   validating
-   ready
-   processing
-   completed
-   error
-   resetting

Do not fake processing progress.

Use real library progress events where available. Otherwise use an
indeterminate indicator.

Do not keep file contents in localStorage or sessionStorage.

Release Blob URLs after they are no longer required.

Provide accessible error messages.

## MVP TOOLS

Implement these tools as real, tested functionality:

### PDF

1.  Image to PDF.
2.  Merge PDF.
3.  Split PDF.
4.  Rotate PDF.
5.  PDF to PNG/JPG.

### Image

6.  Image Compressor.
7.  Image Resizer.
8.  Image Converter.
9.  Image Cropper.

### Text

10. Word Counter.

### Developer

11. JSON Formatter.

### QR

12. QR Code Generator.

Use the appropriate libraries.

For PDF rendering, configure PDF.js workers correctly.

For PDF creation, use pdf-lib.

For image operations, use Canvas or browser-image-compression where
suitable.

For QR codes, use a maintained QR library.

Do not create fake PDF compression. If advanced compression is not
implemented, do not list it as a working MVP tool.

## USER AUTHENTICATION

Integrate Supabase Auth.

Implement:

-   Signup.
-   Login.
-   Logout.
-   Email verification.
-   Forgot password.
-   Reset password.
-   Google OAuth if configured.
-   Session refresh.
-   Protected account pages.
-   Account deletion.

Use the official current Next.js + Supabase SSR integration.

Create:

-   Browser Supabase client.
-   Server Supabase client.
-   Session refresh proxy appropriate to the installed Next.js version.

Do not trust unverified session data.

Verify authentication server-side before returning private data.

Do not expose secret or service-role keys in browser code.

## SUPABASE DATABASE

Create migrations for:

### profiles

-   id
-   full_name
-   avatar_url
-   created_at
-   updated_at

### tool_history

-   id
-   user_id
-   tool_slug
-   tool_name
-   status
-   created_at

### user_preferences

-   id
-   user_id
-   theme
-   language
-   created_at
-   updated_at

### feedback

-   id
-   user_id nullable
-   tool_slug
-   rating
-   message
-   created_at

Use UUID primary keys and foreign keys.

Use appropriate indexes.

Use constraints for allowed status and rating values.

Enable RLS on all user-facing tables.

Add explicit database grants.

Create a safe profile creation trigger.

Ensure users can only access their own profile, history, and
preferences.

Ensure feedback insertion cannot impersonate another user.

Write tests for user isolation.

Do not store uploaded files or generated files.

## DASHBOARD

Create a clean account dashboard.

Include:

-   Welcome section.
-   Profile summary.
-   Recently used tools.
-   Usage history.
-   Settings link.
-   Theme preference.
-   Language preference.
-   Clear history action.
-   Account deletion option.

Do not show fake analytics or invented usage numbers.

Use proper loading, empty, and error states.

The guest user must not be forced into the dashboard.

## AUTHORIZATION

Protect private pages at the server layer.

Use RLS as the database authorization boundary.

Do not assume that hiding a dashboard link makes its data private.

Do not let users provide arbitrary user IDs to access another account's
records.

Derive user identity from verified authentication.

## SEO REQUIREMENTS

Implement:

-   Unique metadata for all public pages.
-   Dynamic metadata for tool pages.
-   Canonical URLs.
-   Open Graph metadata.
-   XML sitemap.
-   Robots file.
-   Breadcrumbs.
-   Internal linking.
-   Semantic HTML.
-   Useful, original content.
-   Accurate structured data.

Use suitable Schema.org types when appropriate:

-   Organization.
-   WebSite.
-   SoftwareApplication.
-   BreadcrumbList.

Do not invent ratings or reviews.

Use a verified site URL from environment configuration.

Index public tool and category pages.

Keep private pages out of search indexing.

Do not use noindex as a substitute for authentication.

Do not generate thin, duplicate tool pages.

## PERFORMANCE

-   Use Server Components for public content.
-   Use Client Components only where needed.
-   Lazy-load heavy processing libraries.
-   Dynamically import PDF.js and other large dependencies.
-   Avoid loading tool libraries on the homepage.
-   Optimize fonts and images.
-   Prevent layout shifts.
-   Avoid unnecessary re-renders.
-   Avoid large animation packages.
-   Test on low-memory mobile devices.
-   Monitor Core Web Vitals.

Aim for:

-   LCP ≤ 2.5 seconds.
-   INP ≤ 200 milliseconds.
-   CLS ≤ 0.1.

## ACCESSIBILITY

Target WCAG 2.2 AA.

Implement:

-   Semantic HTML.
-   Proper labels.
-   Keyboard navigation.
-   Visible focus.
-   Accessible dialogs.
-   Screen-reader status announcements.
-   Good contrast.
-   Reduced-motion support.
-   Keyboard-accessible file selection.
-   Clear validation errors.

## PRIVACY AND SECURITY

-   Browser-first file processing.
-   No file storage in MVP.
-   No file contents in history.
-   No secret keys in frontend.
-   Strict RLS.
-   Explicit SQL grants.
-   Input validation.
-   File-size limits.
-   Safe filename handling.
-   Secure OAuth redirects.
-   Secure cookies through the supported SSR integration.
-   Rate limiting for public server endpoints.
-   Safe feedback and contact forms.
-   Avoid logging sensitive file content.
-   Keep dependencies updated.
-   Add suitable security headers.

Make privacy notices accurate for each tool.

If a tool later uses an external API, disclose that the relevant data is
sent to that provider and explain its limitations.

## TESTING

Set up:

-   Vitest for utility functions.
-   React Testing Library for components.
-   Playwright for end-to-end flows.

Test:

-   Guest usage.
-   File validation.
-   Successful processing.
-   Invalid files.
-   Corrupt files.
-   Large files.
-   Download behavior.
-   Reset behavior.
-   Authentication.
-   Session refresh.
-   Dashboard protection.
-   RLS isolation.
-   Mobile layouts.
-   Keyboard navigation.

Run tests after implementation.

Do not report tests as passing unless they have actually run.

## ERROR HANDLING

Create understandable messages for:

-   Unsupported file type.
-   File too large.
-   File corrupted.
-   Processing failed.
-   Browser memory limitation.
-   No file selected.
-   Authentication expired.
-   Network error.
-   Download error.

Do not expose stack traces or sensitive backend details to users.

Log technical details safely for debugging.

## PROJECT DOCUMENTATION

Create a README containing:

-   Product overview.
-   Technology stack.
-   Prerequisites.
-   Local setup.
-   Environment variables.
-   Supabase setup.
-   Database migration commands.
-   Development commands.
-   Test commands.
-   Build commands.
-   Deployment instructions.
-   How to add a new tool.
-   Privacy and security notes.

Create `.env.example` with placeholder values only.

## IMPLEMENTATION PHASES

Build in this order:

### Phase 1

Project setup, layout, design system, navigation.

### Phase 2

Supabase Auth, database, RLS, account pages.

### Phase 3

Homepage, category pages, tool registry, search, SEO.

### Phase 4

Reusable file processing engine.

### Phase 5

MVP tools one by one.

### Phase 6

Dashboard and usage history.

### Phase 7

Testing, accessibility, security and performance.

### Phase 8

Production deployment and Search Console setup.

At the end of every phase:

1.  Run type checking.
2.  Run linting.
3.  Run relevant tests.
4.  Run production build when appropriate.
5.  Fix errors before continuing.
6.  Summarize completed features.
7.  List remaining tasks.
8.  Identify any manual configuration needed.

## FINAL QUALITY BAR

The application must look and feel like a polished, real online utility
product.

It must not look like a generic AI-generated admin template.

Prioritize:

-   Clear hierarchy.
-   Smooth interactions.
-   Fast first load.
-   Excellent mobile usability.
-   Reliable file processing.
-   Accurate privacy information.
-   Strong security boundaries.
-   Unique SEO content.
-   Consistent components.
-   Maintainable code.

Do not sacrifice correctness for the number of tools.

Do not build every feature in one huge component.

Do not invent API integrations.

Do not use fake content as real user data.

Do not leave visible buttons without actions.

Do not claim production readiness until the required tests,
configuration, and security checks have been completed.

**Start by inspecting the repository and presenting a phased
implementation plan. Then implement Phase 1. Do not attempt to build the
entire platform in one response.**

------------------------------------------------------------------------

# 19. How to use this master prompt effectively

1.  Create a new Next.js project or open your existing repository in
    Antigravity.
2.  Create your Supabase project.
3.  Add the project brief to the repository as `PROJECT_SPEC.md`.
4.  Give the master prompt to your coding agent.
5.  Ask it to inspect the repository and implement Phase 1 only.
6.  Review the design and project structure.
7.  Continue phase by phase.
8.  Configure Supabase credentials only through secure environment
    variables.
9.  Test every tool independently before publishing it.
10. Deploy only after the production build and security checks pass.

## Recommended first milestone

The first milestone should be a working foundation with:

-   Responsive homepage.
-   Working navigation.
-   Searchable tool registry.
-   One fully working tool: Image to PDF.
-   Supabase signup and login.
-   Protected dashboard.
-   Tool history metadata.
-   Basic SEO metadata and sitemap.

Once this foundation is stable, implement the remaining MVP tools using
the same reusable architecture.

------------------------------------------------------------------------

# 20. Official documentation

Use official documentation as the source of truth because framework APIs
and recommended authentication patterns can change.

-   Next.js: https://nextjs.org/docs
-   Next.js App Router: https://nextjs.org/docs/app
-   Next.js Metadata:
    https://nextjs.org/docs/app/building-your-application/optimizing/metadata
-   Supabase: https://supabase.com/docs
-   Supabase Next.js SSR:
    https://supabase.com/docs/guides/auth/server-side/nextjs
-   Supabase RLS:
    https://supabase.com/docs/guides/database/postgres/row-level-security
-   Tailwind CSS: https://tailwindcss.com/docs
-   shadcn/ui: https://ui.shadcn.com/docs
-   pdf-lib: https://pdf-lib.js.org/
-   PDF.js: https://mozilla.github.io/pdf.js/
-   Playwright: https://playwright.dev/docs/intro
-   Google Search Central: https://developers.google.com/search/docs
-   Core Web Vitals: https://web.dev/articles/vitals

------------------------------------------------------------------------

**End of project specification.**
