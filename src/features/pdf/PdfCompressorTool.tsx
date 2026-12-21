import React, { useEffect, useId, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Download,
  FileText,
  Info,
  Loader2,
  RefreshCw,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
  Upload,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';
import { formatBytes, triggerBlobDownload, validateFiles } from '../../utils/fileValidation.ts';
import { analyzePdfFile, compressPdfFile } from './pdfCompressorEngine.ts';
import {
  COMPRESSION_PRESETS,
  DEFAULT_COMPRESSION_SETTINGS,
  DPI_OPTIONS,
  REDUCTION_PERCENT_OPTIONS,
  clampQuality,
  clampReductionPercent,
  defaultUnitForBytes,
  detectMatchingPreset,
  formatBytesInUnit,
  getQualityDescriptor,
  parseUnitValueToBytes,
  percentToTargetBytes,
  targetBytesToPercent,
  type CompressionPresetId,
  type PdfAnalysisSummary,
  type PdfCompressionResult,
  type PdfCompressionSettings,
  type ReductionUnit,
  type TargetDpiOption,
} from './pdfCompressorMath.ts';

type CompressorUiState =
  | 'idle'
  | 'selected'
  | 'validating'
  | 'analyzing'
  | 'compressing'
  | 'completed'
  | 'error';

const VALIDATION_RULE = {
  allowedExtensions: ['pdf'],
  allowedMimeTypes: ['application/pdf'],
  maxSizeBytes: 100 * 1024 * 1024,
  maxFiles: 1,
};

function categoryLabel(category: PdfAnalysisSummary['documentCategory']): string {
  switch (category) {
    case 'text-only':
      return 'Text & Vector PDF';
    case 'scanned':
      return 'Scanned PDF';
    case 'image-heavy':
      return 'Image-Heavy PDF';
    case 'mixed':
      return 'Mixed Text & Images';
  }
}

export default function PdfCompressorTool() {
  const { recordToolActivity } = useAuth();
  const fileInputId = useId();
  const replaceInputRef = useRef<HTMLInputElement>(null);

  const [uiState, setUiState] = useState<CompressorUiState>('idle');
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [analysis, setAnalysis] = useState<PdfAnalysisSummary | null>(null);

  const [settings, setSettings] = useState<PdfCompressionSettings>(DEFAULT_COMPRESSION_SETTINGS);
  const [customPctInput, setCustomPctInput] = useState<string>(
    String(DEFAULT_COMPRESSION_SETTINGS.reductionPercent),
  );
  const [targetSizeInput, setTargetSizeInput] = useState<string>('');
  const [advancedOpen, setAdvancedOpen] = useState<boolean>(false);

  const [progressMsg, setProgressMsg] = useState<string>('Preparing PDF...');
  const [progressRatio, setProgressRatio] = useState<number>(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<PdfCompressionResult | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    };
  }, [downloadUrl]);

  const activePresetId: CompressionPresetId = detectMatchingPreset(settings);
  const qualityDescriptor = getQualityDescriptor(settings.quality);

  const effectiveTargetBytes = analysis
    ? percentToTargetBytes(analysis.originalBytes, settings.reductionPercent)
    : 0;

  const syncInputsFromPercent = (
    nextPct: number,
    originalBytes?: number,
    unitOverride?: ReductionUnit,
  ) => {
    const pct = clampReductionPercent(nextPct);
    const unit = unitOverride ?? settings.targetUnit;
    setCustomPctInput(String(pct));
    if (originalBytes && originalBytes > 0) {
      const targetBytes = percentToTargetBytes(originalBytes, pct);
      setTargetSizeInput(formatBytesInUnit(targetBytes, unit));
    }
  };

  const clearPreviousResult = () => {
    if (downloadUrl) {
      URL.revokeObjectURL(downloadUrl);
      setDownloadUrl(null);
    }
    setResult(null);
  };

  const handleIncomingFiles = async (incoming: File[]) => {
    if (incoming.length === 0) return;

    clearPreviousResult();
    setErrorMessage(null);
    setAnalysis(null);
    setFile(null);
    setUiState('validating');

    const { validFiles, errors } = await validateFiles(incoming.slice(0, 1), VALIDATION_RULE, 0);
    if (errors.length > 0 || validFiles.length === 0) {
      setErrorMessage(errors[0] ?? 'Please select a valid PDF file.');
      setUiState('error');
      return;
    }

    const picked = validFiles[0];
    setFile(picked);
    setUiState('analyzing');
    setProgressMsg('Inspecting PDF structure, page count, and embedded images...');
    setProgressRatio(0);

    try {
      const summary = await analyzePdfFile(picked);
      const preferredUnit = defaultUnitForBytes(summary.originalBytes);
      setAnalysis(summary);
      setSettings((prev) => ({ ...prev, targetUnit: preferredUnit }));
      syncInputsFromPercent(settings.reductionPercent, summary.originalBytes, preferredUnit);
      setUiState('selected');
    } catch (err) {
      setFile(null);
      setAnalysis(null);
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to analyze this PDF document.',
      );
      setUiState('error');
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files ? Array.from(e.target.files) : [];
    if (selected.length > 0) {
      void handleIncomingFiles(selected);
    }
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    if (uiState === 'compressing' || uiState === 'analyzing' || uiState === 'validating') return;
    const dropped = Array.from(e.dataTransfer.files);
    if (dropped.length > 0) {
      void handleIncomingFiles(dropped);
    }
  };

  const handleReductionPercentChange = (rawPct: number, updateCustomInput = true) => {
    const pct = clampReductionPercent(rawPct);
    setSettings((prev) => ({ ...prev, reductionPercent: pct }));
    if (updateCustomInput) {
      setCustomPctInput(String(pct));
    }
    if (analysis) {
      const nextTargetBytes = percentToTargetBytes(analysis.originalBytes, pct);
      setTargetSizeInput(formatBytesInUnit(nextTargetBytes, settings.targetUnit));
    }
  };

  const handleCustomPctInputChange = (val: string) => {
    setCustomPctInput(val);
    const parsed = Number(val);
    if (val.trim() !== '' && Number.isFinite(parsed) && parsed > 0) {
      handleReductionPercentChange(parsed, false);
    }
  };

  const handleCustomPctBlur = () => {
    const parsed = Number(customPctInput);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setCustomPctInput(String(settings.reductionPercent));
      return;
    }
    handleReductionPercentChange(parsed, true);
  };

  const handleTargetSizeInputChange = (val: string) => {
    setTargetSizeInput(val);
    if (!analysis) return;
    const parsed = Number(val);
    if (val.trim() !== '' && Number.isFinite(parsed) && parsed > 0) {
      const targetBytes = parseUnitValueToBytes(parsed, settings.targetUnit);
      const nextPct = targetBytesToPercent(analysis.originalBytes, targetBytes);
      setSettings((prev) => ({ ...prev, reductionPercent: nextPct }));
      setCustomPctInput(String(nextPct));
    }
  };

  const handleTargetSizeBlur = () => {
    if (!analysis) return;
    const parsed = Number(targetSizeInput);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      const targetBytes = percentToTargetBytes(analysis.originalBytes, settings.reductionPercent);
      setTargetSizeInput(formatBytesInUnit(targetBytes, settings.targetUnit));
      return;
    }
    const targetBytes = parseUnitValueToBytes(parsed, settings.targetUnit);
    const nextPct = targetBytesToPercent(analysis.originalBytes, targetBytes);
    const clampedTargetBytes = percentToTargetBytes(analysis.originalBytes, nextPct);
    setSettings((prev) => ({ ...prev, reductionPercent: nextPct }));
    setCustomPctInput(String(nextPct));
    setTargetSizeInput(formatBytesInUnit(clampedTargetBytes, settings.targetUnit));
  };

  const handleUnitChange = (nextUnit: ReductionUnit) => {
    setSettings((prev) => ({ ...prev, targetUnit: nextUnit }));
    if (analysis) {
      const targetBytes = percentToTargetBytes(analysis.originalBytes, settings.reductionPercent);
      setTargetSizeInput(formatBytesInUnit(targetBytes, nextUnit));
    }
  };

  const applyPreset = (presetId: Exclude<CompressionPresetId, 'custom'>) => {
    const preset = COMPRESSION_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setSettings((prev) => ({
      ...prev,
      ...preset.settings,
    }));
    syncInputsFromPercent(
      preset.settings.reductionPercent,
      analysis?.originalBytes,
      settings.targetUnit,
    );
  };

  const handleCompress = async () => {
    if (!file || !analysis) return;
    clearPreviousResult();
    setErrorMessage(null);
    setUiState('compressing');
    setProgressMsg('Starting adaptive compression...');
    setProgressRatio(0.05);

    try {
      const compressed = await compressPdfFile(file, settings, analysis, (msg, ratio) => {
        setProgressMsg(msg);
        setProgressRatio(ratio);
      });

      const nextUrl = URL.createObjectURL(compressed.blob);
      setDownloadUrl(nextUrl);
      setResult(compressed);
      setUiState('completed');
      recordToolActivity('pdf-compressor', 'PDF Compressor', 'completed');
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'PDF compression failed in your browser.',
      );
      setUiState('error');
      recordToolActivity('pdf-compressor', 'PDF Compressor', 'failed');
    }
  };

  const handleReset = () => {
    clearPreviousResult();
    setFile(null);
    setAnalysis(null);
    setErrorMessage(null);
    setProgressRatio(0);
    setTargetSizeInput('');
    setUiState('idle');
  };

  const isBusy = uiState === 'validating' || uiState === 'analyzing' || uiState === 'compressing';
  const targetSizeNumeric = Number(targetSizeInput);
  const targetExceedsOriginal =
    Boolean(analysis) &&
    Number.isFinite(targetSizeNumeric) &&
    targetSizeNumeric > 0 &&
    parseUnitValueToBytes(targetSizeNumeric, settings.targetUnit) >= (analysis?.originalBytes ?? 0);

  const outputBarPercent =
    result && result.originalBytes > 0
      ? Math.min(100, Math.max(4, Math.round((result.compressedBytes / result.originalBytes) * 100)))
      : 100;

  return (
    <div className="space-y-6">
      <input
        ref={replaceInputRef}
        id={fileInputId}
        type="file"
        accept="application/pdf,.pdf"
        disabled={isBusy}
        onChange={handleFileInputChange}
        className="sr-only"
      />

      {/* Section 2: PDF Upload Area */}
      {!file ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            if (!isBusy) setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`rounded-xl border-2 border-dashed p-6 sm:p-8 text-center transition-colors ${
            dragging
              ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/30'
              : 'border-slate-300 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-900/50 hover:border-slate-400 dark:hover:border-slate-600'
          }`}
        >
          <div className="mx-auto w-11 h-11 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-blue-600 dark:text-blue-400 mb-3">
            <Upload className="w-5 h-5" aria-hidden="true" />
          </div>
          <p className="text-sm sm:text-base font-medium text-slate-900 dark:text-white">
            Drop a PDF document here to compress
          </p>
          <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Max 100 MB · Processed privately in your browser with independent size and quality controls
          </p>
          <div className="mt-4">
            <label
              htmlFor={fileInputId}
              className={`inline-flex items-center justify-center px-4 py-2.5 text-sm font-medium rounded-lg border transition-colors ${
                isBusy
                  ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700 cursor-not-allowed'
                  : 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer'
              }`}
            >
              Browse Files
            </label>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4 sm:p-5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-10 h-10 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
                <FileText className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                  {file.name}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300 tabular-nums mt-0.5">
                  Original size: <strong>{formatBytes(file.size)}</strong>
                  {analysis ? (
                    <>
                      {' · '}
                      <strong>
                        {analysis.pageCount} {analysis.pageCount === 1 ? 'page' : 'pages'}
                      </strong>
                      {' · '}
                      <span>{categoryLabel(analysis.documentCategory)}</span>
                      {analysis.imageCount > 0 ? (
                        <span> · {analysis.imageCount} embedded images</span>
                      ) : null}
                    </>
                  ) : null}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={isBusy}
                onClick={() => replaceInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-50"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                Replace File
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={handleReset}
                aria-label="Remove PDF file"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                Remove
              </button>
            </div>
          </div>

          {analysis && (
            <div className="flex items-start gap-2.5 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900/70 px-3.5 py-2.5 text-xs text-slate-600 dark:text-slate-300">
              <Info className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{analysis.compressibleNote}</span>
            </div>
          )}
        </div>
      )}

      {/* Validating / Analyzing Banner */}
      {(uiState === 'validating' || uiState === 'analyzing') && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center gap-3 rounded-xl border border-blue-200 dark:border-blue-900 bg-blue-50/70 dark:bg-blue-950/40 px-4 py-3.5 text-sm text-blue-900 dark:text-blue-100"
        >
          <Loader2 className="w-4 h-4 animate-spin text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
          <span>
            {uiState === 'validating' ? 'Validating PDF file header and size...' : progressMsg}
          </span>
        </div>
      )}

      {/* Error Banner */}
      {uiState === 'error' && errorMessage && (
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
            onClick={handleReset}
            className="text-xs font-medium underline shrink-0 hover:no-underline"
          >
            Reset
          </button>
        </div>
      )}

      {/* Section 5: Compression Presets */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Compression Presets
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {activePresetId === 'custom'
              ? 'Custom configuration active'
              : `Preset: ${COMPRESSION_PRESETS.find((p) => p.id === activePresetId)?.name}`}
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {COMPRESSION_PRESETS.map((preset) => {
            const isActive = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                disabled={isBusy}
                onClick={() => applyPreset(preset.id)}
                className={`text-left rounded-xl border p-3.5 transition-colors disabled:opacity-50 ${
                  isActive
                    ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    {preset.name}
                  </span>
                  <span className="text-xs font-medium text-blue-600 dark:text-blue-400 tabular-nums">
                    -{preset.settings.reductionPercent}% · Q{preset.settings.quality}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {preset.summary}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Section 3: User-Controlled File Size Reduction (Synchronized Percentage + Target Size) */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              1. Desired File Size Reduction
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Choose a percentage reduction or enter an exact target file size. Both inputs stay synchronized.
            </p>
          </div>
          {analysis && (
            <div className="text-xs text-slate-700 dark:text-slate-200 tabular-nums sm:text-right shrink-0">
              <div>
                Original: <strong>{formatBytes(analysis.originalBytes)}</strong>
              </div>
              <div>
                Target output: <strong>{formatBytes(effectiveTargetBytes)}</strong> (
                {settings.reductionPercent}% cut)
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Option A: Reduce by percentage */}
          <div className="space-y-2.5">
            <label
              htmlFor="pdf-custom-reduction"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Option A — Reduce file size by percentage
            </label>
            <div className="flex flex-wrap gap-1.5">
              {REDUCTION_PERCENT_OPTIONS.map((pct) => {
                const selected = Math.abs(settings.reductionPercent - pct) < 0.01;
                return (
                  <button
                    key={pct}
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleReductionPercentChange(pct)}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border tabular-nums transition-colors disabled:opacity-50 ${
                      selected
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    {pct}%
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-2 pt-1">
              <span className="text-xs text-slate-600 dark:text-slate-400">Custom %:</span>
              <input
                id="pdf-custom-reduction"
                type="number"
                min={1}
                max={99}
                step={1}
                disabled={isBusy}
                value={customPctInput}
                onChange={(e) => handleCustomPctInputChange(e.target.value)}
                onBlur={handleCustomPctBlur}
                className="w-24 px-3 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white tabular-nums"
              />
              <span className="text-xs text-slate-500 dark:text-slate-400">% reduction</span>
            </div>
          </div>

          {/* Option B: Target output file size */}
          <div className="space-y-2.5">
            <label
              htmlFor="pdf-target-size"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Option B — Target output file size
            </label>
            <div className="flex items-center gap-2">
              <input
                id="pdf-target-size"
                type="number"
                min={1}
                step="any"
                disabled={isBusy || !analysis}
                value={analysis ? targetSizeInput : ''}
                placeholder={analysis ? undefined : 'Upload a PDF to set exact KB / MB'}
                onChange={(e) => handleTargetSizeInputChange(e.target.value)}
                onBlur={handleTargetSizeBlur}
                className="flex-1 min-w-0 px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white tabular-nums disabled:opacity-60"
              />
              <select
                aria-label="Target file size unit"
                disabled={isBusy}
                value={settings.targetUnit}
                onChange={(e) => handleUnitChange(e.target.value as ReductionUnit)}
                className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              >
                <option value="KB">KB</option>
                <option value="MB">MB</option>
              </select>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {targetExceedsOriginal
                ? 'Target equals or exceeds original size; clamped to at least 1% reduction.'
                : 'Actual final size depends on document images, structure, and your quality floor.'}
            </p>
          </div>
        </div>
      </div>

      {/* Section 4: User-Controlled Quality Compromise */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 p-4 sm:p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              2. Quality Compromise Control
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Independent from your target size: sets the minimum visual quality allowed for embedded images.
            </p>
          </div>
          <div className="text-sm font-semibold text-blue-600 dark:text-blue-400 tabular-nums shrink-0">
            {settings.quality} / 100 — {qualityDescriptor.label}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-7 space-y-1.5">
            <label htmlFor="pdf-quality-slider" className="sr-only">
              Image quality slider from 10 to 100
            </label>
            <input
              id="pdf-quality-slider"
              type="range"
              min={10}
              max={100}
              step={1}
              disabled={isBusy}
              value={settings.quality}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  quality: clampQuality(Number(e.target.value)),
                }))
              }
              className="w-full accent-blue-600 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
              {[10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((mark) => (
                <button
                  key={mark}
                  type="button"
                  disabled={isBusy}
                  onClick={() =>
                    setSettings((prev) => ({ ...prev, quality: mark }))
                  }
                  className={`hover:text-blue-600 dark:hover:text-blue-400 ${
                    Math.round(settings.quality / 10) * 10 === mark
                      ? 'font-semibold text-slate-900 dark:text-white'
                      : ''
                  }`}
                >
                  {mark}
                </button>
              ))}
            </div>
          </div>

          <div className="md:col-span-5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-xs space-y-1">
            <p className="font-medium text-slate-900 dark:text-white">
              {qualityDescriptor.label}
            </p>
            <p className="text-slate-600 dark:text-slate-300">
              {qualityDescriptor.guidance} Lowering quality reduces image clarity, sharpness, and readability.
            </p>
          </div>
        </div>
      </div>

      {/* Section 6: Expandable Advanced Settings */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <button
          type="button"
          aria-expanded={advancedOpen}
          onClick={() => setAdvancedOpen((prev) => !prev)}
          className="w-full flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 text-left text-sm font-medium text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
        >
          <span className="inline-flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-slate-500" aria-hidden="true" />
            Advanced Settings
          </span>
          <ChevronDown
            className={`w-4 h-4 text-slate-400 transition-transform ${
              advancedOpen ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </button>

        {advancedOpen && (
          <div className="border-t border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4 text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="pdf-dpi-select"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Image Resolution / DPI Cap
                </label>
                <select
                  id="pdf-dpi-select"
                  disabled={isBusy}
                  value={settings.targetDpi}
                  onChange={(e) => {
                    const raw = e.target.value;
                    const parsed: TargetDpiOption =
                      raw === 'original' ? 'original' : (Number(raw) as TargetDpiOption);
                    setSettings((prev) => ({ ...prev, targetDpi: parsed }));
                  }}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  {DPI_OPTIONS.map((opt) => (
                    <option key={String(opt)} value={String(opt)}>
                      {opt === 'original'
                        ? 'Keep original pixel dimensions'
                        : `${opt} DPI (${opt >= 150 ? 'Print / sharp reading' : opt >= 120 ? 'Screen / balanced' : 'Compact screen'})`}
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Lower DPI downscales high-resolution embedded photos and scans. Never upscales smaller images.
                </p>
              </div>

              <div className="space-y-3">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    disabled={isBusy}
                    checked={settings.compressEmbeddedImages}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        compressEmbeddedImages: e.target.checked,
                      }))
                    }
                    className="mt-1 rounded border-slate-300 dark:border-slate-700 accent-blue-600"
                  />
                  <span>
                    <span className="block text-xs font-medium text-slate-900 dark:text-white">
                      Embedded image compression
                    </span>
                    <span className="block text-xs text-slate-500 dark:text-slate-400">
                      Recompress embedded raster photos without touching text or vectors.
                    </span>
                  </span>
                </label>

                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    disabled={isBusy}
                    checked={settings.optimizeEmbeddedImages}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        optimizeEmbeddedImages: e.target.checked,
                      }))
                    }
                    className="mt-1 rounded border-slate-300 dark:border-slate-700 accent-blue-600"
                  />
                  <span>
                    <span className="block text-xs font-medium text-slate-900 dark:text-white">
                      Adaptive image optimization passes
                    </span>
                    <span className="block text-xs text-slate-500 dark:text-slate-400">
                      Allows adaptive DPI refinement when Pass 1 has not yet met your target size.
                    </span>
                  </span>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200 dark:border-slate-800">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  disabled={isBusy}
                  checked={settings.removeMetadata}
                  onChange={(e) =>
                    setSettings((prev) => ({ ...prev, removeMetadata: e.target.checked }))
                  }
                  className="mt-1 rounded border-slate-300 dark:border-slate-700 accent-blue-600"
                />
                <span>
                  <span className="block text-xs font-medium text-slate-900 dark:text-white">
                    Metadata removal
                  </span>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">
                    Potentially destructive for archival records: removes document title, author, producer, creation dates, and XMP streams.
                  </span>
                </span>
              </label>

              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  disabled={isBusy}
                  checked={settings.preservePageDimensions}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      preservePageDimensions: e.target.checked,
                    }))
                  }
                  className="mt-1 rounded border-slate-300 dark:border-slate-700 accent-blue-600"
                />
                <span>
                  <span className="block text-xs font-medium text-slate-900 dark:text-white">
                    Preserve original page dimensions
                  </span>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">
                    Keeps exact page geometry (A4, US Letter, or custom MediaBox dimensions).
                  </span>
                </span>
              </label>
            </div>

            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-3">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  disabled={isBusy}
                  checked={settings.preserveTextAndVectors}
                  onChange={(e) => {
                    const nextVal = e.target.checked;
                    setSettings((prev) => ({
                      ...prev,
                      preserveTextAndVectors: nextVal,
                      allowRasterizeFallback: nextVal ? false : prev.allowRasterizeFallback,
                    }));
                  }}
                  className="mt-1 rounded border-slate-300 dark:border-slate-700 accent-blue-600"
                />
                <span>
                  <span className="block text-xs font-medium text-slate-900 dark:text-white">
                    Preserve selectable text and vector graphics wherever possible
                  </span>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">
                    Recommended: keeps fonts, searchability, hyperlinks, and crisp vector paths intact.
                  </span>
                </span>
              </label>

              {!settings.preserveTextAndVectors && (
                <div className="rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-3 space-y-2 text-xs text-amber-900 dark:text-amber-200">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                    <p>
                      <strong>Destructive setting warning:</strong> Turning off text and vector preservation allows page flattening/rasterization if object-level optimization cannot reach your target size. Flattened pages lose selectable text, crisp vector curves, and clickable links.
                    </p>
                  </div>
                  <label className="flex items-center gap-2 pl-6 font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      disabled={isBusy}
                      checked={settings.allowRasterizeFallback}
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          allowRasterizeFallback: e.target.checked,
                        }))
                      }
                      className="rounded border-amber-400 accent-amber-600"
                    />
                    <span>Allow page rasterization fallback if non-destructive passes fall short</span>
                  </label>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Primary Action */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={!file || !analysis || isBusy}
          onClick={() => void handleCompress()}
          className="w-full sm:w-auto px-5 py-2.5 text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {uiState === 'compressing' ? 'Compressing PDF...' : 'Compress PDF'}
        </button>
        {file && (
          <button
            type="button"
            disabled={isBusy}
            onClick={handleReset}
            className="px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors disabled:opacity-50"
          >
            Reset
          </button>
        )}
      </div>

      {/* Compressing Real Progress */}
      {uiState === 'compressing' && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-blue-200 dark:border-blue-900 bg-blue-50/70 dark:bg-blue-950/40 p-4 space-y-2.5"
        >
          <div className="flex items-center justify-between gap-3 text-sm text-blue-900 dark:text-blue-100">
            <span className="inline-flex items-center gap-2 font-medium">
              <Loader2 className="w-4 h-4 animate-spin text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
              {progressMsg}
            </span>
            <span className="text-xs font-semibold tabular-nums">
              {Math.round(progressRatio * 100)}%
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-blue-100 dark:bg-blue-900/60 overflow-hidden">
            <div
              className="h-full bg-blue-600 dark:bg-blue-400 transition-all duration-200"
              style={{ width: `${Math.min(100, Math.max(5, Math.round(progressRatio * 100)))}%` }}
            />
          </div>
        </div>
      )}

      {/* Section 8: Before-and-After Comparison */}
      {uiState === 'completed' && result && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-emerald-200 dark:border-emerald-900/80 bg-emerald-50/50 dark:bg-emerald-950/20 p-5 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <CheckCircle2
                className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                  {result.filename}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                  Status:{' '}
                  <strong>
                    {result.status === 'target-met'
                      ? 'Target Size Reached'
                      : result.status === 'partial-reduction'
                        ? 'Partial Reduction Achieved'
                        : 'Already Optimized'}
                  </strong>{' '}
                  · {result.explanation}
                </p>
              </div>
            </div>
          </div>

          {/* Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Original Size</p>
              <p className="text-sm font-semibold text-slate-900 dark:text-white tabular-nums mt-0.5">
                {formatBytes(result.originalBytes)}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Compressed Size</p>
              <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums mt-0.5">
                {formatBytes(result.compressedBytes)}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Space Saved</p>
              <p className="text-sm font-semibold text-slate-900 dark:text-white tabular-nums mt-0.5">
                {result.bytesSaved > 0 ? formatBytes(result.bytesSaved) : '0 B'}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Actual Reduction</p>
              <p className="text-sm font-semibold text-slate-900 dark:text-white tabular-nums mt-0.5">
                {result.actualReductionPercent > 0
                  ? `${result.actualReductionPercent.toFixed(1)}%`
                  : '0%'}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 col-span-2 sm:col-span-1">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Quality Setting</p>
              <p className="text-sm font-semibold text-slate-900 dark:text-white tabular-nums mt-0.5">
                {result.qualityUsed} / 100
              </p>
            </div>
          </div>

          {/* Visual Size Comparison Bar */}
          <div className="space-y-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5">
            <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 tabular-nums">
              <span>Original ({formatBytes(result.originalBytes)})</span>
              <span>100%</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div className="h-full bg-slate-400 dark:bg-slate-600 w-full" />
            </div>

            <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 tabular-nums pt-1">
              <span>Compressed ({formatBytes(result.compressedBytes)})</span>
              <span>{outputBarPercent}% of original</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-emerald-600 dark:bg-emerald-500 transition-all"
                style={{ width: `${outputBarPercent}%` }}
              />
            </div>

            <p className="pt-1 text-xs text-slate-500 dark:text-slate-400">
              {result.passesExecuted} pass{result.passesExecuted === 1 ? '' : 'es'} ·{' '}
              {result.imagesRecompressed} image{result.imagesRecompressed === 1 ? '' : 's'} recompressed
              {result.imagesSkippedLarger > 0
                ? ` (${result.imagesSkippedLarger} kept original because recompression was larger)`
                : ''}
              {' · '}
              {result.streamsDeflated} stream{result.streamsDeflated === 1 ? '' : 's'} deflated
              {' · '}
              {result.textAndVectorsPreserved
                ? 'Selectable text & vectors preserved'
                : 'Pages flattened as requested'}
              {result.metadataRemoved ? ' · Metadata stripped' : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => triggerBlobDownload(result.blob, result.filename)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              Download Compressed PDF
            </button>
            <button
              type="button"
              onClick={() => void handleCompress()}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              Compress Again
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Reset
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
