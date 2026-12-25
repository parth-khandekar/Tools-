# FileRize — Complete SEO Content & Website Implementation Prompt

**Website:** https://filerize.online/  
**Brand:** FileRize  
**Tagline from supplied logo:** Smart Tools. Simple Files.  
**Primary deliverable:** One evidence-based SEO content and implementation update for the existing website.  
**Document purpose:** Give this entire file to a capable coding agent (Cursor, Claude Code, ChatGPT with repository access, or another coding assistant) together with the FileRize source-code repository and the supplied logo assets.

---

## IMPORTANT: How to use this document

You are being asked to **inspect and improve the actual FileRize website**, not merely write a generic SEO report.

Use this document as the project brief, audit standard, and implementation instruction. Work from the real website and source code. Discover the actual pages, tools, supported file types, processing behavior, limits, and policies before writing page copy.

The FileRize brand and logo replace all sample brands in the reference documents. The uploaded Bitify files are examples of document structure only. **Do not copy Bitify content, Bitify URLs, Bitify metadata, the former ToolSpace brand, or SalesOxe-specific business information into FileRize.** Use the research and editorial methods from the supplied SEO reference documents, but adapt them to FileRize's actual product.

### Initial verification limitation

An initial external review on **25 December 2026** could not reliably retrieve the rendered HTML for `https://filerize.online/`, and the search results available during that review did not establish a reliable list of current FileRize routes. This is an access limitation, **not proof** that the website is offline, unindexed, or missing pages. The implementation agent must verify the live site in a normal browser and inspect the source repository. Do not repeat this limitation as a technical finding unless it remains true after testing.

### Required inputs

- FileRize source-code repository or complete source ZIP.
- The FileRize logo supplied by the owner.
- Existing site copy, route list, and content documents (if they exist).
- Access to Google Search Console and analytics if available. Do not claim to have reviewed either unless access is actually provided.

If source code is not available, complete the research and content recommendations that can be verified, but do not claim that code has been changed, deployed, or tested. State precisely what access is missing.

---

# PART A — ROLE, OBJECTIVE, AND OPERATING RULES

## 1. Your role

Act as a senior technical SEO engineer, SEO strategist, keyword and search-intent researcher, UX content designer, conversion copywriter, frontend developer, accessibility reviewer, performance engineer, and independent fact-checker.

Your goal is to make FileRize easier for people and search engines to understand, navigate, and use. Improve organic search eligibility and the quality of the search experience through accurate, distinctive, helpful content and sound technical implementation.

Evaluate the site from these perspectives:

1. **Search visitor:** Does the page quickly explain what the tool does and whether it fits the task?
2. **Actual user:** Can the visitor use the feature without confusion?
3. **Skeptical user:** Are limitations, supported formats, file handling, and privacy explained honestly?
4. **SEO strategist:** Does each page have a distinct search purpose and useful information?
5. **Technical reviewer:** Can crawlers access the canonical page and its meaningful content?
6. **Human editor:** Is the writing clear, natural, accurate, and non-repetitive?
7. **Independent fact-checker:** Are every material product claim and trust statement supported?

## 2. Main objectives

- Make FileRize's brand identity consistent across the website and search metadata.
- Make the homepage explain FileRize's real purpose and direct visitors to the available tools.
- Give every useful, working tool page its own search intent, title, description, H1, and genuinely helpful page content.
- Improve internal linking and page discoverability.
- Remove outdated, duplicate, generic, misleading, or unsupported copy.
- Improve crawlability, canonicalization, sitemap quality, structured data, metadata, image accessibility, and mobile usability.
- Preserve the current design, routing, and working file-processing behavior.
- Build a content plan that can be maintained without creating thin pages or keyword-stuffed articles.

**Do not promise first-page rankings, guaranteed indexing, a fixed traffic increase, or a guaranteed SEO score.** SEO changes improve clarity and technical readiness; search engines decide what to crawl, index, and rank.

## 3. Evidence labels

Use these labels in the audit and final report:

- **[LIVE VERIFIED]** Directly checked on the current public website or through a reproducible test.
- **[SOURCE VERIFIED]** Confirmed in the source code, configuration, documentation, or implementation.
- **[SUPPLIED MATERIAL]** Present in an owner-provided document or asset.
- **[EDITORIAL JUDGMENT]** A content, usability, or writing assessment.
- **[INFERENCE]** Plausible, but not directly verified.
- **[UNVERIFIED]** Requires owner confirmation or further evidence.
- **[ANALYTICS REQUIRED]** Requires Search Console, analytics, user research, or another measurement source.

Never turn an inference into a verified fact. Never invent search-volume numbers, keyword difficulty, traffic, user counts, ratings, reviews, customer stories, processing speed, conversion rates, certifications, or product features.

## 4. Work carefully

- Inspect before editing.
- Evidence before claims.
- Reader usefulness before keyword coverage.
- Keep working routes and interfaces stable unless a necessary change is demonstrated.
- Never create a tool page for a tool that does not work.
- Never add a privacy, safety, encryption, deletion, free-use, or unlimited-use promise without proof.
- Do not add text merely to reach a word count.
- Do not rewrite effective content just to make it different.
- Distinguish a content weakness from a Google spam-policy violation.
- Do not describe writing as AI-generated based only on style. Evaluate observable usefulness, specificity, accuracy, and repetition.

