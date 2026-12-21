import { useState } from 'react';
import { AlertCircle, Check, Copy, Download, RotateCcw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';
import { formatBytes, triggerBlobDownload } from '../../utils/fileValidation.ts';
import { formatJson, minifyJson, type JsonIndent } from './jsonFormatterUtils.ts';

const SAMPLE_JSON = '{"tool":"ToolSpace","features":["PDF","Images","JSON"],"privacy":{"localOnly":true}}';

export default function JsonFormatterTool() {
  const { recordToolActivity } = useAuth();
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [indent, setIndent] = useState<JsonIndent>(2);
  const [sortKeys, setSortKeys] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [meta, setMeta] = useState<{ keys: number; bytes: number } | null>(null);
  const [copied, setCopied] = useState(false);

  const runFormat = (mode: 'format' | 'minify') => {
    const res =
      mode === 'format' ? formatJson(input, indent, sortKeys) : minifyJson(input, sortKeys);

    if (res.ok) {
      setOutput(res.output);
      setMeta({ keys: res.keyCount, bytes: res.byteSize });
      setError(null);
      recordToolActivity('json-formatter', 'JSON Formatter', 'completed');
    } else {
      const locationSuffix =
        res.line && res.column ? ` (Line ${res.line}, Column ${res.column})` : '';
      setError(`${res.error}${locationSuffix}`);
      setMeta(null);
      recordToolActivity('json-formatter', 'JSON Formatter', 'failed');
    }
  };

  const handleCopy = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleReset = () => {
    setInput('');
    setOutput('');
    setError(null);
    setMeta(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label htmlFor="json-indent" className="sr-only">
              Indentation
            </label>
            <select
              id="json-indent"
              value={indent}
              onChange={(e) => {
                const v = e.target.value;
                setIndent(v === 'tab' ? 'tab' : (Number(v) as 2 | 4));
              }}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            >
              <option value={2}>2 spaces</option>
              <option value={4}>4 spaces</option>
              <option value="tab">Tabs</option>
            </select>
          </div>

          <label className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={sortKeys}
              onChange={(e) => setSortKeys(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            Sort keys alphabetically
          </label>
        </div>

        <button
          type="button"
          onClick={() => {
            setInput(SAMPLE_JSON);
            setError(null);
          }}
          className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
        >
          Load sample JSON
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="json-input"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Input JSON
          </label>
          <textarea
            id="json-input"
            rows={12}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
            placeholder='{"hello": "world"}'
            className="w-full px-3.5 py-3 text-xs sm:text-sm font-mono rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="json-output"
              className="text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Formatted Output
            </label>
            {meta && (
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {meta.keys} keys · {formatBytes(meta.bytes)}
              </span>
            )}
          </div>
          <textarea
            id="json-output"
            rows={12}
            readOnly
            value={output}
            spellCheck={false}
            placeholder="Formatted output will appear here..."
            className="w-full px-3.5 py-3 text-xs sm:text-sm font-mono rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 text-slate-900 dark:text-slate-100"
          />
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 dark:border-red-900/80 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-800 dark:text-red-200"
        >
          <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => runFormat('format')}
            className="px-4 py-2.5 text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors"
          >
            Format JSON
          </button>
          <button
            type="button"
            onClick={() => runFormat('minify')}
            className="px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
          >
            Minify JSON
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!output}
            onClick={() => void handleCopy()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
          <button
            type="button"
            disabled={!output}
            onClick={() =>
              triggerBlobDownload(
                new Blob([output], { type: 'application/json' }),
                'formatted.json',
              )
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40"
          >
            <Download className="w-4 h-4" />
            Save .json
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <RotateCcw className="w-4 h-4" />
            Clear
          </button>
        </div>
      </div>
    </div>
  );
}
