import { AlertCircle, CheckCircle2, Download, Loader2, RotateCcw } from 'lucide-react';
import { formatBytes, type ProcessingState } from '../../utils/fileValidation.ts';

interface ProcessingBannerProps {
  state: ProcessingState;
  statusMessage?: string | null;
  errorMessage?: string | null;
  resultInfo?: {
    filename: string;
    sizeBytes: number;
    detail?: string;
  } | null;
  onDownload?: () => void;
  onReset: () => void;
  downloadLabel?: string;
}

export function ProcessingBanner({
  state,
  statusMessage,
  errorMessage,
  resultInfo,
  onDownload,
  onReset,
  downloadLabel = 'Download Result',
}: ProcessingBannerProps) {
  if (state === 'idle' && !errorMessage) return null;

  return (
    <div className="space-y-3" aria-live="polite">
      {state === 'validating' && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-4 py-3 text-sm text-slate-700 dark:text-slate-200"
        >
          <Loader2 className="w-4 h-4 animate-spin text-blue-600 shrink-0" aria-hidden="true" />
          <span>Checking file format and integrity...</span>
        </div>
      )}

      {state === 'processing' && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-xl border border-blue-200 dark:border-blue-900 bg-blue-50/70 dark:bg-blue-950/40 px-4 py-3.5 text-sm text-blue-900 dark:text-blue-100"
        >
          <Loader2 className="w-4 h-4 animate-spin text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
          <span>{statusMessage || 'Processing locally in your browser...'}</span>
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-xl border border-red-200 dark:border-red-900/80 bg-red-50 dark:bg-red-950/40 px-4 py-3.5 text-sm text-red-800 dark:text-red-200"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={onReset}
            className="text-xs font-medium underline shrink-0 hover:no-underline"
          >
            Reset
          </button>
        </div>
      )}

      {state === 'completed' && resultInfo && (
        <div
          role="status"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-emerald-200 dark:border-emerald-900/80 bg-emerald-50/70 dark:bg-emerald-950/30 p-4"
        >
          <div className="flex items-start gap-3 min-w-0">
            <CheckCircle2
              className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                {resultInfo.filename}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300 tabular-nums mt-0.5">
                {formatBytes(resultInfo.sizeBytes)}
                {resultInfo.detail ? ` · ${resultInfo.detail}` : ''}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onDownload && (
              <button
                type="button"
                onClick={onDownload}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                {downloadLabel}
              </button>
            )}
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Start Again
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
