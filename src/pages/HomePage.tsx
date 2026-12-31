import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  FileText,
  Image as ImageIcon,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import {
  CATEGORIES,
  TOOLS,
  getFeaturedTools,
  getToolBySlug,
  getToolsByCategory,
  searchTools,
} from '../config/tools.ts';
import { Link, useRouter } from '../context/RouterContext.tsx';
import { usePageMetadata } from '../lib/seo.ts';
import { ToolCard } from '../components/tools/ToolCard.tsx';
import { ToolIcon } from '../components/ui/ToolIcon.tsx';

const HOME_FAQS = [
  {
    question: 'What is FileRize?',
    answer:
      'FileRize is an online tools platform that brings practical utilities for PDF files, images, text analysis, developer formatting, and calculations together in one place.',
  },
  {
    question: 'What can I do with FileRize?',
    answer:
      'You can use the tools currently available on FileRize to compress PDF files, compress and convert images, merge, split, rotate, or export PDFs, resize and crop photos, format JSON, generate QR codes, count words, and calculate percentages. Supported formats, options, and file-size limits depend on the individual tool.',
  },
  {
    question: 'Do I need to install an application?',
    answer:
      'No separate desktop application is required. FileRize tools run inside modern web browsers, though performance and memory limits can depend on your browser, device, and file size. Check each tool page for its format and size guidelines.',
  },
  {
    question: 'Are FileRize tools free?',
    answer:
      'All public tools currently available on FileRize can be used directly in your browser without payment or mandatory registration. Check each individual tool page for supported formats, batch caps, and file-size limits.',
  },
  {
    question: 'Are my files uploaded to a server?',
    answer:
      'No. All 14 current tools process files and text locally inside your browser tab using standard Web APIs, pdf-lib, PDF.js, browser-image-compression, and HTML5 Canvas. If you choose to sign in to an optional account, FileRize stores only your profile, preferences, and tool activity metadata—never your file contents. Review our Privacy Policy for full details.',
  },
  {
    question: 'How do I get help?',
    answer:
      'Visit our Contact page and include the tool you were using, the issue you encountered, and the browser or device involved. Please do not include passwords, payment details, or confidential documents.',
  },
];

