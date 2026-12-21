import { useState } from 'react';
import { FileDropzone } from '../../components/tools/FileDropzone.tsx';
import { ProcessingBanner } from '../../components/tools/ProcessingBanner.tsx';
import { useAuth } from '../../context/AuthContext.tsx';
import {
  triggerBlobDownload,
  validateFiles,
  type ProcessingState,
} from '../../utils/fileValidation.ts';
import { getPdfPageCount, mergePdfBytes } from './pdfUtils.ts';

const VALIDATION_RULE = {
  allowedExtensions: ['pdf'],
  allowedMimeTypes: ['application/pdf'],
  maxSizeBytes: 50 * 1024 * 1024,
  maxFiles: 20,
};

export default function MergePdfTool() {
  const { recordToolActivity } = useAuth();
  const [files, setFiles] = useState<File[]>([]);
  const [state, setState] = useState<ProcessingState>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const [mergedPages, setMergedPages] = useState<number>(0);

  const handleFilesAdded = async (incoming: File[]) => {
    setState('validating');
    setErrorMessage(null);
    setOutputBlob(null);
    const { validFiles, errors } = await validateFiles(incoming, VALIDATION_RULE, files.length);
    if (errors.length > 0) setErrorMessage(errors[0]);

    if (validFiles.length > 0) {
      const next = [...files, ...validFiles];
      setFiles(next);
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

  const handleMerge = async () => {
    if (files.length < 2) {
      setErrorMessage('Add at least two PDF files to merge them together.');
      setState('error');
      return;
    }
    setState('processing');
    setErrorMessage(null);
    setOutputBlob(null);
    try {
      const buffers = await Promise.all(
        files.map(async (f) => new Uint8Array(await f.arrayBuffer())),
      );
      const merged = await mergePdfBytes(buffers);
      const totalPages = await getPdfPageCount(merged);
      setMergedPages(totalPages);
      setOutputBlob(new Blob([new Uint8Array(merged)], { type: 'application/pdf' }));
      setState('completed');
      recordToolActivity('merge-pdf', 'Merge PDF', 'completed');
    } catch (err) {
      setState('error');
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Could not merge these PDFs. Make sure none of the files are password-protected or damaged.',
      );
      recordToolActivity('merge-pdf', 'Merge PDF', 'failed');
    }
  };

  const handleReset = () => {
    setState('resetting');
    setFiles([]);
    setOutputBlob(null);
    setErrorMessage(null);
    setMergedPages(0);
    setState('idle');
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="application/pdf,.pdf"
        multiple
        allowReorder
        label="Drop two or more PDF files here"
        helperText="Up to 20 PDFs · Max 50 MB each · Reorder before merging"
        files={files}
        disabled={state === 'processing'}
        onFilesAdded={(added) => void handleFilesAdded(added)}
        onRemoveFile={handleRemove}
        onMoveFile={handleMove}
      />

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={files.length < 2 || state === 'processing'}
          onClick={() => void handleMerge()}
          className="w-full sm:w-auto px-5 py-2.5 text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {state === 'processing' ? 'Merging...' : 'Merge PDFs'}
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
        statusMessage="Copying PDF pages into one document..."
        errorMessage={errorMessage}
        resultInfo={
          outputBlob
            ? {
                filename: 'merged-document.pdf',
                sizeBytes: outputBlob.size,
                detail: `${mergedPages} total pages from ${files.length} files`,
              }
            : null
        }
        onDownload={() => outputBlob && triggerBlobDownload(outputBlob, 'merged-document.pdf')}
        onReset={handleReset}
        downloadLabel="Download Merged PDF"
      />
    </div>
  );
}
