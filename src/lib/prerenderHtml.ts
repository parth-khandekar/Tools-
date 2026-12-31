import fs from 'node:fs';
import path from 'node:path';
import { CATEGORIES, TOOLS, getToolBySlug } from '../config/tools.ts';

export interface PrerenderRoute {
  routePath: string;
  outFileRelative: string;
  title: string;
  description: string;
  robotsMeta?: string;
  h1: string;
  bodyHtml: string;
  jsonLd: Record<string, unknown> | Array<Record<string, unknown>>;
}

export const SITE_ORIGIN = 'https://www.filerize.online';

export const STATIC_FAQ_ITEMS = [
  {
    q: 'What is FileRize?',
    a: 'FileRize is an online tools platform for common digital tasks, including supported PDF, image, text, developer, and calculator workflows.',
  },
  {
    q: 'Do I need to install software?',
    a: 'FileRize tools are accessed through a web browser without a separate desktop application. Requirements can differ by tool, browser, and device, so check the relevant page for compatibility and size limits.',
  },
  {
    q: 'Are FileRize tools free?',
    a: 'All public browser tools currently available on FileRize can be used without payment or mandatory registration. Check each individual tool page for supported formats and file-size or page-count limits.',
  },
  {
    q: 'Which file formats are supported?',
    a: 'Each tool lists its accepted upload and output formats directly in its workspace and Formats & Limitations section. Check those details before selecting a file.',
  },
  {
    q: 'Why did my file fail to process?',
    a: "The file may be unsupported, damaged, encrypted or password-protected, larger than the tool's limit, or exceed your current browser memory. Try a valid supported file and check the tool's file requirements.",
  },
  {
    q: 'Will compression affect quality?',
    a: 'It can. The effect depends on the file, output format, and compression settings you choose. Always review the output preview or file readability before replacing the original.',
  },
  {
    q: 'Are my files stored on FileRize?',
    a: 'All current utilities process files locally inside your browser tab rather than uploading files to our servers. If you sign in to an optional account, FileRize stores only your profile, preferences, and tool activity metadata (tool name, status, and timestamp). Read the Privacy Policy for full details.',
  },
  {
    q: 'How can I report a problem?',
    a: 'Use the Contact page and tell us which tool you used, what step failed, and which browser or device you were using. Avoid sending passwords, payment details, or confidential file contents.',
  },
] as const;

export function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function buildStaticShell(params: {
  eyebrow?: string;
  h1: string;
  description: string;
  links?: Array<{ label: string; href: string }>;
  extraHtml?: string;
}): string {
  const linksHtml = params.links?.length
    ? `<nav aria-label="Related links" class="mt-6 flex flex-wrap gap-3">${params.links
        .map(
          (link) =>
            `<a href="${escapeHtml(link.href)}" class="text-sm font-medium text-blue-600 underline">${escapeHtml(link.label)}</a>`,
        )
        .join('')}</nav>`
    : '';

  const eyebrowHtml = params.eyebrow
    ? `<p class="text-xs font-semibold tracking-wider uppercase text-blue-600 mb-3">${escapeHtml(params.eyebrow)}</p>`
    : '';

  return [
    '<main class="max-w-5xl mx-auto px-4 sm:px-6 py-12">',
    eyebrowHtml,
    `<h1 class="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">${escapeHtml(params.h1)}</h1>`,
    `<p class="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">${escapeHtml(params.description)}</p>`,
    params.extraHtml ?? '',
    linksHtml,
    '</main>',
  ]
    .filter(Boolean)
    .join('');
}

function buildFaqHtml(items: Array<{ question: string; answer: string }>): string {
  if (items.length === 0) return '';
  return `<section class="mt-8 space-y-4"><h2 class="text-lg font-semibold text-slate-900 dark:text-white">Frequently Asked Questions</h2>${items
    .map(
      (item) =>
        `<div><h3 class="text-base font-medium text-slate-900 dark:text-white">${escapeHtml(item.question)}</h3><p class="mt-1 text-sm text-slate-600 dark:text-slate-300">${escapeHtml(item.answer)}</p></div>`,
    )
    .join('')}</section>`;
}

