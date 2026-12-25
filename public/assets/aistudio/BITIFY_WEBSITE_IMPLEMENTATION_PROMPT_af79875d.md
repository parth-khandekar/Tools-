# Bitify — Direct Website SEO Content Implementation Prompt

You are a careful senior frontend developer and technical SEO engineer. Update the existing Bitify website using the replacement-ready content provided in `BITIFY_READY_TO_PUBLISH_SEO_CONTENT.md`.

**Website:** https://www.bitify.online/  
**Brand:** Bitify

## Main objective

Replace outdated or generic SEO and marketing copy with the approved Bitify content, while preserving the site's current design, layout, routes, components, styling, and all working functionality.

This is a content and SEO implementation task, not a redesign or feature-rebuild task.

## Before editing

1. Inspect the whole project and identify the framework, routing system, metadata implementation and existing pages.
2. List every real route and identify its current page purpose.
3. Identify which tools are fully implemented, partly implemented, planned or unavailable.
4. Inspect the actual controls and supported file types for each tool.
5. Check how each tool processes files: in-browser, server-side or third-party service.
6. Identify the real privacy, retention, account, pricing and file-size-limit behavior.
7. Do not assume that a feature exists just because it appears in the content document.

## Brand correction

Replace the former brand name `ToolSpace` with `Bitify` in current website-facing content and metadata where it is outdated, including:

- HTML title tags
- Meta descriptions
- Open Graph metadata
- Twitter/X card metadata
- Visible headings and footer copy
- Logo accessible names and alt text, where appropriate
- Organization and WebSite structured data
- Default social-sharing metadata

Do not change unrelated references or third-party names.

## Page-by-page content implementation

Use the exact recommended copy from `BITIFY_READY_TO_PUBLISH_SEO_CONTENT.md` as the starting point for:

1. Homepage
2. PDF Compressor page
3. Image Compressor page
4. PDF Converter page, only if the converter is implemented
5. Image Converter page, only if the converter is implemented
6. About page, if it exists or is approved for creation
7. Contact page, if it exists or is approved for creation
8. FAQ page, if it exists or is approved for creation

For every implemented page:

- Add a unique, concise `<title>` tag.
- Add a unique meta description.
- Set the correct canonical URL.
- Use one meaningful visible H1.
- Preserve logical H2 and H3 hierarchy.
- Add original page copy that accurately describes the tool.
- Add relevant internal links to real routes only.
- Add descriptive image alt text where the image conveys information.
- Ensure metadata and visible headings describe the same page topic.

Do not create a page for a tool that is not functional. Do not publish AI tool claims unless AI tools are actually accessible to visitors.

## Preserve the actual tool interface

Do not modify the processing engine, file upload behavior, compression algorithm, file conversion logic, component state, download behavior or API integration just to match marketing copy.

For the PDF Compressor:

- Keep the working upload control and all existing processing behavior.
- Only describe compression levels, target file size, output estimates or quality settings if those controls actually exist.
- Explain that output size depends on the original PDF and its contents.
- Do not guarantee an exact target file size unless the software can guarantee it and validates the result.
- Do not claim quality is unchanged if lossy image re-encoding can occur.

For the Image Compressor:

- Keep existing upload and output behavior.
- Describe only supported formats and actual controls.
- Explain that lossy compression can affect image quality.
- Do not promise exact file sizes unless the actual tool reliably supports and verifies them.

## Privacy and trust claims

Never add claims such as `100% secure`, `files never leave your device`, `no files are stored`, `automatic deletion`, `encrypted`, `no signup`, `unlimited`, or `100% free` unless verified from the implementation and actual service policy.

If the file-processing behavior cannot be confirmed, retain neutral wording and add a note for the site owner to verify it before publishing.

Do not invent company names, addresses, support email addresses, legal statements, testimonials, ratings, awards or user counts.

## SEO and crawlability

- Ensure navigation links are real anchor elements with valid href attributes.
- Check that the homepage links to all important available tool pages.
- Add relevant cross-links between related PDF and image tools.
- Use descriptive anchor text; avoid repeated generic `click here` links.
- Preserve current working URLs wherever possible.
- Do not rename routes unless necessary and approved.
- If a route must change, add an appropriate permanent redirect from the old URL.
- Ensure canonical URLs point to the preferred version of each page.
- Update the XML sitemap to include only canonical, indexable pages that return successful responses.
- Ensure robots.txt does not block important pages or assets needed for rendering.
- Avoid duplicate title tags and duplicate descriptions.
- Do not generate thin pages just to target slightly different keyword variations.

## Structured data

Add only schema that matches real website content. Consider Organization and WebSite on the homepage and BreadcrumbList on nested pages. Use SoftwareApplication only where it accurately represents the actual tool and the required properties are available. Do not invent aggregate ratings, reviews, pricing or claims. Validate all JSON-LD syntax.

## Performance and accessibility

- Preserve responsive behavior.
- Do not add heavy libraries or unnecessary scripts for SEO text.
- Keep the actual tool controls accessible by keyboard.
- Maintain labels and accessible names for inputs and buttons.
- Avoid layout shifts when adding text or images.
- Keep image assets optimized and include width/height where appropriate.
- Do not make important content visible only after a user interaction if it can be rendered normally.

## Quality assurance

After making changes:

1. Build the project and fix any errors introduced by the content update.
2. Visit each changed route.
3. Confirm that the title, meta description, canonical URL and H1 are correct.
4. Confirm each page's text matches the functionality that is actually present.
5. Test the PDF and image tools without changing their processing behavior.
6. Test navigation and internal links.
7. Test mobile layouts.
8. Confirm that no ToolSpace branding remains where Bitify branding is intended.
9. Confirm sitemap and robots file validity if those files are part of the project.
10. Report any copy that was withheld because its related feature or privacy claim could not be verified.

## Required final report

Provide:

- List of files changed
- List of routes updated
- SEO title and meta description applied to each route
- H1 applied to each route
- Internal links added or corrected
- Structured data added, if any
- Technical SEO changes made
- Tests completed and results
- Unsupported or unverified claims intentionally omitted
- Pages that still need content or functionality

**Important:** Implement the supplied content in the existing project. Do not return another SEO strategy document in place of making the requested code changes. If the project files are unavailable, state exactly what files or access are needed and do not pretend that changes were deployed to the live website.
