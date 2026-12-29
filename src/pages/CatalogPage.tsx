import { useMemo, useState } from 'react';
import { ChevronRight, Search, X } from 'lucide-react';
import {
  CATEGORIES,
  TOOLS,
  getCategoryBySlug,
  searchTools,
  type ToolCategory,
} from '../config/tools.ts';
import { Link } from '../context/RouterContext.tsx';
import { usePageMetadata } from '../lib/seo.ts';
import { ToolCard } from '../components/tools/ToolCard.tsx';

export function CatalogPage({ categorySlug }: { categorySlug?: string }) {
  const category = categorySlug ? getCategoryBySlug(categorySlug) : undefined;
  const [selectedCategory, setSelectedCategory] = useState<ToolCategory | 'all'>(
    category?.id ?? 'all',
  );
  const [query, setQuery] = useState('');

  const effectiveCategory = category ? category.id : selectedCategory;

  const filteredTools = useMemo(
    () => searchTools(query, effectiveCategory),
    [query, effectiveCategory],
  );

  const pageTitle = category
    ? category.seo.title
    : 'All Online Tools – PDF, Image, Text & Calculators | FileRize';
  const pageDescription = category
    ? category.seo.description
    : 'Browse every working browser-based utility on FileRize for PDF documents, images, text analysis, JSON formatting, QR codes, and calculations.';

  const structuredData = useMemo(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const itemListElement = [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
      ...(category
        ? [
            { '@type': 'ListItem', position: 2, name: 'All Tools', item: `${origin}/tools` },
            {
              '@type': 'ListItem',
              position: 3,
              name: category.name,
              item: `${origin}/${category.slug}`,
            },
          ]
        : [{ '@type': 'ListItem', position: 2, name: 'All Tools', item: `${origin}/tools` }]),
    ];

    const breadcrumb = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement,
    };

    if (category?.faqs?.length) {
      return [
        breadcrumb,
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: category.faqs.map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: faq.answer,
            },
          })),
        },
      ];
    }

    return breadcrumb;
  }, [category]);

  usePageMetadata({
    title: pageTitle,
    description: pageDescription,
    canonicalPath: category ? `/${category.slug}` : '/tools',
    structuredData,
  });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <div>
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-4"
        >
          <Link to="/" className="hover:text-slate-900 dark:hover:text-white">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          {category ? (
            <>
              <Link to="/tools" className="hover:text-slate-900 dark:hover:text-white">
                All Tools
              </Link>
              <ChevronRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="text-slate-900 dark:text-white font-medium">{category.name}</span>
            </>
          ) : (
            <span className="text-slate-900 dark:text-white font-medium">All Tools</span>
          )}
        </nav>

        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          {category ? `Online ${category.name}` : 'All Online File Tools'}
        </h1>
        <p className="mt-2 text-base text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
          {category
            ? category.longDescription
            : `All ${TOOLS.length} browser-based utilities on FileRize, ready to run directly in your browser.`}
        </p>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <label htmlFor="catalog-search" className="sr-only">
            Filter tools
          </label>
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="catalog-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              category ? `Search ${category.name.toLowerCase()}...` : 'Filter all tools...'
            }
            className="w-full pl-10 pr-9 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear filter"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <span className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 tabular-nums">
          {filteredTools.length} tool{filteredTools.length === 1 ? '' : 's'} shown
        </span>
      </div>

      {!category && (
        <div
          role="group"
          aria-label="Filter by category"
          className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-fit"
        >
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              selectedCategory === 'all'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            All Categories
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === cat.id
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {cat.shortName}
            </button>
          ))}
        </div>
      )}

      {filteredTools.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTools.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center space-y-3">
          <p className="text-sm text-slate-700 dark:text-slate-200">
            No tools match &ldquo;{query}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSelectedCategory('all');
            }}
            className="px-4 py-2 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700"
          >
            Reset Filters
          </button>
        </div>
      )}

      {category && (category.choosingGuide || category.compatibilityNotes) && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
          {category.choosingGuide && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-2">
              <h2 className="font-display text-base sm:text-lg font-semibold text-slate-900 dark:text-white">
                How to Choose a {category.shortName} Tool
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {category.choosingGuide}
              </p>
            </div>
          )}
          {category.compatibilityNotes && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-2">
              <h2 className="font-display text-base sm:text-lg font-semibold text-slate-900 dark:text-white">
                Supported Formats &amp; Limits
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {category.compatibilityNotes}
              </p>
            </div>
          )}
        </section>
      )}

      {category?.faqs && category.faqs.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            {category.name} Questions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {category.faqs.map((faq) => (
              <div
                key={faq.question}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5"
              >
                <h3 className="font-display text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
                  {faq.question}
                </h3>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {category && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="text-sm text-slate-600 dark:text-slate-300">
            Explore more utilities across FileRize:
          </div>
          <div className="flex flex-wrap items-center gap-4 text-sm font-medium">
            <Link to="/tools" className="text-blue-600 dark:text-blue-400 hover:underline">
              All {TOOLS.length} Tools
            </Link>
            {CATEGORIES.filter((c) => c.id !== category.id).map((other) => (
              <Link
                key={other.id}
                to={`/${other.slug}`}
                className="text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 hover:underline"
              >
                {other.name}
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
