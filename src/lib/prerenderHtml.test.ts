import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  generateRobotsTxt,
  generateSitemapXml,
  getPrerenderRoutes,
  getUtilityPrerenderRoutes,
  renderStaticRouteHtml,
} from './prerenderHtml.ts';
import { extractSitemapUrls } from './indexnow.ts';

test('every public sitemap URL has a dedicated prerendered HTML output with one H1 <= 150 chars and valid metadata', () => {
  const sitemapXml = fs.readFileSync(path.resolve(process.cwd(), 'public/sitemap.xml'), 'utf8');
  const sitemapPaths = extractSitemapUrls(sitemapXml, 'www.filerize.online').map(
    (u) => new URL(u).pathname,
  );
  const templateHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');

  const routes = getPrerenderRoutes();
  const routeMap = new Map(routes.map((r) => [r.routePath, r]));
  const titles = new Set<string>();
  const descriptions = new Set<string>();

  assert.equal(routes.length, 26);

  for (const p of sitemapPaths) {
    const route = routeMap.get(p);
    assert.ok(route, `Expected prerender config for sitemap path ${p}`);
    assert.ok(route.h1.trim().length >= 8, `H1 too short for ${p}`);
    assert.ok(route.h1.trim().length <= 150, `H1 exceeds 150 chars for ${p}: ${route.h1}`);
    assert.ok(!titles.has(route.title), `Duplicate title on ${p}`);
    assert.ok(!descriptions.has(route.description), `Duplicate description on ${p}`);
    titles.add(route.title);
    descriptions.add(route.description);

    const html = renderStaticRouteHtml(templateHtml, route);
    const h1Matches = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
    assert.equal(h1Matches.length, 1, `Expected exactly one <h1> tag in raw HTML for ${p}`);
    const h1InnerText = h1Matches[0]?.[1]?.replace(/<[^>]+>/g, '').trim() ?? '';
    assert.ok(h1InnerText.length > 0 && h1InnerText.length <= 150, `Invalid H1 text on ${p}`);
    assert.ok(
      html.includes(`<link rel="canonical" href="https://www.filerize.online${p}" />`),
      `Missing canonical URL for ${p}`,
    );
    assert.ok(
      html.includes('<meta name="robots" content="index, follow" />'),
      `Missing index, follow robots directive on ${p}`,
    );
    const ldMatch = html.match(
      /<script id="filerize-jsonld" type="application\/ld\+json">([\s\S]*?)<\/script>/,
    );
    assert.ok(ldMatch?.[1], `Missing JSON-LD script on ${p}`);
    assert.doesNotThrow(() => JSON.parse(ldMatch[1]), `Invalid JSON-LD on ${p}`);
  }
});

test('utility prerender routes enforce noindex on /dashboard and 404.html', () => {
  const templateHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
  const utilityRoutes = getUtilityPrerenderRoutes();

  assert.equal(utilityRoutes.length, 2);
  for (const route of utilityRoutes) {
    const html = renderStaticRouteHtml(templateHtml, route);
    assert.ok(
      html.includes('<meta name="robots" content="noindex, nofollow" />'),
      `Expected noindex, nofollow on ${route.outFileRelative}`,
    );
  }
});

test('generated sitemap.xml and robots.txt match public files with canonical domain and no noindex paths', () => {
  const generatedSitemap = generateSitemapXml();
  const publicSitemap = fs.readFileSync(path.resolve(process.cwd(), 'public/sitemap.xml'), 'utf8');
  assert.equal(generatedSitemap.trim(), publicSitemap.trim());
  assert.ok(!generatedSitemap.includes('/dashboard'));
  assert.ok(!generatedSitemap.includes('404'));

  const generatedRobots = generateRobotsTxt();
  const publicRobots = fs.readFileSync(path.resolve(process.cwd(), 'public/robots.txt'), 'utf8');
  assert.equal(generatedRobots.trim(), publicRobots.trim());
  assert.ok(generatedRobots.includes('Sitemap: https://www.filerize.online/sitemap.xml'));
});

test('AdSense verification snippet, meta tag, and ads.txt match publisher ca-pub-7381503482257628', () => {
  const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
  const adsTxt = fs.readFileSync(path.resolve(process.cwd(), 'public/ads.txt'), 'utf8');

  assert.ok(
    indexHtml.includes('https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7381503482257628'),
  );
  assert.ok(
    indexHtml.includes('<meta name="google-adsense-account" content="ca-pub-7381503482257628" />'),
  );
  assert.equal(adsTxt.trim(), 'google.com, pub-7381503482257628, DIRECT, f08c47fec0942fa0');
});

test('Google Tag Manager container GTM-TLHMXZ3F is included in head and noscript body', () => {
  const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
  assert.ok(indexHtml.includes('https://www.googletagmanager.com/gtm.js?id=GTM-TLHMXZ3F'));
  assert.ok(indexHtml.includes('https://www.googletagmanager.com/ns.html?id=GTM-TLHMXZ3F'));
  assert.ok(indexHtml.includes('window.dataLayer'));
});
