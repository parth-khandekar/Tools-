import { useEffect, useState } from 'react';
import { FileDropzone } from '../../components/tools/FileDropzone.tsx';
import { ProcessingBanner } from '../../components/tools/ProcessingBanner.tsx';
import { useAuth } from '../../context/AuthContext.tsx';
import {
  triggerBlobDownload,
  validateFiles,
  type ProcessingState,
} from '../../utils/fileValidation.ts';
import {
  imageToPdfBytes,
  type PdfOrientationOption,
  type PdfPageSizeOption,
} from './pdfUtils.ts';

const VALIDATION_RULE = {
  allowedExtensions: ['png', 'jpg', 'jpeg'],
  allowedMimeTypes: ['image/png', 'image/jpeg'],
  maxSizeBytes: 25 * 1024 * 1024,
  maxFiles: 30,
};

export default function ImageToPdfTool() {
  const { recordToolActivity } = useAuth();
  const [files, setFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [state, setState] = useState<ProcessingState>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [pageSize, setPageSize] = useState<PdfPageSizeOption>('a4');
  const [orientation, setOrientation] = useState<PdfOrientationOption>('portrait');
  const [marginPt, setMarginPt] = useState<number>(24);
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);

  useEffect(() => {
    const urls = files.map((file) => URL.createObjectURL(file));
    setPreviewUrls(urls);
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [files]);

  const handleFilesAdded = async (incoming: File[]) => {
    setState('validating');
    setErrorMessage(null);
    setOutputBlob(null);

    const { validFiles, errors } = await validateFiles(incoming, VALIDATION_RULE, files.length);
    if (errors.length > 0) {
      setErrorMessage(errors[0]);
    }
    if (validFiles.length > 0) {
      setFiles((prev) => [...prev, ...validFiles]);
      setState('ready');
    } else {
      setState(files.length > 0 ? 'ready' : 'error');
    }
  };

  const handleRemove = (index: number) => {
    const next = files.filter((_, i) => i !== index);
    setFiles(next);
    setOutputBlob(null);
    setErrorMessage(null);
    setState(next.length > 0 ? 'ready' : 'idle');
  };

  const handleMove = (fromIndex: number, toIndex: number) => {
    setFiles((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
    setOutputBlob(null);
  };

  const handleConvert = async () => {
    if (files.length === 0) {
      setErrorMessage('Please select at least one PNG or JPG image first.');
      setState('error');
      return;
    }
    setState('processing');
    setErrorMessage(null);
    setOutputBlob(null);
    try {
      const inputs = await Promise.all(
        files.map(async (f) => ({
          bytes: new Uint8Array(await f.arrayBuffer()),
          mimeType: f.type,
          name: f.name,
        })),
      );
      const pdfBytes = await imageToPdfBytes(inputs, {
        pageSize,
        orientation,
        marginPt,
      });
      const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
      setOutputBlob(blob);
      setState('completed');
      recordToolActivity('image-to-pdf', 'Image to PDF', 'completed');
    } catch (err) {
      setState('error');
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Failed to create PDF. Check that all images are valid PNG or JPG files.',
      );
      recordToolActivity('image-to-pdf', 'Image to PDF', 'failed');
    }
  };

  const handleReset = () => {
    setState('resetting');
    setFiles([]);
    setOutputBlob(null);
    setErrorMessage(null);
    setState('idle');
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="image/png,image/jpeg,.png,.jpg,.jpeg"
        multiple
        allowReorder
        label="Drop JPG or PNG images here"
        helperText="Up to 30 images · Max 25 MB per file · Processed locally"
        files={files}
        disabled={state === 'processing'}
        onFilesAdded={(added) => void handleFilesAdded(added)}
        onRemoveFile={handleRemove}
        onMoveFile={handleMove}
      />

      {previewUrls.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
          {previewUrls.map((url, idx) => (
            <div
              key={url}
              className="aspect-square rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 overflow-hidden relative"
            >
              <img
                src={url}
                alt={`Page ${idx + 1}: ${files[idx]?.name ?? 'Image'}`}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
              <span className="absolute bottom-1 right-1 bg-slate-900/80 text-white text-[11px] font-mono px-1.5 py-0.5 rounded tabular-nums">
                {idx + 1}
              </span>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
        <div>
          <label
            htmlFor="pdf-page-size"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Page Size
          </label>
          <select
            id="pdf-page-size"
            value={pageSize}
            onChange={(e) => setPageSize(e.target.value as PdfPageSizeOption)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
          >
            <option value="a4">A4 (210 × 297 mm)</option>
            <option value="letter">US Letter (8.5 × 11 in)</option>
            <option value="fit">Fit to Image Size</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="pdf-orientation"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Orientation
          </label>
          <select
            id="pdf-orientation"
            disabled={pageSize === 'fit'}
            value={orientation}
            onChange={(e) => setOrientation(e.target.value as PdfOrientationOption)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white disabled:opacity-50"
          >
            <option value="portrait">Portrait</option>
            <option value="landscape">Landscape</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="pdf-margin"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Page Margin
          </label>
          <select
            id="pdf-margin"
            value={marginPt}
            onChange={(e) => setMarginPt(Number(e.target.value))}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
          >
            <option value={0}>No margin (0 pt)</option>
            <option value={24}>Small (24 pt)</option>
            <option value={48}>Standard (48 pt)</option>
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={files.length === 0 || state === 'processing'}
          onClick={() => void handleConvert()}
          className="w-full sm:w-auto px-5 py-2.5 text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 dark:disabled:text-slate-500 disabled:cursor-not-allowed"
        >
          {state === 'processing' ? 'Converting...' : 'Convert to PDF'}
        </button>

        {files.length > 0 && state !== 'completed' && (
          <button
            type="button"
            onClick={handleReset}
            className="w-full sm:w-auto px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            Clear Files
          </button>
        )}
      </div>

      <ProcessingBanner
        state={state}
        statusMessage="Assembling PDF pages in your browser..."
        errorMessage={errorMessage}
        resultInfo={
          outputBlob
            ? {
                filename: 'filerize-images.pdf',
                sizeBytes: outputBlob.size,
                detail: `${files.length} page${files.length === 1 ? '' : 's'}`,
              }
            : null
        }
        onDownload={() => outputBlob && triggerBlobDownload(outputBlob, 'filerize-images.pdf')}
        onReset={handleReset}
        downloadLabel="Download PDF"
      />
    </div>
  );
}
