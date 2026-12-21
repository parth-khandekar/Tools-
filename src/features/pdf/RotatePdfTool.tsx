import { useState } from 'react';
import { FileDropzone } from '../../components/tools/FileDropzone.tsx';
import { ProcessingBanner } from '../../components/tools/ProcessingBanner.tsx';
import { useAuth } from '../../context/AuthContext.tsx';
import {
  triggerBlobDownload,
  validateFiles,
  type ProcessingState,
} from '../../utils/fileValidation.ts';
import { getPdfPageCount, rotatePdfBytes } from './pdfUtils.ts';

const VALIDATION_RULE = {
  allowedExtensions: ['pdf'],
  allowedMimeTypes: ['application/pdf'],
  maxSizeBytes: 50 * 1024 * 1024,
  maxFiles: 1,
};

export default function RotatePdfTool() {
  const { recordToolActivity } = useAuth();
  const [files, setFiles] = useState<File[]>([]);
  const [totalPages, setTotalPages] = useState<number | null>(null);
  const [angle, setAngle] = useState<90 | 180 | 270>(90);
  const [scope, setScope] = useState<'all' | 'specific'>('all');
  const [pageRange, setPageRange] = useState('1');
  const [state, setState] = useState<ProcessingState>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const [rotatedCount, setRotatedCount] = useState(0);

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
        setState('ready');
      } catch {
        setErrorMessage('Could not read PDF file. It may be encrypted or corrupted.');
        setState('error');
      }
    }
  };

  const handleRotate = async () => {
    if (files.length === 0) return;
    setState('processing');
    setErrorMessage(null);
    setOutputBlob(null);
    try {
      const bytes = new Uint8Array(await files[0].arrayBuffer());
      const res = await rotatePdfBytes(
        bytes,
        angle,
        scope === 'specific' ? pageRange : undefined,
      );
      setRotatedCount(res.rotatedCount);
      setOutputBlob(new Blob([new Uint8Array(res.bytes)], { type: 'application/pdf' }));
      setState('completed');
      recordToolActivity('rotate-pdf', 'Rotate PDF', 'completed');
    } catch (err) {
      setState('error');
      setErrorMessage(err instanceof Error ? err.message : 'Failed to rotate PDF.');
      recordToolActivity('rotate-pdf', 'Rotate PDF', 'failed');
    }
  };

  const handleReset = () => {
    setFiles([]);
    setTotalPages(null);
    setOutputBlob(null);
    setErrorMessage(null);
    setState('idle');
  };

  const outputFilename = files[0]
    ? `${files[0].name.replace(/\.pdf$/i, '')}-rotated.pdf`
    : 'rotated.pdf';

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="application/pdf,.pdf"
        label="Drop a PDF file to rotate"
        helperText="Single PDF up to 50 MB · Rotate all pages or selected page ranges"
        files={files}
        disabled={state === 'processing'}
        onFilesAdded={(added) => void handleFilesAdded(added)}
        onRemoveFile={handleReset}
      />

      {totalPages !== null && (
        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-300 tabular-nums">
            Document has <strong>{totalPages}</strong> page{totalPages === 1 ? '' : 's'}.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="rotate-angle"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Rotation Angle
              </label>
              <select
                id="rotate-angle"
                value={angle}
                onChange={(e) => setAngle(Number(e.target.value) as 90 | 180 | 270)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              >
                <option value={90}>90° Clockwise</option>
                <option value={180}>180° (Upside Down)</option>
                <option value={270}>270° (90° Counter-Clockwise)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="rotate-scope"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Pages to Rotate
              </label>
              <select
                id="rotate-scope"
                value={scope}
                onChange={(e) => setScope(e.target.value as 'all' | 'specific')}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              >
                <option value="all">All Pages</option>
                <option value="specific">Specific Pages</option>
              </select>
            </div>
          </div>

          {scope === 'specific' && (
            <div className="max-w-sm">
              <label
                htmlFor="rotate-pages-input"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Page numbers (e.g., 1, 3-4)
              </label>
              <input
                id="rotate-pages-input"
                type="text"
                value={pageRange}
                onChange={(e) => setPageRange(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
          )}
        </div>
      )}

      <button
        type="button"
        disabled={files.length === 0 || state === 'processing'}
        onClick={() => void handleRotate()}
        className="w-full sm:w-auto px-5 py-2.5 text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {state === 'processing' ? 'Rotating...' : 'Rotate PDF'}
      </button>

      <ProcessingBanner
        state={state}
        statusMessage="Updating page orientation in your browser..."
        errorMessage={errorMessage}
        resultInfo={
          outputBlob
            ? {
                filename: outputFilename,
                sizeBytes: outputBlob.size,
                detail: `${rotatedCount} page${rotatedCount === 1 ? '' : 's'} rotated ${angle}°`,
              }
            : null
        }
        onDownload={() => outputBlob && triggerBlobDownload(outputBlob, outputFilename)}
        onReset={handleReset}
        downloadLabel="Download Rotated PDF"
      />
    </div>
  );
}