export function getPrerenderRoutes(siteOrigin = SITE_ORIGIN): PrerenderRoute[] {
  const cleanOrigin = siteOrigin.replace(/\/$/, '');
  const routes: PrerenderRoute[] = [];

  // 1. Homepage
  const homeCategoryCardsHtml = `<section class="mt-8 grid gap-4 sm:grid-cols-2"><h2 class="sr-only">Tool Categories</h2>${CATEGORIES.map(
    (cat) =>
      `<div><h3 class="font-semibold text-slate-900 dark:text-white"><a href="/${escapeHtml(cat.slug)}" class="text-blue-600 underline">Online ${escapeHtml(cat.name)}</a></h3><p class="mt-1 text-sm text-slate-600 dark:text-slate-300">${escapeHtml(cat.description)}</p></div>`,
  ).join('')}</section>`;

  routes.push({
    routePath: '/',
    outFileRelative: 'index.html',
    title: 'FileRize – Free Online PDF, Image & File Tools',
    description:
      'Free and easy online PDF tools and image utilities in your browser. Compress PDF files, merge or split PDFs, rotate pages, convert JPG to PDF and PDF to JPG.',
    robotsMeta: 'index, follow',
    h1: 'Online PDF, Image & File Tools',
    bodyHtml: buildStaticShell({
      eyebrow: 'SMART TOOLS. SIMPLE FILES.',
      h1: 'Online PDF, Image & File Tools',
      description:
        'Free and easy online PDF tools and image utilities in your browser. Compress PDF files, merge or split PDFs, rotate pages, convert JPG to PDF and PDF to JPG.',
      extraHtml: homeCategoryCardsHtml,
      links: [
        { label: 'All Online File Tools', href: '/tools' },
        { label: 'Compress PDF', href: '/tools/pdf-compressor' },
        { label: 'Merge PDF', href: '/tools/merge-pdf' },
        { label: 'Split PDF', href: '/tools/split-pdf' },
        { label: 'Rotate PDF', href: '/tools/rotate-pdf' },
        { label: 'JPG & PNG to PDF', href: '/tools/image-to-pdf' },
        { label: 'PDF to JPG & PNG', href: '/tools/pdf-to-image' },
        { label: 'Compress Images Online', href: '/tools/image-compressor' },
        { label: 'About FileRize', href: '/about' },
        { label: 'FAQ', href: '/faq' },
        { label: 'Privacy Policy', href: '/privacy' },
      ],
    }),
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: 'FileRize',
        url: `${cleanOrigin}/`,
        logo: `${cleanOrigin}/filerize-icon-512.png`,
      },
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'FileRize',
        url: `${cleanOrigin}/`,
      },
    ],
  });

  // 2. All tools directory
  routes.push({
    routePath: '/tools',
    outFileRelative: 'tools.html',
    title: 'All Online Tools – PDF, Image, Text & Calculators | FileRize',
    description:
      'Browse every working browser-based utility on FileRize for PDF documents, images, text analysis, JSON formatting, QR codes, and calculations.',
    robotsMeta: 'index, follow',
    h1: 'All Online File Tools',
    bodyHtml: buildStaticShell({
      eyebrow: 'FILE TOOLS DIRECTORY',
      h1: 'All Online File Tools',
      description:
        'Browse every working browser-based utility on FileRize for PDF documents, images, text analysis, JSON formatting, QR codes, and calculations.',
      links: [
        ...CATEGORIES.map((cat) => ({ label: `Online ${cat.name}`, href: `/${cat.slug}` })),
        ...TOOLS.map((t) => ({ label: t.h1 ?? t.name, href: `/tools/${t.slug}` })),
      ],
    }),
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${cleanOrigin}/` },
        { '@type': 'ListItem', position: 2, name: 'All Tools', item: `${cleanOrigin}/tools` },
      ],
    },
  });

  // 3. Category pages
  for (const cat of CATEGORIES) {
    const catTools = TOOLS.filter((t) => t.category === cat.id);
    const h1 = `Online ${cat.name}`;
    const catExtraHtml = [
      cat.choosingGuide
        ? `<section class="mt-6"><h2 class="text-lg font-semibold text-slate-900 dark:text-white">Choosing the Right Tool</h2><p class="mt-2 text-sm text-slate-600 dark:text-slate-300">${escapeHtml(cat.choosingGuide)}</p></section>`
        : '',
      cat.compatibilityNotes
        ? `<section class="mt-6"><h2 class="text-lg font-semibold text-slate-900 dark:text-white">Compatibility &amp; Browser Processing</h2><p class="mt-2 text-sm text-slate-600 dark:text-slate-300">${escapeHtml(cat.compatibilityNotes)}</p></section>`
        : '',
      cat.faqs?.length ? buildFaqHtml(cat.faqs) : '',
    ]
      .filter(Boolean)
      .join('');

    const catJsonLd: Array<Record<string, unknown>> = [
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${cleanOrigin}/` },
          { '@type': 'ListItem', position: 2, name: 'All Tools', item: `${cleanOrigin}/tools` },
          { '@type': 'ListItem', position: 3, name: cat.name, item: `${cleanOrigin}/${cat.slug}` },
        ],
      },
    ];
    if (cat.faqs?.length) {
      catJsonLd.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: cat.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: { '@type': 'Answer', text: faq.answer },
        })),
      });
    }

    routes.push({
      routePath: `/${cat.slug}`,
      outFileRelative: `${cat.slug}.html`,
      title: cat.seo.title,
      description: cat.seo.description,
      robotsMeta: 'index, follow',
      h1,
      bodyHtml: buildStaticShell({
        eyebrow: 'CATEGORY',
        h1,
        description: cat.longDescription,
        extraHtml: catExtraHtml,
        links: catTools.map((t) => ({ label: t.h1 ?? t.name, href: `/tools/${t.slug}` })),
      }),
      jsonLd: catJsonLd,
    });
  }

  // 4. Tool pages
  for (const tool of TOOLS) {
    const cat = CATEGORIES.find((c) => c.id === tool.category);
    const h1 = tool.h1 ?? tool.name;
    const formatsHtml = `<p class="mt-3 text-sm text-slate-500 dark:text-slate-400">Input: ${escapeHtml(tool.inputFormats.join(', '))} · Output: ${escapeHtml(tool.outputFormats.join(', '))}</p>`;
    const privacyHtml =
      '<section class="mt-6"><h2 class="text-lg font-semibold text-slate-900 dark:text-white">Browser-First Privacy</h2><p class="mt-2 text-sm text-slate-600 dark:text-slate-300">Your files and text are processed locally in your browser for this tool and are not uploaded to our servers. If you sign in, only tool usage metadata is saved to your account history.</p></section>';
    const stepsHtml = `<section class="mt-6"><h2 class="text-lg font-semibold text-slate-900 dark:text-white">How to Use ${escapeHtml(tool.name)}</h2><ol class="mt-2 list-decimal pl-5 space-y-1 text-sm text-slate-600 dark:text-slate-300">${tool.howToSteps
      .map((step) => `<li>${escapeHtml(step)}</li>`)
      .join('')}</ol></section>`;
    const limitationsHtml = `<section class="mt-6"><h2 class="text-lg font-semibold text-slate-900 dark:text-white">Formats &amp; Limitations</h2><p class="mt-2 text-sm text-slate-600 dark:text-slate-300">${escapeHtml(tool.audience)}</p><ul class="mt-2 list-disc pl-5 space-y-1 text-sm text-slate-600 dark:text-slate-300">${tool.limitations
      .map((lim) => `<li>${escapeHtml(lim)}</li>`)
      .join('')}</ul></section>`;
    const editorialHtml = (tool.editorialSections ?? [])
      .map(
        (sec) =>
          `<section class="mt-6"><h2 class="text-lg font-semibold text-slate-900 dark:text-white">${escapeHtml(sec.heading)}</h2><p class="mt-2 text-sm text-slate-600 dark:text-slate-300">${escapeHtml(sec.body)}</p></section>`,
      )
      .join('');
    const faqsHtml = buildFaqHtml(tool.faqs);

    const relatedLinks = tool.relatedTools
      .map((slug) => getToolBySlug(slug))
      .filter((rel): rel is NonNullable<typeof rel> => Boolean(rel))
      .map((rel) => ({ label: rel.h1 ?? rel.name, href: `/tools/${rel.slug}` }));

    const toolJsonLd: Array<Record<string, unknown>> = [
      {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: h1,
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'Any (Web Browser)',
        url: `${cleanOrigin}/tools/${tool.slug}`,
        description: tool.seo.description,
        publisher: {
          '@type': 'Organization',
          name: 'FileRize',
          url: `${cleanOrigin}/`,
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${cleanOrigin}/` },
          ...(cat
            ? [{ '@type': 'ListItem', position: 2, name: cat.name, item: `${cleanOrigin}/${cat.slug}` }]
            : []),
          {
            '@type': 'ListItem',
            position: cat ? 3 : 2,
            name: tool.name,
            item: `${cleanOrigin}/tools/${tool.slug}`,
          },
        ],
      },
    ];
    if (tool.faqs.length > 0) {
      toolJsonLd.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: tool.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: { '@type': 'Answer', text: faq.answer },
        })),
      });
    }

    routes.push({
      routePath: `/tools/${tool.slug}`,
      outFileRelative: path.join('tools', `${tool.slug}.html`),
      title: tool.seo.title,
      description: tool.seo.description,
      robotsMeta: 'index, follow',
      h1,
      bodyHtml: buildStaticShell({
        eyebrow: cat?.name ?? 'Online Tool',
        h1,
        description: tool.description,
        extraHtml: `${formatsHtml}${privacyHtml}${stepsHtml}${limitationsHtml}${editorialHtml}${faqsHtml}`,
        links: [
          ...(cat ? [{ label: `All ${cat.name}`, href: `/${cat.slug}` }] : []),
          ...relatedLinks,
        ],
      }),
      jsonLd: toolJsonLd,
    });
  }

  // 5. Info / Trust pages
  const infoPages: Array<{
    routePath: string;
    outFileRelative: string;
    h1: string;
    title: string;
    description: string;
    breadcrumbName: string;
    extraHtml?: string;
    extraJsonLd?: Record<string, unknown>;
  }> = [
    {
      routePath: '/about',
      outFileRelative: 'about.html',
      h1: 'About FileRize',
      title: 'About FileRize – Practical Online Tools for Everyday Tasks',
      description:
        'Learn about FileRize, an online tools platform focused on making common PDF, image and digital tasks easier to complete.',
      breadcrumbName: 'About',
    },
    {
      routePath: '/contact',
      outFileRelative: 'contact.html',
      h1: 'Contact FileRize',
      title: 'Contact FileRize – Questions, Feedback and Support',
      description:
        'Contact FileRize with questions, feedback or technical issues. Tell us which tool you used and what happened so we can understand your request.',
      breadcrumbName: 'Contact',
    },
    {
      routePath: '/faq',
      outFileRelative: 'faq.html',
      h1: 'Frequently Asked Questions',
      title: 'FileRize FAQ – Help with Online PDF and Image Tools',
      description:
        'Find answers about using FileRize, supported file formats, compression settings, file handling and troubleshooting common tool issues.',
      breadcrumbName: 'FAQ',
      extraHtml: buildFaqHtml(STATIC_FAQ_ITEMS.map((item) => ({ question: item.q, answer: item.a }))),
      extraJsonLd: {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: STATIC_FAQ_ITEMS.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: { '@type': 'Answer', text: item.a },
        })),
      },
    },
    {
      routePath: '/privacy',
      outFileRelative: 'privacy.html',
      h1: 'Privacy Policy',
      title: 'Privacy Policy – FileRize',
      description:
        'How FileRize handles browser-based file processing, optional account metadata, and contact form submissions.',
      breadcrumbName: 'Privacy Policy',
    },
    {
      routePath: '/terms',
      outFileRelative: 'terms.html',
      h1: 'Terms of Service',
      title: 'Terms of Service – FileRize',
      description:
        'Terms and general service disclaimer governing use of FileRize browser-based online tools.',
      breadcrumbName: 'Terms of Service',
    },
  ];

  for (const page of infoPages) {
    const jsonLdList: Array<Record<string, unknown>> = [
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${cleanOrigin}/` },
          {
            '@type': 'ListItem',
            position: 2,
            name: page.breadcrumbName,
            item: `${cleanOrigin}${page.routePath}`,
          },
        ],
      },
    ];
    if (page.extraJsonLd) {
      jsonLdList.push(page.extraJsonLd);
    }

    routes.push({
      routePath: page.routePath,
      outFileRelative: page.outFileRelative,
      title: page.title,
      description: page.description,
      robotsMeta: 'index, follow',
      h1: page.h1,
      bodyHtml: buildStaticShell({
        eyebrow: 'FileRize',
        h1: page.h1,
        description: page.description,
        extraHtml: page.extraHtml,
        links: [
          { label: 'Home', href: '/' },
          { label: 'All Tools', href: '/tools' },
        ],
      }),
      jsonLd: jsonLdList.length === 1 ? jsonLdList[0]! : jsonLdList,
    });
  }

  return routes;
}