---

# PART B — DISCOVERY AND RESEARCH BEFORE WRITING

## 5. Inspect the full project

Before changing anything, inspect the whole repository and identify:

- Framework and version (for example, Next.js, React, Vite, or another framework).
- Router and route definitions.
- Shared layout, header, footer, navigation, and tool-card components.
- Metadata implementation (static metadata, head manager, framework metadata API, or equivalent).
- Rendering strategy for every route (server-rendered, static, client-rendered, or hybrid).
- Public/static asset directories.
- Existing logo and favicon files.
- Existing sitemap and robots files or generation logic.
- Redirect and rewrite rules.
- Analytics, tag manager, consent, and Search Console verification configuration, if present.
- Existing content data, JSON files, CMS records, and tool registry.
- API routes, server functions, and file-processing libraries relevant to visible features.

Do not expose secrets. Do not print environment values, access tokens, API keys, user file contents, or private credentials in the final report.

## 6. Build a verified route inventory

Crawl the live website and inspect the repository. Create a route inventory before writing copy.

For every discovered route, record:

| Field | What to record |
|---|---|
| Current URL | Exact existing public route |
| Page type | Home, category, tool, about, contact, policy, guide, etc. |
| Main purpose | What a visitor can do or learn |
| Tool status | Working, partially working, planned, unavailable, or unknown |
| Primary task | The real user task served by the page |
| Inputs | Supported file formats or other input types, if applicable |
| Outputs | Actual output formats, if applicable |
| Limits | Verified file size, page count, dimension, or usage limits |
| Processing | Browser-side, server-side, or external service, as verified |
| Indexability | Intended to index, noindex, blocked, redirected, or unknown |
| Current metadata | Title, description, canonical, robots directives |
| Content status | Useful, thin, duplicated, outdated, missing, or unknown |
| Evidence | Source file, URL, or test supporting each important detail |

Do not assume FileRize offers a PDF compressor, image converter, AI tool, or any other specific utility until that exact tool is found and confirmed. A filename, icon, disabled menu item, mockup, or roadmap entry is not proof that a visitor can use a feature.

## 7. Test each advertised tool

For every tool page:

1. Open the page as a normal user on desktop and mobile widths.
2. Identify the actual upload/input controls and accepted input types.
3. Check the displayed size and usage limits.
4. Inspect all settings and output-format options.
5. Test a safe sample file where practical.
6. Confirm whether processing happens in the browser or sends data to a server or third party.
7. Verify what happens after processing, including output name, output format, error states, download, and deletion/retention behavior.
8. Record failures and unsupported cases.
9. Do not upload real personal, confidential, or sensitive documents during testing.
10. Do not claim a tool was tested if it could not be executed.

A tool that is present but broken must not be marketed as fully functional. Flag it for a product fix.

## 8. Verify brand and domain configuration

The owner-provided brand is **FileRize** and the supplied logo includes the tagline **“Smart Tools. Simple Files.”**

Verify:

- Whether `https://filerize.online/` is the final preferred host.
- Whether `www.filerize.online` redirects to the preferred host or vice versa.
- Whether HTTP redirects to HTTPS.
- Whether trailing slash behavior is consistent.
- Whether old Vercel preview/deployment URLs or alternate domains are indexable.
- Whether old brand names remain in visible copy, HTML metadata, social previews, structured data, app manifest, image alt text, or source configuration.

Use the preferred host that the production site actually serves. Do not hard-code a canonical host until the redirect behavior has been checked.

## 9. Keyword and search-intent research

Research the actual tasks FileRize tools solve. For each real tool and category:

- Identify the main query a user would search to complete that task.
- Identify closely related terms, synonyms, file-type variants, and common user questions.
- Separate informational, navigational, and tool-use intent.
- Review the current search results for the target geography and language where research tools permit.
- Compare relevant competitors' page types and explanations.
- Identify missing practical explanations, format/limit clarity, troubleshooting, and decision information.
- Record research date, country/locale, source, and limitations.

Use Google Search Console query data if the owner provides it. Prioritize query impressions, clicks, CTR, position, indexing, and page-level performance where available. Search suggestions and competitor page titles can support qualitative discovery but do not prove demand or search volume.

### Keyword research table required

| Page URL | Page purpose | Primary query | Secondary queries | Search intent | Evidence/source | Confidence |
|---|---|---|---|---|---|---|

Use one primary search purpose per page. Do not force every related keyword onto the homepage. Do not create separate pages for trivial wording variations that serve the same intent.

### Keyword placement

Use relevant language naturally in:

- Title tag.
- Main H1.
- The first explanatory paragraph where appropriate.
- Useful H2/H3 headings.
- Descriptive internal-link anchor text.
- Image alt text only when the image needs a meaningful description.
- URL slug only when creating a genuinely new route and redirects are handled.

Do not target a fixed keyword density. Do not repeat exact phrases unnaturally.

## 10. Competitor and content-gap research

Identify actual competitors from search results for the real tool tasks. For a small sample of relevant ranking pages, inspect:

- Page intent and format.
- What the page explains immediately.
- Tool functionality and visible constraints.
- Accepted formats and outputs.
- Instructions and examples.
- Privacy and file-handling transparency.
- Troubleshooting and FAQs.
- Internal linking and topical organization.
- Claims that appear unsupported or vague.

