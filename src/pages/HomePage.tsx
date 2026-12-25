import React, { useMemo, useState } from 'react';
import { ArrowRight, ChevronDown, Search, ShieldCheck, Sparkles, X, Zap } from 'lucide-react';
import {
  CATEGORIES,
  TOOLS,
  getFeaturedTools,
  getToolsByCategory,
  searchTools,
} from '../config/tools.ts';
import { Link, useRouter } from '../context/RouterContext.tsx';
import { usePageMetadata } from '../lib/seo.ts';
import { ToolCard } from '../components/tools/ToolCard.tsx';
import { ToolIcon } from '../components/ui/ToolIcon.tsx';

const HOME_FAQS = [
  {
    question: 'Do I need an account to use Tool space?',
    answer:
      'No. Every public PDF, image, text, developer, and calculator tool works immediately for guests without registration. Signing in is completely optional if you want to save preferences and view tool activity history.',
  },
  {
    question: 'Are my files uploaded to a server?',
    answer:
      'No. All current tools process your files and text locally inside your web browser using Web APIs, pdf-lib, PDF.js, and Canvas. Your documents never leave your device during browser processing.',
  },
  {
    question: 'What data does an optional account store?',
    answer:
      'If you sign in, Tool space stores only your account profile, theme and language preferences, and basic activity metadata (tool name, status, and timestamp)—never your uploaded or generated files.',
  },
  {
    question: 'Can I use Tool space on a phone or tablet?',
    answer:
      'Yes. Every page and tool interface is designed mobile-first with touch-friendly controls, clear file lists, and responsive layouts.',
  },
];

