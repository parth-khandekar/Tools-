import React, { useMemo, useState } from 'react';
import { CheckCircle2, ChevronRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { Link } from '../context/RouterContext.tsx';
import { authFetch } from '../lib/firebase.ts';
import { usePageMetadata } from '../lib/seo.ts';

function useBreadcrumbStructuredData(currentName: string, canonicalPath: string) {
  return useMemo(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    return {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
        { '@type': 'ListItem', position: 2, name: currentName, item: `${origin}${canonicalPath}` },
      ],
    };
  }, [currentName, canonicalPath]);
}

function PageBreadcrumb({ current }: { current: string }) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="flex items-center gap-1.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-4"
    >
      <Link to="/" className="hover:text-slate-900 dark:hover:text-white">
        Home
      </Link>
      <ChevronRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span className="text-slate-900 dark:text-white font-medium">{current}</span>
    </nav>
  );
}

export function AboutPage() {
  const structuredData = useBreadcrumbStructuredData('About FileRize', '/about');

  usePageMetadata({
    title: 'About FileRize – Practical Online Tools for Everyday Tasks',
    description:
      'Learn about FileRize, an online tools platform focused on making common PDF, image and digital tasks easier to complete.',
    canonicalPath: '/about',
    structuredData,
  });

  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div>
        <PageBreadcrumb current="About" />
        <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
          About FileRize
        </h1>
      </div>

      <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
        FileRize is an online tools platform created to make common digital tasks easier to manage. Instead of searching across multiple websites for everyday utilities, visitors can explore tools for working with PDF files, images and other digital tasks in one place.
      </p>

      <section className="space-y-2">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          Our purpose
        </h2>
        <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          Our purpose is to make useful digital tools easier to find and straightforward to use. We focus on clear instructions, practical controls and results that visitors can review before using.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          What you can do with FileRize
        </h2>
        <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          The tools available on FileRize help with supported document, image, text, developer, and calculation workflows, such as compressing PDFs, reducing image file sizes, and converting formats in your browser. Each tool page explains its available options and limitations.
        </p>
        <div className="pt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium">
          <Link to="/tools/pdf-compressor" className="text-blue-600 dark:text-blue-400 hover:underline">
            Compress PDF online
          </Link>
          <Link to="/tools/image-compressor" className="text-blue-600 dark:text-blue-400 hover:underline">
            Compress images online
          </Link>
          <Link to="/tools" className="text-blue-600 dark:text-blue-400 hover:underline">
            Browse all tools
          </Link>
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          Our approach
        </h2>
        <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          We believe a useful online tool should explain what it does, make its settings understandable and help visitors check the result. Every published tool runs locally in modern web browsers so your documents and images do not have to be uploaded to external servers for processing.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          Get in touch
        </h2>
        <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          Have a question, suggestion or issue with a tool? Visit our{' '}
          <Link to="/contact" className="font-medium text-blue-600 dark:text-blue-400 hover:underline">
            Contact page
          </Link>{' '}
          and share the relevant details so we can understand how to help.
        </p>
      </section>
    </article>
  );
}

export function FaqPage() {
  const breadcrumb = useBreadcrumbStructuredData('FAQ', '/faq');

  const faqs = [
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
  ];

  const structuredData = [
    breadcrumb,
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.a,
        },
      })),
    },
  ];

  usePageMetadata({
    title: 'FileRize FAQ – Help with Online PDF and Image Tools',
    description:
      'Find answers about using FileRize, supported file formats, compression settings, file handling and troubleshooting common tool issues.',
    canonicalPath: '/faq',
    structuredData,
  });

  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div>
        <PageBreadcrumb current="FAQ" />
        <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
          Frequently Asked Questions
        </h1>
      </div>
      <div className="space-y-4">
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
      <div className="pt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium">
        <Link to="/tools/pdf-compressor" className="text-blue-600 dark:text-blue-400 hover:underline">
          Compress PDF online
        </Link>
        <Link to="/tools/image-compressor" className="text-blue-600 dark:text-blue-400 hover:underline">
          Compress images online
        </Link>
        <Link to="/privacy" className="text-blue-600 dark:text-blue-400 hover:underline">
          Privacy Policy
        </Link>
        <Link to="/contact" className="text-blue-600 dark:text-blue-400 hover:underline">
          Contact FileRize
        </Link>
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
  const structuredData = useBreadcrumbStructuredData('Contact FileRize', '/contact');

  usePageMetadata({
    title: 'Contact FileRize – Questions, Feedback and Support',
    description:
      'Contact FileRize with questions, feedback or technical issues. Tell us which tool you used and what happened so we can understand your request.',
    canonicalPath: '/contact',
    structuredData,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim().length < 3) {
      setError('Your message could not be submitted. Check the required fields and try again.');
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
        throw new Error(
          body.error ?? 'Your message could not be submitted. Check the required fields and try again.',
        );
      }
      setSent(true);
      setMessage('');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Your message could not be submitted. Check the required fields and try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div>
        <PageBreadcrumb current="Contact" />
        <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
          Contact FileRize
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          Need help with a FileRize tool or want to share feedback? Use the contact form below. To help us understand your request, mention the tool you were using, the steps you followed and the browser or device involved.
        </p>
      </div>

      {sent ? (
        <div className="rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/30 p-6 flex items-center gap-3 text-emerald-800 dark:text-emerald-200">
          <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
          <p className="text-sm font-medium">
            Thanks for contacting FileRize. Your message has been submitted.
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
              What is your message about?
            </label>
            <select
              id="contact-rating"
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
            >
              <option value={5}>General feedback (Excellent experience)</option>
              <option value={4}>Suggestion or feature request</option>
              <option value={3}>Question about a tool</option>
              <option value={2}>Tool improvement feedback</option>
              <option value={1}>Technical issue or bug report</option>
            </select>
          </div>
          <div>
            <label
              htmlFor="contact-message"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Describe your question or issue
            </label>
            <textarea
              id="contact-message"
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Include the tool name or page URL, steps followed, and your browser/device..."
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
            />
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Please do not include passwords, payment details or confidential document contents in your message. Read our{' '}
            <Link to="/privacy" className="text-blue-600 dark:text-blue-400 hover:underline">
              Privacy Policy
            </Link>{' '}
            to understand how contact information is handled.
          </p>
          {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2.5 text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50"
          >
            {submitting ? 'Sending...' : 'Send message'}
          </button>
        </form>
      )}
    </div>
  );
}