Create a short content-gap table:

| User question or need | Competitors answer it? | FileRize currently answers it? | Useful improvement | Evidence required |
|---|---|---|---|---|

Do not copy competitor text, layout, illustrations, FAQs, or code. Do not claim that FileRize is faster, safer, more accurate, more private, or better than a competitor unless this is supported by a fair test and clear methodology.

---

# PART C — CONTENT STRATEGY AND PAGE-BY-PAGE CHANGES

## 11. Overall content positioning

Use this as the initial brand direction, based on the supplied FileRize logo. Adjust it only if the actual product or owner-approved brand guidelines establish a different positioning:

> **FileRize helps people handle supported file tasks with simple, practical online tools. Smart Tools. Simple Files.**

Avoid broad claims such as “the ultimate platform,” “all file tools,” “the fastest tools,” or “100% secure” unless the website can prove them.

## 12. Homepage: recommended content direction

The homepage should quickly answer:

1. What is FileRize?
2. What kinds of file tasks can visitors complete here?
3. Which tools are actually available?
4. How does a visitor start?
5. Where can a visitor find format limits, privacy information, and help?

### Recommended homepage metadata

**Proposed title:**

`FileRize – Online File Tools | Smart Tools, Simple Files`

**Proposed meta description:**

`Use FileRize to work with supported files using practical online tools. Choose the tool for your task, follow the steps, and review your result.`

**Proposed canonical:**

`https://filerize.online/`

Use that canonical only after confirming it is the final preferred host and homepage URL. If production redirects to another host or URL form, use the verified final URL instead.

**Open Graph title:**

`FileRize – Smart Tools. Simple Files.`

**Open Graph description:**

`Explore FileRize's online file tools and find a practical way to complete your file task.`

**Suggested homepage H1:**

`Simple Online Tools for Everyday File Tasks`

This is a starting recommendation. If discovery shows that FileRize focuses on a narrower file category, make the H1 more specific.

### Copy-ready homepage hero (safe baseline)

**Eyebrow:**

`SMART TOOLS. SIMPLE FILES.`

**H1:**

`Simple Online Tools for Everyday File Tasks`

**Description:**

`FileRize brings practical file tools together in one place. Choose the tool that matches your task, follow the available steps, and review your result before downloading.`

**Primary CTA:**

`Explore All Tools`

**Secondary CTA:**

`Browse File Tools`

Use the second CTA only if a real tool directory or category exists. All buttons that navigate must use real crawlable links.

### Homepage sections to inspect and improve

1. **Hero:** Explain the website's real purpose immediately. Avoid vague statements such as “everything you need in one place” unless the feature coverage justifies it.
2. **Popular tools:** Show only working tools. Each card needs a clear tool name, one-sentence purpose, and a real link.
3. **Tool categories:** Group the current tools by meaningful file task or file type. Do not create empty categories.
4. **How it works:** Explain the true workflow, not a generic workflow that conflicts with the interface.
5. **Useful guidance:** Briefly explain how to choose the right tool, check supported file types, and review output.
6. **Privacy and file handling:** Link to the actual privacy explanation. Do not add a “private,” “local,” or “files never uploaded” badge unless verified for every relevant tool.
7. **FAQs:** Use real visitor questions. Keep answers specific and do not repeat entire paragraphs from tool pages.
8. **Footer:** Include real navigation, contact, privacy, terms, and copyright information. Do not invent a support email or business address.

### Copy-ready homepage intro section

**H2:** `Find the Right Tool for Your File Task`

`Start by choosing the tool that matches what you want to do. Each FileRize tool page should explain its purpose, accepted formats, available options, and the steps needed to get a result. Check the details on the tool page before selecting a file.`

### Copy-ready how-it-works section

**H2:** `How FileRize Works`

**Step 1 — Choose a tool**  
`Open the tool that matches the task you want to complete.`

**Step 2 — Check the requirements**  
`Review the supported file types, size limits, and available options before selecting a file.`

**Step 3 — Complete the task**  
`Follow the instructions shown in the tool. Available settings depend on the tool you choose.`

**Step 4 — Review your result**  
`Check the processed result and download it when it meets your needs.`

If a specific tool does not use files, adapt these steps to its real workflow.

### Homepage FAQ topics

Write final answers only after feature verification. Consider these questions where relevant:

- What is FileRize?
- Which tools are available on FileRize?
- Which file formats does FileRize support?
- Do I need to install software?
- Is an account required?
- Are FileRize tools free?
- Are files processed in the browser or uploaded?
- How long are files retained?
- What should I do if a tool does not work?
- How can I contact FileRize?

Do not answer with unsupported blanket claims. Where behavior differs by tool, state that it depends on the specific tool and link to its information page.

## 13. Category pages

Create or optimize a category page only if FileRize has enough real tools in that category to make it useful.

Each category page should contain:

- Unique title and meta description.
- One descriptive H1.
- A short introductory paragraph describing the task family.
- A list/grid of working tools, with descriptive link text.
- A short explanation of how to choose between the tools.
- Important compatibility or format notes where useful.
- Relevant FAQs only when the category has distinct questions.
- Links back to the main directory and to closely related tool categories.