export function HomePage() {
  const { navigate } = useRouter();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(-1);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const popularTools = useMemo(() => {
    const highlightedSlugs = [
      'pdf-compressor',
      'image-compressor',
      'image-converter',
      'image-to-pdf',
      'pdf-to-image',
      'merge-pdf',
    ] as const;
    const picked = highlightedSlugs
      .map((slug) => getToolBySlug(slug))
      .filter((t): t is NonNullable<typeof t> => Boolean(t));
    return picked.length > 0 ? picked : getFeaturedTools().slice(0, 6);
  }, []);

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
        name: 'FileRize',
        url: `${origin}/`,
        logo: `${origin}/filerize-icon-512.png`,
      },
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'FileRize',
        url: `${origin}/`,
      },
    ];
  }, []);

  usePageMetadata({
    title: 'FileRize – Free Online PDF, Image & File Tools',
    description:
      'Free and easy online PDF tools and image utilities in your browser. Compress PDF files, merge or split PDFs, rotate pages, convert JPG to PDF and PDF to JPG.',
    canonicalPath: '/',
    ogTitle: 'FileRize – Smart Tools. Simple Files.',
    ogDescription:
      'Work with PDF files and images online—compress PDFs, merge, split, rotate, convert JPG to PDF or PDF to JPG, and resize images free in your browser.',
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
          <div className="max-w-3xl">
            <p className="text-xs font-semibold tracking-wider uppercase text-blue-600 dark:text-blue-400 mb-3">
              SMART TOOLS. SIMPLE FILES.
            </p>
            <h1
              className="font-display font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.12]"
              style={{ fontSize: 'clamp(2rem, 4vw, 3.25rem)' }}
            >
              Online PDF, Image &amp; File Tools
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              FileRize brings free and easy-to-use tools for PDF files, images, and text together in one place. Compress PDF documents, merge or split PDFs, rotate pages, convert JPG to PDF or PDF to JPG, and resize or optimize images right in your browser—then review the output before downloading.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to="/tools"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white transition-colors shadow-xs"
              >
                Explore All Tools
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                to="/pdf-tools"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:border-blue-500/60 transition-colors"
              >
                Browse PDF Tools
              </Link>
            </div>
            <p className="mt-3 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Free and easy to use in just a few clicks—no desktop install or mandatory sign-up required.
            </p>
          </div>

          <div className="mt-8 max-w-2xl relative">
            <label htmlFor="home-tool-search" className="sr-only">
              Search for a FileRize tool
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
              placeholder="Search for a tool (e.g. merge pdf, split pdf, compress pdf, jpg to pdf)..."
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
              { label: 'Compress PDF', to: '/tools/pdf-compressor' },
              { label: 'Merge PDF', to: '/tools/merge-pdf' },
              { label: 'Split PDF', to: '/tools/split-pdf' },
              { label: 'JPG to PDF', to: '/tools/image-to-pdf' },
              { label: 'Image Compressor', to: '/tools/image-compressor' },
              { label: 'Image Converter', to: '/tools/image-converter' },
              { label: 'JSON Formatter', to: '/tools/json-formatter' },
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
              Popular Online Tools
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Start with a tool for the task you need to complete. Choose a PDF or image utility below to open its dedicated workspace.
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
          {popularTools.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} />
          ))}
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-4">
              <FileText className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Online PDF Tools for Everyday Documents
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Work with PDF files in your browser—free and easy to use in just a few clicks. Compress large PDF documents, merge PDF files in order, split specific pages into separate files, rotate sideways scans, or convert JPG to PDF and PDF to JPG in seconds.
            </p>
          </div>
          <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium">
            <Link
              to="/tools/pdf-compressor"
              className="text-blue-600 dark:text-blue-400 hover:underline"
            >
              Compress PDF
            </Link>
            <Link
              to="/tools/merge-pdf"
              className="text-blue-600 dark:text-blue-400 hover:underline"
            >
              Merge PDF
            </Link>
            <Link
              to="/tools/split-pdf"
              className="text-blue-600 dark:text-blue-400 hover:underline"
            >
              Split PDF
            </Link>
            <Link
              to="/tools/rotate-pdf"
              className="text-blue-600 dark:text-blue-400 hover:underline"
            >
              Rotate PDF
            </Link>
            <Link
              to="/tools/image-to-pdf"
              className="text-blue-600 dark:text-blue-400 hover:underline"
            >
              JPG &amp; PNG to PDF
            </Link>
            <Link
              to="/tools/pdf-to-image"
              className="text-blue-600 dark:text-blue-400 hover:underline"
            >
              PDF to JPG &amp; PNG
            </Link>
            <Link
              to="/pdf-tools"
              className="text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 hover:underline"
            >
              All PDF tools
            </Link>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-4">
              <ImageIcon className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Practical Online Tools for Your Images
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Simplify image editing right in your browser. Compress JPG, PNG, and WebP photos, resize exact pixel dimensions, crop to square or widescreen aspect ratios, and convert image formats for websites, online forms, and sharing.
            </p>
          </div>
          <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium">
            <Link
              to="/tools/image-compressor"
              className="text-blue-600 dark:text-blue-400 hover:underline"
            >
              Compress images
            </Link>
            <Link
              to="/tools/image-resizer"
              className="text-blue-600 dark:text-blue-400 hover:underline"
            >
              Resize images
            </Link>
            <Link
              to="/tools/image-converter"
              className="text-blue-600 dark:text-blue-400 hover:underline"
            >
              Convert image formats
            </Link>
            <Link
              to="/tools/image-cropper"
              className="text-blue-600 dark:text-blue-400 hover:underline"
            >
              Crop images
            </Link>
            <Link
              to="/image-tools"
              className="text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 hover:underline"
            >
              All image tools
            </Link>
          </div>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="mb-6">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            Browse by Category
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Explore focused toolsets built for documents, images, writing, code, and everyday math.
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
            How FileRize Works
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <p className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400 mb-2">
                01. Choose a tool
              </p>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Open your workspace
              </h3>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Open the tool that matches the task you want to complete.
              </p>
            </div>
            <div>
              <p className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400 mb-2">
                02. Add your file
              </p>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Select supported input
              </h3>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Select a supported file from your device. Check the tool page for file type and size limits.
              </p>
            </div>
            <div>
              <p className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400 mb-2">
                03. Choose your settings
              </p>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Adjust available options
              </h3>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Where settings are available, choose the output format, compression level, dimensions, or quality that suits your needs.
              </p>
            </div>
            <div>
              <p className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400 mb-2">
                04. Review and download
              </p>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Verify before saving
              </h3>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Check the processed result. When it meets your needs, download the output file to your device.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 space-y-6">
        <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
          Why Use FileRize?
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <Sparkles className="w-5 h-5 text-blue-600 dark:text-blue-400 mb-3" aria-hidden="true" />
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Tools for common tasks
            </h3>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Find practical utilities for working with documents, images, text, JSON, and everyday math in one place.
            </p>
          </div>

          <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <SlidersHorizontal
              className="w-5 h-5 text-blue-600 dark:text-blue-400 mb-3"
              aria-hidden="true"
            />
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Clear controls
            </h3>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Use straightforward options and instructions to understand what each tool will do.
            </p>
          </div>

          <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <ShieldCheck className="w-5 h-5 text-blue-600 dark:text-blue-400 mb-3" aria-hidden="true" />
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Review your result
            </h3>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Check the output size and preview before downloading so you can decide whether it is suitable for your needs.
            </p>
          </div>

          <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <Zap className="w-5 h-5 text-blue-600 dark:text-blue-400 mb-3" aria-hidden="true" />
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Access from your browser
            </h3>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Open FileRize on a supported desktop or mobile browser without needing a separate desktop application, provided your device and browser support the tool.
            </p>
          </div>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="flex flex-wrap items-baseline justify-between gap-3 mb-4">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            Frequently Asked Questions
          </h2>
          <Link
            to="/faq"
            className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline"
          >
            Read frequently asked questions
          </Link>
        </div>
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
                  <div className="px-5 pb-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed space-y-2">
                    <p>{item.answer}</p>
                    {item.question === 'Are my files uploaded to a server?' && (
                      <p>
                        <Link
                          to="/privacy"
                          className="font-medium text-blue-600 dark:text-blue-400 hover:underline"
                        >
                          Read our Privacy Policy
                        </Link>
                      </p>
                    )}
                    {item.question === 'How do I get help?' && (
                      <p>
                        <Link
                          to="/contact"
                          className="font-medium text-blue-600 dark:text-blue-400 hover:underline"
                        >
                          Contact FileRize
                        </Link>
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="rounded-2xl border border-blue-200/80 dark:border-blue-900/60 bg-gradient-to-br from-blue-50/80 to-indigo-50/60 dark:from-blue-950/30 dark:to-slate-900 p-6 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              Find the Right Tool for Your File Task
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Start by choosing the tool that matches what you want to do. Each FileRize tool page lists supported formats, limits, and options so you can review your result with confidence.
            </p>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium">
              <Link to="/about" className="text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 hover:underline">
                About FileRize
              </Link>
              <Link to="/contact" className="text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 hover:underline">
                Contact FileRize
              </Link>
            </div>
          </div>
          <Link
            to="/tools"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white transition-colors shrink-0"
          >
            Browse All Tools
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