export function HomePage() {
  const { navigate } = useRouter();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(-1);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const featuredTools = useMemo(() => getFeaturedTools().slice(0, 6), []);
  const searchResults = useMemo(
    () => (query.trim().length > 0 ? searchTools(query).slice(0, 6) : []),
    [query],
  );

  const structuredData = useMemo(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: 'Tool space by bitify',
        url: origin,
      },
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'Tool space by bitify',
        url: origin,
      },
    ];
  }, []);

  usePageMetadata({
    title: 'Free Online Tools for PDF, Images & AI | ToolSpace',
    description:
      'Free online tools to convert, compress, organize, and simplify your files and everyday work right in your browser.',
    canonicalPath: '/',
    structuredData,
  });

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (searchResults.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % searchResults.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? searchResults.length - 1 : prev - 1));
    } else if (e.key === 'Enter' && activeIndex >= 0 && searchResults[activeIndex]) {
      e.preventDefault();
      navigate(`/tools/${searchResults[activeIndex].slug}`);
    } else if (e.key === 'Escape') {
      setQuery('');
      setActiveIndex(-1);
    }
  };

  return (
    <div className="space-y-16 sm:space-y-20">
      <section className="border-b border-slate-200 dark:border-slate-800 bg-gradient-to-b from-white via-[#f7f9ff] to-[#eef2ff]/65 dark:from-slate-950 dark:via-slate-900/70 dark:to-slate-950">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="max-w-2xl">
            <h1
              className="font-display font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.1]"
              style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)' }}
            >
              Everyday tasks. Made easier.
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
              Free online tools to convert, compress, organize, and simplify your files and everyday work—processed locally in your browser.
            </p>
          </div>

          <div className="mt-8 max-w-2xl relative">
            <label htmlFor="home-tool-search" className="sr-only">
              Search for a tool
            </label>
            <div className="relative">
              <Search
                className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="home-tool-search"
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(-1);
                }}
                onKeyDown={handleSearchKeyDown}
                placeholder="Search for a tool (e.g. reduce photo size, merge pdf, json)..."
                aria-autocomplete="list"
                aria-controls="home-search-results"
                className="w-full pl-12 pr-11 py-3.5 text-sm sm:text-base rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-xs focus:border-blue-600"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setActiveIndex(-1);
                  }}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {query.trim().length > 0 && (
              <div
                id="home-search-results"
                role="listbox"
                aria-label="Matching tools"
                className="mt-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800 shadow-lg"
              >
                {searchResults.length > 0 ? (
                  <>
                    {searchResults.map((tool, idx) => (
                      <Link
                        key={tool.slug}
                        to={`/tools/${tool.slug}`}
                        role="option"
                        aria-selected={idx === activeIndex}
                        className={`flex items-center justify-between gap-3 px-4 py-3 transition-colors ${
                          idx === activeIndex
                            ? 'bg-blue-50 dark:bg-blue-950/50'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                            <ToolIcon name={tool.icon} className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                              {tool.name}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                              {tool.description}
                            </p>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                      </Link>
                    ))}
                    <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-900/80 rounded-b-xl flex items-center justify-between text-xs">
                      <span className="text-slate-500 dark:text-slate-400">
                        Showing {searchResults.length} match{searchResults.length === 1 ? '' : 'es'}
                      </span>
                      <Link
                        to="/tools"
                        className="font-medium text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        View all {TOOLS.length} tools
                      </Link>
                    </div>
                  </>
                ) : (
                  <div className="px-4 py-5 text-center space-y-2">
                    <p className="text-sm text-slate-700 dark:text-slate-200">
                      No tools matched &ldquo;{query}&rdquo;.
                    </p>
                    <Link
                      to="/tools"
                      className="inline-block text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      Browse all {TOOLS.length} available tools
                    </Link>
                  </div>
                )}
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              <span>Quick start:</span>
              {[
                { label: 'Image to PDF', to: '/tools/image-to-pdf' },
                { label: 'Image Compressor', to: '/tools/image-compressor' },
                { label: 'Word Counter', to: '/tools/word-counter' },
                { label: 'JSON Formatter', to: '/tools/json-formatter' },
                { label: 'QR Code Generator', to: '/tools/qr-code-generator' },
              ].map((shortcut) => (
                <Link
                  key={shortcut.to}
                  to={shortcut.to}
                  className="font-medium text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 underline underline-offset-4 decoration-slate-300 dark:decoration-slate-700"
                >
                  {shortcut.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              Popular Tools
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Ready to run directly in your browser—no sign-up needed.
            </p>
          </div>
          <Link
            to="/tools"
            className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
          >
            View all tools
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {featuredTools.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} />
          ))}
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="mb-6">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            Browse by Category
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Explore focused toolsets built for documents, photos, writing, code, and everyday math.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {CATEGORIES.map((category) => {
            const count = getToolsByCategory(category.id).length;
            return (
              <Link
                key={category.id}
                to={`/${category.slug}`}
                className="group p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-500/60 transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-3">
                    <ToolIcon name={category.icon} className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {category.name}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {category.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  <span>
                    {count} tool{count === 1 ? '' : 's'} available
                  </span>
                  <span className="font-medium text-blue-600 dark:text-blue-400">
                    Open category
                  </span>
                </div>
              </Link>
            );
          })}

          <Link
            to="/tools"
            className="group p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 hover:border-blue-500/60 transition-colors flex flex-col justify-between"
          >
            <div>
              <div className="w-10 h-10 rounded-lg bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 flex items-center justify-center mb-3">
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                Full Tool Directory
              </h3>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Search and filter every working PDF, image, text, developer, and calculator tool in one view.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              <span>{TOOLS.length} tools total</span>
              <span className="font-medium text-blue-600 dark:text-blue-400">Browse all</span>
            </div>
          </Link>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-10">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-6">
            How Tool space Works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <p className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400 mb-2">
                01. Choose a utility
              </p>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Open any tool directly
              </h3>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Search by task or browse by category. No account wall or email confirmation blocks your workflow.
              </p>
            </div>
            <div>
              <p className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400 mb-2">
                02. Process locally
              </p>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Files stay in your browser
              </h3>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Images, PDFs, text, and JSON are processed in client memory using standard Web APIs—nothing is uploaded.
              </p>
            </div>
            <div>
              <p className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400 mb-2">
                03. Save and move on
              </p>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Download and clear state
              </h3>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Download your finished file immediately, or reset the workspace to release temporary browser memory.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <ShieldCheck className="w-5 h-5 text-blue-600 dark:text-blue-400 mb-3" aria-hidden="true" />
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Privacy by default
          </h3>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Browser-based processing ensures sensitive contracts, receipts, and photos are not transmitted to external storage.
          </p>
        </div>

        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <Zap className="w-5 h-5 text-blue-600 dark:text-blue-400 mb-3" aria-hidden="true" />
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Fast, lightweight pages
          </h3>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Heavy PDF and image libraries load on demand only when you open the specific tool that needs them.
          </p>
        </div>

        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <Sparkles className="w-5 h-5 text-blue-600 dark:text-blue-400 mb-3" aria-hidden="true" />
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Optional account sync
          </h3>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Sign in whenever you want to keep theme preferences and a private log of which tools you used—never file contents.
          </p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6">
        <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-4">
          Frequently Asked Questions
        </h2>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-200 dark:divide-slate-800">
          {HOME_FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.question}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left text-sm sm:text-base font-medium text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                >
                  <span>{item.question}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