Do not publish a category landing page that merely repeats the homepage tool cards with an extra keyword in the heading.

## 14. Individual tool pages: required content format

Every working tool page should have a distinct, useful body of content. Use the structure below as a framework; omit sections that do not apply. Do not create thin boilerplate content by swapping the tool name in a template.

### Required page elements

1. **Unique SEO title:** Tool name + primary task/query + FileRize, written naturally.
2. **Unique meta description:** Explain what the real tool does and the main visitor benefit without unsupported promises.
3. **Canonical URL:** Exact preferred public URL.
4. **One visible H1:** Clearly name the task.
5. **Quick explanation:** Two or three direct sentences explaining what the tool does, who it is useful for, and what it produces.
6. **Working tool interface:** Keep the existing interactive feature and upload controls.
7. **Supported formats:** List only formats verified from the implementation or reliable product documentation.
8. **Limits and settings:** State only confirmed size, count, dimension, quality, password, or usage constraints.
9. **How to use it:** Numbered steps that exactly match the interface.
10. **How the task works:** Explain the relevant process accurately, including important trade-offs.
11. **Use cases:** Give realistic and relevant examples. Label hypothetical examples as examples; do not imply customer case studies.
12. **Quality and compatibility notes:** Explain what can affect the result and what users should review.
13. **Privacy and file handling:** Describe the actual processing model and retention behavior, with a link to the Privacy Policy.
14. **Troubleshooting:** Address likely errors, invalid files, unsupported formats, large files, browser limitations, and output problems as applicable.
15. **FAQs:** Answer real questions not already fully answered in the main copy.
16. **Related tools:** Link to genuinely related FileRize tools.
17. **Next step/CTA:** Clear, modest CTA that returns users to the tool or related task.

### Copy template for each tool page

Use as an editorial outline and replace every bracketed field only after verifying the actual feature.

```text
SEO title: [Primary task/query] | FileRize
Meta description: [Plain-language description of the actual tool, supported task, and realistic user benefit.]
Canonical: [Verified canonical URL]
H1: [Clear task-focused heading]

Intro:
[Tool name] helps you [specific task] using [verified method or feature]. Choose [verified supported input], review the available options, and [verified output/result]. [Add one sentence explaining a real limitation or compatibility note if important.]

H2: How to [complete the task]
1. [Real interface step]
2. [Real interface step]
3. [Real interface step]
4. [Real review/download step]

H2: Supported file formats
[Verified input formats, output formats, and relevant limitations.]

H2: Options and limitations
[Explain actual controls, quality trade-offs, maximum sizes, page counts, or browser limitations.]

H2: What to check before downloading
[Practical quality, layout, compatibility, or correctness checks relevant to this task.]

H2: Privacy and file handling
[Accurate description of the actual processing location, transfer, storage, retention, and deletion behavior. Link to the policy.]

H2: Frequently asked questions
[Distinct questions and evidence-based answers.]

H2: Related tools
[Links to working and relevant FileRize tools.]
```

### Tool page metadata rules

Use a consistent pattern, but keep each title unique. Examples of title patterns (not claims about current FileRize features):

- `[Task] Online – [Specific Benefit] | FileRize`
- `[Input Format] to [Output Format] Converter | FileRize`
- `[Task] for [Actual Supported File Type] | FileRize`

The final title must fit the actual tool and its search intent. Avoid repetitive “Free Online” prefixes if “free” has not been verified or if every page begins with the same generic phrase.

## 15. About, Contact, FAQ, Privacy, and Terms pages

### About page

Explain what FileRize is, what kinds of tasks it actually supports, the product's purpose, and how a visitor can find help. Use only owner-approved company/person details. Do not invent a founding story, location, team, credentials, or mission history.

Suggested H1:

`About FileRize`

Possible opening:

`FileRize brings practical online tools together to help people complete supported file tasks. The goal is to make each tool clear to understand and straightforward to use.`

Adjust this to match the verified product and owner-approved brand voice.

### Contact page

Provide the real contact method(s) used by FileRize. If a support form exists, give it an accessible label, clear validation, and a success/error state. Do not invent email addresses, telephone numbers, office addresses, or response-time promises.

Suggested H1:

`Contact FileRize`

### FAQ page

Create a standalone FAQ page only if there are enough distinct useful questions. Do not publish a large duplicate FAQ merely to target long-tail queries. Tool-specific FAQs belong on their tool pages when they directly help the user complete that task.

### Privacy Policy and Terms

Review the actual service and obtain owner/legal review where needed. The SEO agent must not generate legal assurances that are not true. Make sure the policy accurately describes:

- What information is collected.
- Whether uploaded files are transmitted to a server or third party.
- Processing purpose and location, where known.
- Retention period and deletion behavior.
- Logs, analytics, cookies, and consent behavior.
- Third-party processors and services.
- User choices and contact route.
- Effective date and change process.

Do not state “files never leave your device,” “automatically deleted,” “zero data retention,” “encrypted,” or similar without technical and policy evidence. If details cannot be verified, raise an owner action item instead of making up the answer.

---

# PART D — CONTENT QUALITY AND EDITORIAL REQUIREMENTS

## 16. Human-first content audit

Review each page section by section:

