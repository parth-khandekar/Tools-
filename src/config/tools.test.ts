import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CATEGORIES,
  TOOLS,
  getCategoryBySlug,
  getToolBySlug,
  getToolsByCategory,
  searchTools,
} from './tools.ts';
import { TOOL_SLUGS } from './toolSlugs.ts';

test('tool registry matches TOOL_SLUGS with unique slugs and valid related tools', () => {
  const slugs = TOOLS.map((t) => t.slug);
  assert.equal(new Set(slugs).size, TOOLS.length);
  for (const slug of TOOL_SLUGS) {
    assert.ok(getToolBySlug(slug), `Expected tool ${slug} to exist and be available`);
  }
  const seoTitles = new Set<string>();
  const seoDescriptions = new Set<string>();
  for (const tool of TOOLS) {
    assert.ok(tool.seo.title.length > 10, `${tool.slug} needs descriptive SEO title`);
    assert.ok(tool.seo.description.length > 20, `${tool.slug} needs descriptive meta description`);
    assert.ok(!seoTitles.has(tool.seo.title), `Duplicate SEO title on ${tool.slug}`);
    assert.ok(
      !seoDescriptions.has(tool.seo.description),
      `Duplicate SEO description on ${tool.slug}`,
    );
    seoTitles.add(tool.seo.title);
    seoDescriptions.add(tool.seo.description);
    assert.ok(tool.howToSteps.length >= 2, `${tool.slug} needs >= 2 howToSteps`);
    assert.ok(tool.faqs.length >= 2, `${tool.slug} needs >= 2 FAQs`);
    assert.ok(
      (tool.editorialSections?.length ?? 0) >= 2,
      `${tool.slug} needs >= 2 editorial sections`,
    );
    for (const rel of tool.relatedTools) {
      assert.ok(getToolBySlug(rel), `Related tool ${rel} on ${tool.slug} must exist`);
    }
  }
});

test('every category has at least one available tool and resolves by slug', () => {
  for (const cat of CATEGORIES) {
    assert.equal(getCategoryBySlug(cat.slug)?.id, cat.id);
    assert.ok(getToolsByCategory(cat.id).length >= 1, `Category ${cat.id} should have tools`);
  }
});

test('searchTools matches tool synonyms like "reduce photo size"', () => {
  const results = searchTools('reduce photo size');
  assert.ok(results.some((t) => t.slug === 'image-compressor'));
});

test('searchTools filters by category and returns empty array for nonsense query', () => {
  const pdfMatches = searchTools('pdf', 'pdf');
  assert.ok(pdfMatches.every((t) => t.category === 'pdf'));
  assert.equal(searchTools('zzzznonexistenttool123').length, 0);
});
