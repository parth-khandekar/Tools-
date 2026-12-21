import { useMemo, useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import { analyzeText, transformTextCase } from './wordCounterUtils.ts';

export default function WordCounterTool() {
  const [text, setText] = useState('');
  const [copied, setCopied] = useState(false);

  const stats = useMemo(() => analyzeText(text), [text]);

  const handleCopy = async () => {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Words', value: stats.words },
          { label: 'Characters', value: stats.characters },
          { label: 'Without Spaces', value: stats.charactersNoSpaces },
          { label: 'Sentences', value: stats.sentences },
        ].map((metric) => (
          <div
            key={metric.label}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 px-4 py-3"
          >
            <p className="text-xs text-slate-500 dark:text-slate-400">{metric.label}</p>
            <p className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              {metric.value.toLocaleString()}
            </p>
          </div>
        ))}
      </div>

      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <label
            htmlFor="word-counter-input"
            className="text-sm font-medium text-slate-800 dark:text-slate-200"
          >
            Enter or paste your text
          </label>
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {stats.paragraphs} paragraph{stats.paragraphs === 1 ? '' : 's'} ·{' '}
            {stats.readingTimeMinutes === 0 ? '0 min' : `~${stats.readingTimeMinutes} min`} read
          </span>
        </div>

        <textarea
          id="word-counter-input"
          rows={9}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Start typing or paste an essay, article, or draft..."
          className="w-full px-4 py-3 text-sm sm:text-base rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white leading-relaxed"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!text}
            onClick={() => setText((t) => transformTextCase(t, 'upper'))}
            className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40"
          >
            UPPERCASE
          </button>
          <button
            type="button"
            disabled={!text}
            onClick={() => setText((t) => transformTextCase(t, 'lower'))}
            className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40"
          >
            lowercase
          </button>
          <button
            type="button"
            disabled={!text}
            onClick={() => setText((t) => transformTextCase(t, 'title'))}
            className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40"
          >
            Title Case
          </button>
          <button
            type="button"
            disabled={!text}
            onClick={() => setText((t) => transformTextCase(t, 'clean-spaces'))}
            className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40"
          >
            Clean Extra Spaces
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!text}
            onClick={() => void handleCopy()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors disabled:opacity-40"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied' : 'Copy Text'}
          </button>
          <button
            type="button"
            disabled={!text}
            onClick={() => setText('')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40"
          >
            <RotateCcw className="w-4 h-4" />
            Clear
          </button>
        </div>
      </div>

      {stats.topKeywords.length > 0 && (
        <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
            Frequent words
          </p>
          <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-700 dark:text-slate-300">
            {stats.topKeywords.map((kw) => (
              <span key={kw.word} className="tabular-nums">
                {kw.word} <span className="text-slate-400">({kw.count})</span>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