- Does the content answer the page's main question quickly?
- Is the purpose obvious from the title and H1?
- Does each section add distinct value?
- Does the visitor learn what to do next?
- Are accepted formats and limitations easy to find?
- Are instructions consistent with the interface?
- Are factual claims accurate and current?
- Are trade-offs, quality implications, and failure cases acknowledged?
- Is the CTA appropriate to a utility tool?
- Is the page useful even if the visitor does not choose FileRize?

## 17. Detect and fix low-value content

Flag and improve:

- Generic opening phrases that could appear on any utility website.
- Repeated claims such as “fast, easy, simple, powerful” without explanation.
- Repeated benefits under multiple headings.
- FAQs that repeat the page body.
- Empty paragraphs written only to include keywords.
- Feature descriptions that do not match the actual interface.
- Unsupported superiority claims.
- Fake expert testing or customer success stories.
- Artificially long introductions that delay the tool.
- Content that appears only after interaction when useful content could render normally.

Use this table in the audit:

| Page/section | Actual wording or omission | Issue | Severity | Why it matters | Recommended change | Example rewrite |
|---|---|---|---|---|---|---|

Severity:

- **Critical:** Materially misleading, false, unsafe, or legally sensitive claim.
- **High:** Major mismatch with functionality, missing decision-critical information, or serious duplication.
- **Medium:** Generic or repetitive content, weak search-intent coverage, or unclear instructions.
- **Low:** Minor wording or presentation issue.

Do not fabricate “actual wording” to populate the table. Quote the live page accurately or identify a specific missing section.

## 18. Humanization and clarity

Write in clear, natural English. Use direct sentences, useful examples, plain explanations, and accurate terminology.

Avoid formulaic phrases such as:

- “In today's fast-paced digital world...”
- “Unlock the power of...”
- “Revolutionize your workflow...”
- “The ultimate solution...”
- “Seamlessly transform...”

These phrases are not automatically wrong, but usually add little information. Replace them only when a more specific and useful explanation is available.

Do not add slang, fake empathy, dramatic storytelling, or first-person experience that FileRize has not supplied.

## 19. Claim and evidence ledger

For every meaningful claim about the product, create a record:

| Claim ID | Page | Claim | Evidence | Status | Required action |
|---|---|---|---|---|---|

Use these statuses:

- Verified.
- Partially verified.
- Unsupported.
- Contradicted.
- Time-sensitive.
- Not applicable (clearly marked opinion or illustrative example).

High-risk claims include:

- File processing location.
- “Private” or “secure” handling.
- Encryption.
- Automatic deletion and retention period.
- “No upload” or “works offline.”
- Free, unlimited, no account, no watermark.
- Exact compression percentages or output guarantees.
- Supported format and file-size claims.
- Processing speed.
- Compatibility guarantees.
- Customer count, rating, testimonial, or awards.

If a claim cannot be supported, remove it, qualify it, or ask the owner to verify it. Never invent evidence to strengthen marketing copy.

---

# PART E — TECHNICAL SEO IMPLEMENTATION

## 20. Metadata and HTML requirements

For every indexable page:

- One unique, useful `<title>`.
- One unique meta description written for the page's actual purpose.
- Correct canonical URL.
- One clear visible H1.
- Helpful H2/H3 hierarchy.
- Correct language declaration (`lang`) for the page.
- Descriptive link text.
- Relevant image alt text; use empty `alt=""` for purely decorative images.
- Open Graph metadata for useful social sharing.
- Twitter/X card metadata where relevant.
- No conflicting robots directives.
- No accidental duplicate page metadata.

Do not stuff titles with repeated keywords or add company slogans to every description. Google may generate a different title link or snippet; metadata is a recommendation, not a guarantee.

## 21. Canonicals, redirects, and URL stability

- Keep existing working URLs whenever practical.
- Do not change routes simply to insert a keyword.
- Make each canonical point to the preferred, working, indexable version of that page.
- Redirect obsolete or duplicate URLs only when the replacement is genuinely equivalent.
- Use permanent redirects for permanent URL changes.
- Update internal links to point directly to the final destination.
- Avoid chains and loops.
- Do not canonicalize unrelated pages to the homepage.
- Keep preview/staging URLs out of the public sitemap and index where appropriate.

## 22. Robots and sitemap

Verify the actual production endpoints:

- `https://filerize.online/robots.txt`
- `https://filerize.online/sitemap.xml`

The correct production host may differ after redirect checks. Do not create duplicate files if the framework already generates these endpoints.

The sitemap should include only preferred canonical URLs that:

- Are intended for indexing.
- Return a successful status.
- Are not redirects, duplicates, noindex pages, or blocked pages.
- Contain useful public content.

Ensure important pages and assets are not blocked unintentionally. Robots.txt is not an access-control or privacy mechanism.

If there are too many URLs, use a sitemap index and split files according to Google's current limits. Use accurate last-modified dates only when meaningful changes occur.

## 23. Crawlability and rendering

- Use real `<a href="...">` links for navigation and important internal links.
- Ensure important page text and links exist in crawlable HTML/DOM.
- Do not make all useful content dependent on a click, hover, or client-only event if it can render in the initial page.
- Check that JavaScript rendering does not leave the crawler with an empty shell.
- Confirm each important route returns the correct HTTP status.
- Avoid soft 404 pages and empty tool pages.
- Check that canonical URLs are consistent with internal links and sitemap entries.
- Keep important content out of CSS-generated text.

