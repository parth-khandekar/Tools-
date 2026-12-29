import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, Lock, ShieldCheck } from 'lucide-react';
import { CATEGORIES, getRelatedTools, type ToolDefinition } from '../../config/tools.ts';
import { Link } from '../../context/RouterContext.tsx';
import { useAuth } from '../../context/AuthContext.tsx';
import { authFetch } from '../../lib/firebase.ts';
import { usePageMetadata } from '../../lib/seo.ts';
import { ToolCard } from './ToolCard.tsx';
import { ToolIcon } from '../ui/ToolIcon.tsx';

export function ToolPageShell({
  tool,
  children,
}: {
  tool: ToolDefinition;
  children: React.ReactNode;
}) {
  const category = CATEGORIES.find((c) => c.id === tool.category);
  const related = getRelatedTools(tool.relatedTools);
  const { user } = useAuth();

  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [rating, setRating] = useState<number>(5);
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [feedbackStatus, setFeedbackStatus] = useState<'idle' | 'submitting' | 'sent' | 'error'>('idle');
  const [feedbackError, setFeedbackError] = useState<string | null>(null);

  const structuredData = useMemo(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const pageTitle = tool.h1 ?? tool.name;
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: pageTitle,
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'Any (Web Browser)',
        description: tool.seo.description,
        url: `${origin}/tools/${tool.slug}`,
        publisher: {
          '@type': 'Organization',
          name: 'FileRize',
          url: `${origin}/`,
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
          {
            '@type': 'ListItem',
            position: 2,
            name: category?.name ?? 'Tools',
            item: `${origin}/${category?.slug ?? 'tools'}`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: tool.name,
            item: `${origin}/tools/${tool.slug}`,
          },
        ],
      },
      ...(tool.faqs.length > 0
        ? [
            {
              '@context': 'https://schema.org',
              '@type': 'FAQPage',
              mainEntity: tool.faqs.map((faq) => ({
                '@type': 'Question',
                name: faq.question,
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: faq.answer,
                },
              })),
            },
          ]
        : []),
    ];
  }, [tool, category]);

  usePageMetadata({
    title: tool.seo.title,
    description: tool.seo.description,
    canonicalPath: `/tools/${tool.slug}`,
    structuredData,
  });

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (feedbackMessage.trim().length < 3) {
      setFeedbackError('Please enter at least a brief comment.');
      setFeedbackStatus('error');
      return;
    }
    setFeedbackStatus('submitting');
    setFeedbackError(null);
    try {
      const payload = JSON.stringify({
        toolSlug: tool.slug,
        rating,
        message: feedbackMessage.trim(),
      });
      const res = user
        ? await authFetch('/api/feedback', { method: 'POST', body: payload })
        : await fetch('/api/feedback', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: payload,
          });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? 'Could not submit feedback.');
      }
      setFeedbackStatus('sent');
      setFeedbackMessage('');
    } catch (err) {
      setFeedbackStatus('error');
      setFeedbackError(err instanceof Error ? err.message : 'Unable to send feedback.');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-12">
      <div>
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-5">
          <Link to="/" className="hover:text-slate-900 dark:hover:text-white">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <Link
            to={`/${category?.slug ?? 'tools'}`}
            className="hover:text-slate-900 dark:hover:text-white"
          >
            {category?.name ?? 'Tools'}
          </Link>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="text-slate-900 dark:text-white font-medium truncate">
            {tool.name}
          </span>
        </nav>

        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 border border-blue-200/70 dark:border-blue-900">
            <ToolIcon name={tool.icon} className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              {tool.h1 ?? tool.name}
            </h1>
            <p className="mt-1.5 text-base text-slate-600 dark:text-slate-300 max-w-2xl">
              {tool.description}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>{category?.name}</span>
              <span aria-hidden="true">·</span>
              <span>Input: {tool.inputFormats.join(', ')}</span>
              <span aria-hidden="true">·</span>
              <span>Output: {tool.outputFormats.join(', ')}</span>
            </div>
          </div>
        </div>
      </div>

      <section
        aria-label={`${tool.name} workspace`}
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-8"
      >
        {children}
      </section>

      <div className="flex items-start gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 px-4 py-3.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
        <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
        <p>
          <strong>Browser-first privacy:</strong> Your files and text are processed locally in your browser for this tool and are not uploaded to our servers. If you choose to sign in, only tool usage metadata (tool name and status) is saved to your account history—never your file contents.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
        <section>
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-3">
            How to use {tool.name}
          </h2>
          <ol className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
            {tool.howToSteps.map((step, i) => (
              <li key={i} className="flex gap-3">
                <span className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400 pt-0.5 tabular-nums">
                  {String(i + 1).padStart(2, '0')}.
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="space-y-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-2">
              Formats &amp; Limitations
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mb-3">
              Ideal for: {tool.audience}
            </p>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400 list-disc pl-5">
              {tool.limitations.map((limit, i) => (
                <li key={i}>{limit}</li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      {tool.editorialSections && tool.editorialSections.length > 0 && (
        <div className="space-y-8 pt-2">
          {tool.editorialSections.map((section) => (
            <section key={section.heading} className="space-y-3">
              <h2 className="font-display text-lg sm:text-xl font-semibold text-slate-900 dark:text-white">
                {section.heading}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {section.body}
              </p>
              {section.subsections && section.subsections.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                  {section.subsections.map((sub) => (
                    <div
                      key={sub.heading}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4"
                    >
                      <h3 className="font-display text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
                        {sub.heading}
                      </h3>
                      <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                        {sub.body}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          ))}
        </div>
      )}

      {tool.faqs.length > 0 && (
        <section className="pt-2">
          <div className="flex flex-wrap items-baseline justify-between gap-3 mb-4">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Frequently Asked Questions
            </h2>
            <Link
              to="/faq"
              className="text-xs sm:text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline"
            >
              Read frequently asked questions
            </Link>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-200 dark:divide-slate-800">
            {tool.faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left text-sm sm:text-base font-medium text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {tool.cta && (
        <section className="rounded-xl border border-blue-200/80 dark:border-blue-900/60 bg-blue-50/50 dark:bg-blue-950/20 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-base sm:text-lg font-semibold text-slate-900 dark:text-white">
              {tool.cta.heading}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              {tool.cta.body}
            </p>
          </div>
          {tool.crossLinks && tool.crossLinks.length > 0 && (
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {tool.crossLinks.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="text-xs sm:text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      {related.length > 0 && (
        <section>
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-4">
            Related Tools
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {related.map((item) => (
              <ToolCard key={item.slug} tool={item} />
            ))}
          </div>
        </section>
      )}

      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4 mb-3">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Share feedback on {tool.name}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Help improve this tool. Never paste private file contents here.
            </p>
          </div>
          <Lock className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
        </div>

        {feedbackStatus === 'sent' ? (
          <p className="text-sm text-emerald-700 dark:text-emerald-400 font-medium">
            Thank you for your feedback.
          </p>
        ) : (
          <form onSubmit={(e) => void handleFeedbackSubmit(e)} className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <label htmlFor="tool-rating" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Rating
              </label>
              <select
                id="tool-rating"
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="px-3 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              >
                <option value={5}>5 — Works great</option>
                <option value={4}>4 — Good</option>
                <option value={3}>3 — Okay</option>
                <option value={2}>2 — Needs work</option>
                <option value={1}>1 — Broken</option>
              </select>
            </div>
            <div>
              <label htmlFor="tool-feedback-msg" className="sr-only">
                Feedback comment
              </label>
              <textarea
                id="tool-feedback-msg"
                rows={2}
                value={feedbackMessage}
                onChange={(e) => setFeedbackMessage(e.target.value)}
                placeholder="Tell us what worked well or what could be improved..."
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
            {feedbackStatus === 'error' && feedbackError && (
              <p className="text-xs text-red-600 dark:text-red-400">{feedbackError}</p>
            )}
            <button
              type="submit"
              disabled={feedbackStatus === 'submitting'}
              className="px-4 py-2 text-sm font-medium rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white transition-colors disabled:opacity-50"
            >
              {feedbackStatus === 'submitting' ? 'Sending...' : 'Send Feedback'}
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