export function PrivacyPage() {
  const structuredData = useBreadcrumbStructuredData('Privacy Policy', '/privacy');

  usePageMetadata({
    title: 'Privacy Policy – FileRize',
    description:
      'How FileRize handles browser-based file processing, optional account metadata, and contact form submissions.',
    canonicalPath: '/privacy',
    structuredData,
  });

  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div>
        <PageBreadcrumb current="Privacy Policy" />
        <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
          Privacy Policy
        </h1>
      </div>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
          In-browser file processing
        </h2>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          All current utilities on FileRize process uploaded files and pasted text locally inside your web browser using standard Web APIs. Files are not uploaded to FileRize servers for compression, conversion, or editing, and temporary browser object URLs are released when cleared or replaced.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
          Optional accounts and preferences
        </h2>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          If you choose to sign in with an optional FileRize account, FileRize stores only your profile display name, email address, theme and language preferences, and tool activity metadata (tool name, status, and timestamp). Document contents, file names, and processed outputs are never saved.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
          Contact and feedback submissions
        </h2>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          Messages submitted through the{' '}
          <Link to="/contact" className="text-blue-600 dark:text-blue-400 hover:underline">
            Contact page
          </Link>{' '}
          or tool feedback forms store your message, rating, and selected tool slug (along with your account ID if signed in). You can clear your activity history or delete your account data from your Account Dashboard when signed in.
        </p>
      </section>

      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-4 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
        Note: Formal legal operator contact details, jurisdiction-specific rights, and any analytics or third-party processor disclosures should be reviewed and populated by the FileRize site operator before legal reliance.
      </section>
    </article>
  );
}

export function TermsPage() {
  const structuredData = useBreadcrumbStructuredData('Terms of Service', '/terms');

  usePageMetadata({
    title: 'Terms of Service – FileRize',
    description:
      'Terms and general service disclaimer governing use of FileRize browser-based online tools.',
    canonicalPath: '/terms',
    structuredData,
  });

  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div>
        <PageBreadcrumb current="Terms of Service" />
        <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
          Terms of Service
        </h1>
      </div>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
          Using FileRize tools
        </h2>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          FileRize provides browser-based PDF, image, text, developer, and calculation utilities for lawful everyday use. Do not misuse or disrupt public feedback or API endpoints with automated traffic or spam.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
          Keeping originals and checking output
        </h2>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          You retain full ownership and responsibility for all files and text you process in your browser. Always keep original backups and inspect compressed, converted, or calculated outputs before relying on or sharing them.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
          Disclaimer
        </h2>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          FileRize utilities are provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis without warranties of any kind. Compression savings, conversion compatibility, and exact target file sizes depend on your source file, format, and browser capabilities and cannot be guaranteed for every document or image.
        </p>
      </section>

      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-4 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
        Questions about these terms can be shared via our{' '}
        <Link to="/contact" className="text-blue-600 dark:text-blue-400 hover:underline">
          Contact page
        </Link>
        . Final warranty, liability, and governing-law language should be reviewed for the applicable jurisdiction by the site operator.
      </section>
    </article>
  );
}
