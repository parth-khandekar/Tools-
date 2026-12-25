import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { authFetch } from '../lib/firebase.ts';
import { usePageMetadata } from '../lib/seo.ts';

export function AboutPage() {
  usePageMetadata({
    title: 'About ToolSpace — Fast Browser-Based Utilities',
    description:
      'Learn how ToolSpace builds reliable, privacy-conscious utilities for PDFs, images, text, code, and calculations.',
    canonicalPath: '/about',
  });

  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
        About ToolSpace
      </h1>
      <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
        Tool space is a collection of practical, everyday utilities designed to run directly in your web browser without installing software or creating mandatory accounts.
      </p>
      <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
        Every tool is tested and published only when its core processing works reliably on both mobile and desktop browsers. File operations run locally in browser memory, so your documents and images stay on your device.
      </p>
    </article>
  );
}

export function FaqPage() {
  usePageMetadata({
    title: 'Frequently Asked Questions — ToolSpace',
    description: 'Answers about browser-based file processing, privacy, formats, and optional accounts on ToolSpace.',
    canonicalPath: '/faq',
  });

  const faqs = [
    {
      q: 'Are ToolSpace tools free to use?',
      a: 'Yes. All public PDF, image, text, developer, and calculator tools are free to use without registration.',
    },
    {
      q: 'Where are my files processed?',
      a: 'All browser-based tools process files locally inside your browser tab using standard Web APIs, pdf-lib, PDF.js, and Canvas.',
    },
    {
      q: 'Why does ToolSpace offer an optional login?',
      a: 'Signing in lets you persist theme and language preferences and view a simple log of which tools you ran. File contents are never stored.',
    },
  ];

  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
        Frequently Asked Questions
      </h1>
      <div className="space-y-6">
        {faqs.map((item) => (
          <section
            key={item.q}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5"
          >
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              {item.q}
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {item.a}
            </p>
          </section>
        ))}
      </div>
    </article>
  );
}

export function ContactPage() {
  const { user } = useAuth();
  const [message, setMessage] = useState('');
  const [rating, setRating] = useState(5);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  usePageMetadata({
    title: 'Contact & Feedback — ToolSpace',
    description: 'Send feedback, bug reports, or new tool suggestions to the ToolSpace team.',
    canonicalPath: '/contact',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim().length < 3) {
      setError('Please write a brief message before sending.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const payload = JSON.stringify({
        toolSlug: 'general-contact',
        rating,
        message: message.trim(),
      });
      const res = user
        ? await authFetch('/api/feedback', { method: 'POST', body: payload })
        : await fetch('/api/feedback', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: payload,
          });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error ?? 'Could not submit message.');
      }
      setSent(true);
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
          Contact &amp; Feedback
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          Report an issue or request a new utility. Please avoid including sensitive personal details.
        </p>
      </div>

      {sent ? (
        <div className="rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/30 p-6 flex items-center gap-3 text-emerald-800 dark:text-emerald-200">
          <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
          <p className="text-sm font-medium">
            Your message has been recorded. Thank you for helping improve ToolSpace.
          </p>
        </div>
      ) : (
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
        >
          <div>
            <label
              htmlFor="contact-rating"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Overall Experience
            </label>
            <select
              id="contact-rating"
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
            >
              <option value={5}>5 — Excellent</option>
              <option value={4}>4 — Good</option>
              <option value={3}>3 — Fair</option>
              <option value={2}>2 — Needs improvement</option>
              <option value={1}>1 — Issue report</option>
            </select>
          </div>
          <div>
            <label
              htmlFor="contact-message"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Message
            </label>
            <textarea
              id="contact-message"
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe your feedback or requested tool..."
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
            />
          </div>
          {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2.5 text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50"
          >
            {submitting ? 'Sending...' : 'Submit Feedback'}
          </button>
        </form>
      )}
    </div>
  );
}

export function PrivacyPage() {
  usePageMetadata({
    title: 'Privacy Policy — ToolSpace',
    description: 'How ToolSpace handles browser-first file processing and optional account metadata.',
    canonicalPath: '/privacy',
  });

  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-5">
      <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
        Privacy Policy
      </h1>
      <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
        Your files are processed in your browser for all current ToolSpace utilities. They are not uploaded to our servers by the browser-based processing workflow, and temporary browser object URLs are released when cleared or replaced.
      </p>
      <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
        If you sign in with an optional account, ToolSpace stores only your profile display name, email address, theme and language preferences, and tool usage metadata (tool name, status, and timestamp). Uploaded files, document names, and text inputs are never saved.
      </p>
      <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
        You can clear your activity history or permanently delete your stored account data at any time from your Account Dashboard.
      </p>
    </article>
  );
}

export function TermsPage() {
  usePageMetadata({
    title: 'Terms of Service — ToolSpace',
    description: 'Terms governing use of ToolSpace browser-based online utilities.',
    canonicalPath: '/terms',
  });

  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-5">
      <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
        Terms of Service
      </h1>
      <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
        ToolSpace provides browser-based file, text, developer, and calculation utilities on an &ldquo;as is&rdquo; basis. Always verify critical outputs and keep backups of original documents.
      </p>
      <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
        You retain full ownership and responsibility for all files and inputs processed in your browser. Do not abuse public feedback or API endpoints with automated spam.
      </p>
    </article>
  );
}
