import fs from 'node:fs';
import path from 'node:path';
import { CATEGORIES, TOOLS, getToolBySlug } from '../config/tools.ts';

export interface PrerenderRoute {
  routePath: string;
  outFileRelative: string;
  title: string;
  description: string;
  h1: string;
  bodyHtml: string;
  jsonLd: Record<string, unknown> | Array<Record<string, unknown>>;
}

export const SITE_ORIGIN = 'https://www.filerize.online';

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

export function getPrerenderRoutes(siteOrigin = SITE_ORIGIN): PrerenderRoute[] {
  const cleanOrigin = siteOrigin.replace(/\/$/, '');
  const routes: PrerenderRoute[] = [];

  // 1. Homepage
  routes.push({
    routePath: '/',
    outFileRelative: 'index.html',
    title: 'FileRize – Online File Tools for PDF, Images & Text',
    description:
      'Use FileRize to compress PDFs, optimize and convert images, format JSON, generate QR codes, and handle everyday digital file tasks directly in your browser.',
    h1: 'Online File Tools for PDF, Images & Text',
    bodyHtml: buildStaticShell({
      eyebrow: 'SMART TOOLS. SIMPLE FILES.',
      h1: 'Online File Tools for PDF, Images & Text',
      description:
        'Use FileRize to compress PDFs, optimize and convert images, format JSON, generate QR codes, and handle everyday digital file tasks directly in your browser.',
      links: [
        { label: 'All Online File Tools', href: '/tools' },
        ...CATEGORIES.map((cat) => ({ label: `Online ${cat.name}`, href: `/${cat.slug}` })),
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
    h1: 'All Online File Tools',
    bodyHtml: buildStaticShell({
      eyebrow: 'FILE TOOLS DIRECTORY',
      h1: 'All Online File Tools',
      description:
        'Browse every working browser-based utility on FileRize for PDF documents, images, text analysis, JSON formatting, QR codes, and calculations.',
      links: TOOLS.map((t) => ({ label: t.h1 ?? t.name, href: `/tools/${t.slug}` })),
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
    routes.push({
      routePath: `/${cat.slug}`,
      outFileRelative: `${cat.slug}.html`,
      title: cat.seo.title,
      description: cat.seo.description,
      h1,
      bodyHtml: buildStaticShell({
        eyebrow: 'CATEGORY',
        h1,
        description: cat.longDescription,
        links: catTools.map((t) => ({ label: t.h1 ?? t.name, href: `/tools/${t.slug}` })),
      }),
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${cleanOrigin}/` },
          { '@type': 'ListItem', position: 2, name: 'All Tools', item: `${cleanOrigin}/tools` },
          { '@type': 'ListItem', position: 3, name: cat.name, item: `${cleanOrigin}/${cat.slug}` },
        ],
      },
    });
  }

  // 4. Tool pages
  for (const tool of TOOLS) {
    const cat = CATEGORIES.find((c) => c.id === tool.category);
    const h1 = tool.h1 ?? tool.name;
    const stepsHtml = `<ol class="mt-4 list-decimal pl-5 space-y-1 text-sm text-slate-600 dark:text-slate-300">${tool.howToSteps
      .map((step) => `<li>${escapeHtml(step)}</li>`)
      .join('')}</ol>`;
    const relatedLinks = tool.relatedTools
      .map((slug) => getToolBySlug(slug))
      .filter((rel): rel is NonNullable<typeof rel> => Boolean(rel))
      .map((rel) => ({ label: rel.h1 ?? rel.name, href: `/tools/${rel.slug}` }));

    routes.push({
      routePath: `/tools/${tool.slug}`,
      outFileRelative: path.join('tools', `${tool.slug}.html`),
      title: tool.seo.title,
      description: tool.seo.description,
      h1,
      bodyHtml: buildStaticShell({
        eyebrow: cat?.name ?? 'Online Tool',
        h1,
        description: tool.description,
        extraHtml: stepsHtml,
        links: [
          ...(cat ? [{ label: `All ${cat.name}`, href: `/${cat.slug}` }] : []),
          ...relatedLinks,
        ],
      }),
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name: tool.name,
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'Web',
          url: `${cleanOrigin}/tools/${tool.slug}`,
          description: tool.seo.description,
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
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
      ],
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
      routePath: '/faq',
      outFileRelative: 'faq.html',
      h1: 'Frequently Asked Questions',
      title: 'FileRize FAQ – Help with Online PDF and Image Tools',
      description:
        'Find answers about using FileRize, supported file formats, compression settings, file handling and troubleshooting common tool issues.',
      breadcrumbName: 'FAQ',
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
    routes.push({
      routePath: page.routePath,
      outFileRelative: page.outFileRelative,
      title: page.title,
      description: page.description,
      h1: page.h1,
      bodyHtml: buildStaticShell({
        eyebrow: 'FileRize',
        h1: page.h1,
        description: page.description,
        links: [
          { label: 'Home', href: '/' },
          { label: 'All Tools', href: '/tools' },
        ],
      }),
      jsonLd: {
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
    });
  }

  return routes;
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
  const escapedCanonical = escapeHtml(canonicalUrl);
  const jsonLdString = JSON.stringify(route.jsonLd).replaceAll('<', '\\u003c');

  let html = templateHtml;

  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapedTitle}</title>`);

  html = html.replace(
    /<meta\s+name="description"[\s\S]*?\/>/,
    `<meta name="description" content="${escapedDescription}" />`,
  );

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

export function writePrerenderedDistFiles(
  distDir: string,
  templateHtml: string,
  siteOrigin = SITE_ORIGIN,
): number {
  const routes = getPrerenderRoutes(siteOrigin);
  for (const route of routes) {
    const targetPath = path.join(distDir, route.outFileRelative);
    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    fs.writeFileSync(targetPath, renderStaticRouteHtml(templateHtml, route, siteOrigin), 'utf8');
  }
  return routes.length;
}