export function getUtilityPrerenderRoutes(siteOrigin = SITE_ORIGIN): PrerenderRoute[] {
  const cleanOrigin = siteOrigin.replace(/\/$/, '');
  return [
    {
      routePath: '/dashboard',
      outFileRelative: 'dashboard.html',
      title: 'Account Dashboard | FileRize',
      description: 'Manage your FileRize profile, theme preferences, and tool usage history.',
      robotsMeta: 'noindex, nofollow',
      h1: 'Account Dashboard',
      bodyHtml: buildStaticShell({
        eyebrow: 'FileRize Account',
        h1: 'Account Dashboard',
        description: 'Manage your FileRize profile, theme preferences, and tool usage history.',
        links: [{ label: 'Back to Homepage', href: '/' }],
      }),
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: 'Account Dashboard',
        url: `${cleanOrigin}/dashboard`,
      },
    },
    {
      routePath: '/',
      outFileRelative: '404.html',
      title: 'Page Not Found | FileRize',
      description: 'The requested page could not be found on FileRize.',
      robotsMeta: 'noindex, nofollow',
      h1: 'Page not found',
      bodyHtml: buildStaticShell({
        eyebrow: '404',
        h1: 'Page not found',
        description: 'The page you requested does not exist on FileRize.',
        links: [
          { label: 'Back to Homepage', href: '/' },
          { label: 'Browse All Tools', href: '/tools' },
          { label: 'PDF Tools', href: '/pdf-tools' },
          { label: 'Image Tools', href: '/image-tools' },
        ],
      }),
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: 'Page Not Found',
        url: `${cleanOrigin}/`,
      },
    },
  ];
}