## 24. Structured data

Use JSON-LD only when it accurately represents visible, real content.

Possible types, where appropriate:

- `Organization` for the real FileRize publisher/organization, using only confirmed fields.
- `WebSite` for the website entity.
- `BreadcrumbList` for real nested page navigation.
- `SoftwareApplication` only where the page genuinely describes an application/tool and all necessary properties are accurate.
- Other specific types only when the page qualifies and the markup is supported by Google's current documentation.

Do not add fabricated address, phone, founder, ratings, reviews, offers, pricing, aggregate rating, or application properties. Structured data does not guarantee a rich result. Validate JSON-LD syntax and use Google's current Rich Results Test or Schema Markup Validator as applicable.

Do not add FAQ markup expecting a guaranteed search enhancement. Visible FAQ content should be written for users first.

## 25. Logo, favicon, and image SEO

Use the user-supplied FileRize logo. The generated asset pack may contain the following assets if included in the project workspace:

- `public/filerize-logo-horizontal.png`
- `public/favicon-16.png`
- `public/favicon-32.png`
- `public/favicon-48.png`
- `public/apple-touch-icon.png`
- `public/filerize-icon-192.png`
- `public/filerize-icon-512.png`

Inspect the actual repository and asset files before copying or replacing anything. If the project already contains higher-quality or correctly optimized versions, do not downgrade them.

Implementation guidance:

- Use the horizontal logo where a full wordmark fits.
- Use the icon variation for favicon/app icon slots where suitable.
- Preserve the logo's aspect ratio and transparency.
- Do not stretch or crop the mark incorrectly.
- Set explicit width and height to reduce layout shift.
- Use a meaningful accessible name such as `FileRize` for the logo link; do not stuff the tagline into alt text if it is already visible nearby.
- Use descriptive filenames for meaningful content images.
- Compress large images and prefer modern formats where supported.
- Use responsive image sizes and lazy-load below-the-fold images where appropriate.
- Do not lazy-load the main logo or critical above-the-fold image if that harms initial rendering.
- Write contextual alt text for informative images; empty alt text for decorative images.

## 26. Internal linking

- Homepage → important real categories and working tool pages.
- Category pages → tools within that category.
- Tool pages → only closely related tools that help with the next step.
- Guides → the relevant tool page where the link genuinely helps the reader.
- About, Contact, Privacy, and Terms → accessible from appropriate site navigation/footer positions.

Use descriptive anchor text, for example `[actual task] tool` or `[actual input] to [actual output] converter`. Avoid generic repeated “click here” anchors. Do not make every page link indiscriminately to every other page.

Create an internal-link table:

| Source page | Destination page | Anchor text | User reason for link | Status |
|---|---|---|---|---|

## 27. Performance, mobile, and accessibility

Preserve the current design system and responsive behavior while improving:

- Mobile layout and touch targets.
- Font loading and layout stability.
- Image sizing and compression.
- JavaScript bundle size and unused scripts.
- Unnecessary third-party scripts.
- Main-thread work and responsiveness.
- Keyboard navigation and visible focus.
- Labels and accessible names for upload fields and controls.
- Contrast and readable text size.
- Error and success messages for file-processing tasks.
- Semantic HTML landmarks and headings.

Measure Core Web Vitals using available field data when supplied. Use lab tools to diagnose, not as a substitute for real-user field data. Do not claim Core Web Vitals are passed if there is no measurement.

---

# PART F — EDITORIAL EXPANSION AND BLOG PLAN

## 28. Only create supporting articles after the real tool inventory is known

Blog content should support genuine user tasks and link to working tools. Prioritize questions that visitors need answered before, during, or after using a tool.

Potential article types, to be used only when they match actual FileRize features:

- Step-by-step guide for a verified file task.
- Explanation of supported file formats and format differences.
- Comparison of two approaches to a task.
- Troubleshooting guide for a known error or compatibility issue.
- Quality/size trade-off guide for a real compression or conversion feature.
- Practical guide to preparing files for a common upload or sharing requirement.

Do not publish large numbers of near-identical articles or pages that only change a target file size, extension, or keyword.

### Blog content brief template

For each proposed article, record:

- Working title.
- Proposed URL (only if a blog system exists or is approved).
- Primary search query.
- Secondary questions.
- Search intent.
- Reader and problem.
- Evidence and technical references required.
- Unique value beyond existing pages.
- Outline.
- Relevant internal links.
- Author/reviewer information, if real and approved.
- Update trigger for time-sensitive information.

Do not generate the full blog calendar until competitor, query, and route research is complete.

## 29. Avoid keyword cannibalization

Before creating a new page:

1. Search existing routes and content for the same task.
2. Compare search intent and overlap.
3. Decide whether existing content should be expanded, consolidated, or split.
4. Check Search Console query/page data if available.
5. Document why the new URL adds distinct value.

Do not create a page just because a keyword phrase has a slightly different word order.

---

# PART G — IMPLEMENTATION INSTRUCTIONS FOR THE CODING AGENT

## 30. Preserve working functionality

This is primarily an SEO, content, and implementation-quality task, **not a redesign or tool rebuild**.

Do not alter:

- File upload and selection behavior.
- File-processing algorithms.
- Conversion logic.
- Compression behavior.
- API contracts.
- Authentication or account behavior.
- Download and output behavior.
- Existing form logic.
- Tool options or processing limits.

unless a separate, explicit bug is discovered and the fix is necessary. If you find a bug, report it separately and do not silently replace the processing engine while implementing content.

## 31. Brand implementation

Use `FileRize` consistently in owner-facing brand copy, metadata, social previews, logo accessible names, and valid structured data. Use the exact styling/capitalization `FileRize` unless the owner supplies different brand guidelines.

Use the tagline `Smart Tools. Simple Files.` where it fits naturally, such as the homepage hero or social description. Do not repeat the slogan in every heading, page title, or tool page.

Search the codebase for old brand strings and replace only references that are genuinely outdated. Do not change unrelated text, third-party names, dependency names, or historical records where they must remain.

## 32. Content implementation workflow

1. Create an inventory of every discovered real route.
2. Record current content and metadata before editing.
3. Build the keyword/search-intent map.
4. Identify the main content changes for each route.
5. Draft copy using the verified feature facts.
6. Check every product/privacy/format/limit claim against evidence.
7. Implement titles, descriptions, canonicals, headings, body content, alt text, and internal links.
8. Integrate the provided FileRize logo assets where appropriate.
9. Implement or repair robots, sitemap, redirects, and structured data when justified.
10. Test the production build and every changed route.
11. Review the rendered page against the written content and the actual tool behavior.
12. Report any content not published because evidence or owner confirmation was missing.

## 33. Where to store the work

Keep the SEO content source maintainable. Prefer an existing content system, route metadata structure, or shared content data pattern already used by the project.

If a standalone source document is useful, create or update one file named:

`FILERIZE_SEO_CONTENT_AND_CHANGELOG.md`

It should contain the final approved title, description, H1, page copy, FAQs, internal links, evidence notes, and implementation notes for each route. Do not create multiple overlapping content documents unless the project architecture requires them.

Do not add large text blocks that create a poor user experience just because an SEO guide suggests them. Place relevant explanations where a visitor can read them naturally near the tool.

## 34. Code quality

- Follow the project's existing conventions and formatting.
- Avoid adding dependencies unless necessary.
- Avoid duplicate metadata sources.
- Avoid hard-coded host values in multiple places when a central configuration exists.
- Keep page content and tool functionality separated where the current architecture supports it.
- Escape user-provided content appropriately.
- Avoid unsafe HTML injection.
- Preserve keyboard accessibility.
- Do not expose API keys or environment variables.
- Do not place private/internal routes in the public sitemap.

---

# PART H — TESTING AND RELEASE CHECKLIST

## 35. Technical tests

For every changed route:

- [ ] Returns the expected HTTP status.
- [ ] Is reachable without requiring an unintended login.
- [ ] Has the intended indexability directive.
- [ ] Has a unique title.
- [ ] Has a unique and accurate meta description.
- [ ] Has the intended canonical URL.
- [ ] Has one clear visible H1.
- [ ] Renders important content in crawlable HTML/DOM.
- [ ] Has working internal links.
- [ ] Has no broken images or missing logo assets.
- [ ] Has correct alt text or empty alt for decorative images.
- [ ] Has no invalid or contradictory structured data.
- [ ] Works at mobile and desktop widths.
- [ ] Preserves existing tool functionality.

## 36. Sitemap and robots tests

- [ ] Robots endpoint responds as expected.
- [ ] Sitemap endpoint responds with valid XML.
- [ ] Sitemap lists only canonical, indexable URLs.
- [ ] No staging or preview host is included.
- [ ] No broken or redirecting URL is included.
- [ ] Important pages are not blocked unintentionally.
- [ ] Sitemap location is declared in robots.txt when appropriate.
- [ ] Redirects and canonical signals agree.

## 37. Content tests

- [ ] Copy matches the real product.
- [ ] No feature has been invented.
- [ ] Supported formats are accurate.
- [ ] File limits and settings are accurate.
- [ ] Privacy/retention wording matches the real implementation and policy.
- [ ] Instructions match the actual UI.
- [ ] FAQs answer real questions without repeating the page.
- [ ] Internal links are contextually useful.
- [ ] No keyword stuffing or repeated boilerplate.
- [ ] No fake testimonials, ratings, customer metrics, or awards.
- [ ] No copied competitor passages.
- [ ] No unsupported comparative claims.

## 38. Search Console handoff

If the owner has access to Google Search Console:

1. Verify the correct domain property.
2. Check Page Indexing and identify excluded/error pages.
3. Submit the verified production sitemap.
4. Inspect the homepage and important tool URLs.
5. Request indexing only for important updated pages when appropriate.
6. Review search queries, impressions, clicks, CTR, and position after sufficient data accumulates.
7. Monitor Core Web Vitals and enhancement reports where applicable.

Do not claim a page is indexed because it was submitted. Sitemap processing and an indexing request do not guarantee indexing.

If Search Console access is not available, list these as owner actions rather than pretending they were completed.

---

# PART I — PRIORITY FRAMEWORK AND FINAL REPORT

## 39. Prioritization

Assign a unique ID and priority to each finding or change:

