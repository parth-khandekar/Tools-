import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { getPrerenderRoutes, renderStaticRouteHtml } from './prerenderHtml.ts';
import { extractSitemapUrls } from './indexnow.ts';

test('every public sitemap URL has a dedicated prerendered HTML output with one H1 <= 150 chars', () => {
  const sitemapXml = fs.readFileSync(path.resolve(process.cwd(), 'public/sitemap.xml'), 'utf8');
  const sitemapPaths = extractSitemapUrls(sitemapXml, 'www.filerize.online').map(
    (u) => new URL(u).pathname,
  );
  const templateHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');

  const routes = getPrerenderRoutes();
  const routeMap = new Map(routes.map((r) => [r.routePath, r]));

  for (const p of sitemapPaths) {
    const route = routeMap.get(p);
    assert.ok(route, `Expected prerender config for sitemap path ${p}`);
    assert.ok(route.h1.trim().length >= 8, `H1 too short for ${p}`);
    assert.ok(route.h1.trim().length <= 150, `H1 exceeds 150 chars for ${p}: ${route.h1}`);

    const html = renderStaticRouteHtml(templateHtml, route);
    const h1Matches = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
    assert.equal(h1Matches.length, 1, `Expected exactly one <h1> tag in raw HTML for ${p}`);
    const h1InnerText = h1Matches[0]?.[1]?.replace(/<[^>]+>/g, '').trim() ?? '';
    assert.ok(h1InnerText.length > 0 && h1InnerText.length <= 150, `Invalid H1 text on ${p}`);
    assert.ok(
      html.includes(`<link rel="canonical" href="https://www.filerize.online${p}" />`),
      `Missing canonical URL for ${p}`,
    );
  }
});
