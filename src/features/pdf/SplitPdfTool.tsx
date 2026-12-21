import { useState } from 'react';
import JSZip from 'jszip';
import { FileDropzone } from '../../components/tools/FileDropzone.tsx';
import { ProcessingBanner } from '../../components/tools/ProcessingBanner.tsx';
import { useAuth } from '../../context/AuthContext.tsx';
import {
  triggerBlobDownload,
  validateFiles,
  type ProcessingState,
} from '../../utils/fileValidation.ts';
import { getPdfPageCount, splitPdfAllPages, splitPdfByRanges } from './pdfUtils.ts';

const VALIDATION_RULE = {
  allowedExtensions: ['pdf'],
  allowedMimeTypes: ['application/pdf'],
  maxSizeBytes: 50 * 1024 * 1024,
  maxFiles: 1,
};

export default function SplitPdfTool() {
  const { recordToolActivity } = useAuth();
  const [files, setFiles] = useState<File[]>([]);
  const [totalPages, setTotalPages] = useState<number | null>(null);
  const [mode, setMode] = useState<'range' | 'all'>('range');
  const [rangeInput, setRangeInput] = useState('1');
  const [state, setState] = useState<ProcessingState>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const [outputName, setOutputName] = useState('split-pages.pdf');
  const [outputDetail, setOutputDetail] = useState('');

  const handleFilesAdded = async (incoming: File[]) => {
    setState('validating');
    setErrorMessage(null);
    setOutputBlob(null);
    const { validFiles, errors } = await validateFiles(incoming.slice(0, 1), VALIDATION_RULE, 0);
    if (errors.length > 0) {
      setErrorMessage(errors[0]);
      setState('error');
      return;
    }
    if (validFiles.length > 0) {
      const file = validFiles[0];
      try {
        const count = await getPdfPageCount(new Uint8Array(await file.arrayBuffer()));
        setFiles([file]);
        setTotalPages(count);
        setRangeInput(count > 1 ? `1-${Math.min(count, 2)}` : '1');
        setState('ready');
      } catch {
        setErrorMessage('Could not read PDF page structure. The file may be encrypted or damaged.');
        setState('error');
      }
    }
  };

  const handleSplit = async () => {
    if (files.length === 0) return;
    setState('processing');
    setErrorMessage(null);
    setOutputBlob(null);

    try {
      const bytes = new Uint8Array(await files[0].arrayBuffer());
      const baseName = files[0].name.replace(/\.pdf$/i, '') || 'document';

      if (mode === 'range') {
        const result = await splitPdfByRanges(bytes, rangeInput);
        setOutputBlob(new Blob([new Uint8Array(result.bytes)], { type: 'application/pdf' }));
        setOutputName(`${baseName}-extracted.pdf`);
        setOutputDetail(`${result.pageCount} extracted page${result.pageCount === 1 ? '' : 's'}`);
      } else {
        const pages = await splitPdfAllPages(bytes);
        const zip = new JSZip();
        for (const page of pages) {
          zip.file(`${baseName}-page-${String(page.pageNumber).padStart(3, '0')}.pdf`, page.bytes);
        }
        const zipBlob = await zip.generateAsync({ type: 'blob' });
        setOutputBlob(zipBlob);
        setOutputName(`${baseName}-pages.zip`);
        setOutputDetail(`${pages.length} individual PDFs in ZIP`);
      }

      setState('completed');
      recordToolActivity('split-pdf', 'Split PDF', 'completed');
    } catch (err) {
      setState('error');
      setErrorMessage(err instanceof Error ? err.message : 'Failed to split PDF.');
      recordToolActivity('split-pdf', 'Split PDF', 'failed');
    }
  };

  const handleReset = () => {
    setFiles([]);
    setTotalPages(null);
    setOutputBlob(null);
    setErrorMessage(null);
    setState('idle');
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="application/pdf,.pdf"
        label="Drop a PDF file to split"
        helperText="Single PDF up to 50 MB · Extract custom page ranges or split every page"
        files={files}
        disabled={state === 'processing'}
        onFilesAdded={(added) => void handleFilesAdded(added)}
        onRemoveFile={handleReset}
      />

      {totalPages !== null && (
        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-300 tabular-nums">
            Detected <strong>{totalPages}</strong> page{totalPages === 1 ? '' : 's'} in this PDF.
          </p>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setMode('range')}
              className={`px-3.5 py-2 text-sm font-medium rounded-lg border transition-colors ${
                mode === 'range'
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700'
              }`}
            >
              Extract Page Range
            </button>
            <button
              type="button"
              onClick={() => setMode('all')}
              className={`px-3.5 py-2 text-sm font-medium rounded-lg border transition-colors ${
                mode === 'all'
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700'
              }`}
            >
              Split All Pages into ZIP
            </button>
          </div>

          {mode === 'range' && (
            <div className="max-w-sm">
              <label
                htmlFor="split-range-input"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Pages to extract (e.g., 1-3, 5)
              </label>
              <input
                id="split-range-input"
                type="text"
                value={rangeInput}
                onChange={(e) => setRangeInput(e.target.value)}
                placeholder="1-3, 5"
                className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={files.length === 0 || state === 'processing'}
          onClick={() => void handleSplit()}
          className="w-full sm:w-auto px-5 py-2.5 text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {state === 'processing' ? 'Splitting...' : 'Split PDF'}
        </button>
      </div>

      <ProcessingBanner
        state={state}
        statusMessage="Extracting PDF pages in your browser..."
        errorMessage={errorMessage}
        resultInfo={
          outputBlob
            ? {
                filename: outputName,
                sizeBytes: outputBlob.size,
                detail: outputDetail,
              }
            : null
        }
        onDownload={() => outputBlob && triggerBlobDownload(outputBlob, outputName)}
        onReset={handleReset}
        downloadLabel={mode === 'all' ? 'Download ZIP' : 'Download PDF'}
      />
    </div>
  );
}