export function renderStaticRouteHtml(
  templateHtml: string,
  route: PrerenderRoute,
  siteOrigin = SITE_ORIGIN,
): string {
  const cleanOrigin = siteOrigin.replace(/\/$/, '');
  const canonicalUrl = `${cleanOrigin}${route.routePath}`;
  const escapedTitle = escapeHtml(route.title);
  const escapedDescription = escapeHtml(route.description);
  const escapedRobots = escapeHtml(route.robotsMeta ?? 'index, follow');
  const escapedCanonical = escapeHtml(canonicalUrl);
  const jsonLdString = JSON.stringify(route.jsonLd).replaceAll('<', '\\u003c');

  let html = templateHtml;

  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapedTitle}</title>`);

  html = html.replace(
    /<meta\s+name="description"[\s\S]*?\/>/,
    `<meta name="description" content="${escapedDescription}" />`,
  );

  if (/<meta\s+name="robots"[\s\S]*?\/>/.test(html)) {
    html = html.replace(
      /<meta\s+name="robots"[\s\S]*?\/>/,
      `<meta name="robots" content="${escapedRobots}" />`,
    );
  } else {
    html = html.replace('</head>', `    <meta name="robots" content="${escapedRobots}" />\n  </head>`);
  }

  if (/<link\s+rel="canonical"[\s\S]*?\/>/.test(html)) {
    html = html.replace(
      /<link\s+rel="canonical"[\s\S]*?\/>/,
      `<link rel="canonical" href="${escapedCanonical}" />`,
    );
  } else {
    html = html.replace('</head>', `    <link rel="canonical" href="${escapedCanonical}" />\n  </head>`);
  }

  html = html.replace(
    /<meta\s+property="og:url"[\s\S]*?\/>/,
    `<meta property="og:url" content="${escapedCanonical}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:title"[\s\S]*?\/>/,
    `<meta property="og:title" content="${escapedTitle}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:description"[\s\S]*?\/>/,
    `<meta property="og:description" content="${escapedDescription}" />`,
  );
  html = html.replace(
    /<meta\s+name="twitter:title"[\s\S]*?\/>/,
    `<meta name="twitter:title" content="${escapedTitle}" />`,
  );
  html = html.replace(
    /<meta\s+name="twitter:description"[\s\S]*?\/>/,
    `<meta name="twitter:description" content="${escapedDescription}" />`,
  );

  html = html.replace(
    /<script id="filerize-jsonld" type="application\/ld\+json">[\s\S]*?<\/script>/,
    `<script id="filerize-jsonld" type="application/ld+json">${jsonLdString}</script>`,
  );

  if (/<!--prerender-start-->[\s\S]*?<!--prerender-end-->/.test(html)) {
    html = html.replace(
      /<!--prerender-start-->[\s\S]*?<!--prerender-end-->/,
      `<!--prerender-start-->${route.bodyHtml}<!--prerender-end-->`,
    );
  } else {
    html = html.replace(
      /<div id="root"><\/div>/,
      `<div id="root"><!--prerender-start-->${route.bodyHtml}<!--prerender-end--></div>`,
    );
  }

  return html;
}

export function generateSitemapXml(siteOrigin = SITE_ORIGIN): string {
  const cleanOrigin = siteOrigin.replace(/\/$/, '');
  const routes = getPrerenderRoutes(cleanOrigin);
  const urlEntries = routes
    .map((route) => {
      const changefreq = ['/about', '/contact', '/faq', '/privacy', '/terms'].includes(
        route.routePath,
      )
        ? 'monthly'
        : 'weekly';
      return `  <url>\n    <loc>${cleanOrigin}${route.routePath}</loc>\n    <changefreq>${changefreq}</changefreq>\n  </url>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlEntries}\n</urlset>\n`;
}

export function generateRobotsTxt(siteOrigin = SITE_ORIGIN): string {
  const cleanOrigin = siteOrigin.replace(/\/$/, '');
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /dashboard',
    'Disallow: /api/',
    '',
    `Sitemap: ${cleanOrigin}/sitemap.xml`,
    '',
  ].join('\n');
}

export function writePrerenderedDistFiles(
  distDir: string,
  templateHtml: string,
  siteOrigin = SITE_ORIGIN,
): number {
  const allRoutes = [
    ...getPrerenderRoutes(siteOrigin),
    ...getUtilityPrerenderRoutes(siteOrigin),
  ];
  for (const route of allRoutes) {
    const targetPath = path.join(distDir, route.outFileRelative);
    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    fs.writeFileSync(targetPath, renderStaticRouteHtml(templateHtml, route, siteOrigin), 'utf8');
  }
  fs.writeFileSync(path.join(distDir, 'sitemap.xml'), generateSitemapXml(siteOrigin), 'utf8');
  fs.writeFileSync(path.join(distDir, 'robots.txt'), generateRobotsTxt(siteOrigin), 'utf8');
  return allRoutes.length;
}