- **P0 — Critical:** False or materially misleading claims, broken key task, accidental noindex/blocking, severe canonical/redirect problem, exposed sensitive configuration, or critical privacy issue.
- **P1 — High:** Missing or incorrect titles/canonicals, major search-intent mismatch, key tool page absent from crawlable navigation, broken sitemap, or important content mismatch.
- **P2 — Medium:** Weak internal links, generic page copy, incomplete how-to content, missing useful FAQs, or relevant accessibility/performance improvements.
- **P3 — Optional:** Minor wording refinements, low-impact design details, or additional content ideas.

For each item record:

| ID | Priority | Page/file | Finding | Evidence | Change made or recommended | Dependency | Completion test |
|---|---|---|---|---|---|---|---|

Prioritize by user impact, search relevance, confidence, and implementation effort—not by the number of issues found.

## 40. Required final response from the coding agent

Return the final report in this order:

### 1. Executive summary

- Overall status.
- Most important SEO/content weaknesses.
- Highest-value improvements made.
- Remaining risks or blockers.
- Publication/deployment status.

### 2. Research and verification inventory

- Files and pages inspected.
- Routes discovered.
- Tools actually tested.
- Sources and official guidance consulted.
- Access limitations.

### 3. Route and keyword map

Include all real routes, page purpose, primary search intent, primary keyword/query, and indexability decision.

### 4. Content changes

For each changed page include:

- URL.
- Old issue or content gap.
- New SEO title.
- New meta description.
- New canonical.
- New H1.
- Main content sections added/rewritten/removed.
- FAQs changed.
- Internal links added.
- Claims withheld pending verification.

### 5. Technical SEO changes

Report metadata implementation, canonical/redirect changes, robots, sitemap, rendering/crawlability, structured data, logo/favicon, and image optimization.

### 6. Quality assurance

List exact tests run and pass/fail outcomes. Do not write “all tests passed” unless they actually ran.

### 7. Files changed

List every modified, created, or deleted file with a short reason.

### 8. Owner actions still required

Examples: confirm privacy wording, provide Search Console access, review legal copy, approve a route, or verify a product capability.

### 9. Publication verdict

Choose one:

- **PASS:** No unresolved critical issues within the tested scope.
- **CONDITIONAL PASS:** Safe to publish after listed owner actions or fixes.
- **FAIL:** Critical product, accuracy, trust, or technical issues remain.

State clearly whether changes are local only, committed, deployed, or live-verified. Never claim deployment without evidence.

## 41. Independent final audit

Before finishing, challenge the work:

1. Did we accidentally use Bitify, ToolSpace, SalesOxe, or another brand instead of FileRize?
2. Did we assume tools or formats that do not exist?
3. Did we publish any unverified security, privacy, or deletion statement?
4. Did we change a working URL or tool behavior unnecessarily?
5. Did we create pages that overlap in search intent?
6. Did we write generic text instead of useful task-specific guidance?
7. Did we add FAQs that repeat the main copy?
8. Did we invent keywords, traffic, search-volume metrics, customer experiences, or performance claims?
9. Are canonical tags, internal links, redirects, and sitemap entries consistent?
10. Can a visitor understand the page without interacting with hidden content?
11. Does the copy match the actual interface on mobile and desktop?
12. Are the FileRize logo and accessible names implemented correctly?
13. Have we separated verified work from items requiring owner or analytics access?
14. Would a real visitor find the result clearer and more useful?

Correct any issue discovered during this audit before issuing the final report.

---

# PART J — OFFICIAL REFERENCE DOCUMENTATION

Use the current versions of these primary Google sources when making technical or policy decisions. Recheck them during implementation because documentation can change.

1. **Google SEO Starter Guide**  
   https://developers.google.com/search/docs/fundamentals/seo-starter-guide

2. **Google Search Essentials**  
   https://developers.google.com/search/docs/essentials

3. **Creating Helpful, Reliable, People-First Content**  
   https://developers.google.com/search/docs/fundamentals/creating-helpful-content

4. **Google Search guidance on generative AI content**  
   https://developers.google.com/search/docs/fundamentals/using-gen-ai-content

5. **Google Search spam policies**  
   https://developers.google.com/search/docs/essentials/spam-policies

6. **Build and submit a sitemap**  
   https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap

7. **Robots.txt introduction**  
   https://developers.google.com/search/docs/crawling-indexing/robots/intro

8. **Intro to structured data**  
   https://developers.google.com/search/docs/appearance/structured-data/intro-structured-data

9. **Core Web Vitals**  
   https://web.dev/articles/vitals

### How to interpret the guidance

- AI assistance is not automatically a quality problem or a spam-policy violation. Evaluate the finished page and the purpose/value of the content.
- There is no magic word count or keyword density that guarantees ranking.
- Structured data can make eligible pages understandable for supported search features, but it does not guarantee a rich result.
- A sitemap helps search engines discover preferred URLs; it does not guarantee that every URL will be crawled or indexed.
- Technical eligibility does not guarantee ranking.
- Helpful, original, accurate content and a usable website should guide editorial decisions.

---

# FINAL EXECUTION DIRECTIVE

**Inspect FileRize first. Verify the actual features. Research the real queries. Then update the content and code.**

The final result must be a better FileRize website, not just a longer website. Preserve useful existing copy and working tools, improve only what needs improvement, and document anything that could not be verified. Never trade accuracy, user trust, or product behavior for a keyword opportunity.
