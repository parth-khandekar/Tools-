import { useEffect, useState } from 'react';
import JSZip from 'jszip';
import { Download } from 'lucide-react';
import { FileDropzone } from '../../components/tools/FileDropzone.tsx';
import { ProcessingBanner } from '../../components/tools/ProcessingBanner.tsx';
import { useAuth } from '../../context/AuthContext.tsx';
import {
  formatBytes,
  triggerBlobDownload,
  validateFiles,
  type ProcessingState,
} from '../../utils/fileValidation.ts';

interface RenderedPageItem {
  pageNumber: number;
  blob: Blob;
  previewUrl: string;
  filename: string;
}

const VALIDATION_RULE = {
  allowedExtensions: ['pdf'],
  allowedMimeTypes: ['application/pdf'],
  maxSizeBytes: 50 * 1024 * 1024,
  maxFiles: 1,
};

export default function PdfToImageTool() {
  const { recordToolActivity } = useAuth();
  const [files, setFiles] = useState<File[]>([]);
  const [format, setFormat] = useState<'png' | 'jpeg'>('png');
  const [scale, setScale] = useState<number>(1.5);
  const [state, setState] = useState<ProcessingState>('idle');
  const [progressMsg, setProgressMsg] = useState('Loading PDF renderer...');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [renderedPages, setRenderedPages] = useState<RenderedPageItem[]>([]);
  const [zipBlob, setZipBlob] = useState<Blob | null>(null);

  useEffect(() => {
    return () => {
      renderedPages.forEach((p) => URL.revokeObjectURL(p.previewUrl));
    };
  }, [renderedPages]);

  const clearRendered = () => {
    renderedPages.forEach((p) => URL.revokeObjectURL(p.previewUrl));
    setRenderedPages([]);
    setZipBlob(null);
  };

  const handleFilesAdded = async (incoming: File[]) => {
    setState('validating');
    setErrorMessage(null);
    clearRendered();

    const { validFiles, errors } = await validateFiles(incoming.slice(0, 1), VALIDATION_RULE, 0);
    if (errors.length > 0) {
      setErrorMessage(errors[0]);
      setState('error');
      return;
    }
    if (validFiles.length > 0) {
      setFiles([validFiles[0]]);
      setState('ready');
    }
  };

  const handleRender = async () => {
    if (files.length === 0) return;
    setState('processing');
    setErrorMessage(null);
    clearRendered();

    try {
      setProgressMsg('Loading PDF engine...');
      const [pdfjsLib, workerModule] = await Promise.all([
        import('pdfjs-dist'),
        import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
      ]);
      pdfjsLib.GlobalWorkerOptions.workerSrc = workerModule.default;

      const buffer = await files[0].arrayBuffer();
      const loadingTask = pdfjsLib.getDocument({ data: buffer });
      const pdf = await loadingTask.promise;

      const maxPages = Math.min(pdf.numPages, 25);
      if (pdf.numPages > 25) {
        setProgressMsg(`Rendering first 25 of ${pdf.numPages} pages...`);
      }

      const baseName = files[0].name.replace(/\.pdf$/i, '') || 'page';
      const ext = format === 'png' ? 'png' : 'jpg';
      const mime = format === 'png' ? 'image/png' : 'image/jpeg';
      const items: RenderedPageItem[] = [];
      const zip = new JSZip();

      for (let pageNum = 1; pageNum <= maxPages; pageNum += 1) {
        setProgressMsg(`Rendering page ${pageNum} of ${maxPages}...`);
        const page = await pdf.getPage(pageNum);
        const viewport = page.getViewport({ scale });
        const canvas = document.createElement('canvas');
        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas rendering context unavailable.');

        if (format === 'jpeg') {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        await page.render({ canvasContext: ctx, viewport, canvas }).promise;

        const blob = await new Promise<Blob>((resolve, reject) => {
          canvas.toBlob(
            (b) => (b ? resolve(b) : reject(new Error('Failed to encode rendered page.'))),
            mime,
            0.9,
          );
        });

        const filename = `${baseName}-page-${String(pageNum).padStart(2, '0')}.${ext}`;
        const previewUrl = URL.createObjectURL(blob);
        items.push({ pageNumber: pageNum, blob, previewUrl, filename });
        zip.file(filename, blob);
      }

      const archive = await zip.generateAsync({ type: 'blob' });
      setRenderedPages(items);
      setZipBlob(archive);
      setState('completed');
      recordToolActivity('pdf-to-image', 'PDF to PNG / JPG', 'completed');
    } catch (err) {
      setState('error');
      setErrorMessage(
        err instanceof Error ? err.message : 'Failed to render PDF pages in browser.',
      );
      recordToolActivity('pdf-to-image', 'PDF to PNG / JPG', 'failed');
    }
  };

  const handleReset = () => {
    clearRendered();
    setFiles([]);
    setErrorMessage(null);
    setState('idle');
  };

  const zipName = files[0]
    ? `${files[0].name.replace(/\.pdf$/i, '')}-images.zip`
    : 'pdf-images.zip';

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="application/pdf,.pdf"
        label="Drop a PDF file to render as images"
        helperText="Max 50 MB · Exports up to 25 pages as PNG or JPG"
        files={files}
        disabled={state === 'processing'}
        onFilesAdded={(added) => void handleFilesAdded(added)}
        onRemoveFile={handleReset}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="pdf-img-format"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Output Format
          </label>
          <select
            id="pdf-img-format"
            value={format}
            onChange={(e) => setFormat(e.target.value as 'png' | 'jpeg')}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
          >
            <option value="png">PNG (Lossless &amp; crisp text)</option>
            <option value="jpeg">JPG (Smaller file size)</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="pdf-img-scale"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Resolution Scale
          </label>
          <select
            id="pdf-img-scale"
            value={scale}
            onChange={(e) => setScale(Number(e.target.value))}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
          >
            <option value={1}>1x (Standard screen)</option>
            <option value={1.5}>1.5x (Balanced)</option>
            <option value={2}>2x (High resolution)</option>
          </select>
        </div>
      </div>

      <button
        type="button"
        disabled={files.length === 0 || state === 'processing'}
        onClick={() => void handleRender()}
        className="w-full sm:w-auto px-5 py-2.5 text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {state === 'processing' ? 'Rendering...' : 'Render Pages'}
      </button>

      <ProcessingBanner
        state={state}
        statusMessage={progressMsg}
        errorMessage={errorMessage}
        resultInfo={
          zipBlob
            ? {
                filename: zipName,
                sizeBytes: zipBlob.size,
                detail: `${renderedPages.length} rendered page${renderedPages.length === 1 ? '' : 's'}`,
              }
            : null
        }
        onDownload={() => zipBlob && triggerBlobDownload(zipBlob, zipName)}
        onReset={handleReset}
        downloadLabel="Download All (ZIP)"
      />

      {renderedPages.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
          {renderedPages.map((item) => (
            <div
              key={item.pageNumber}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 overflow-hidden flex flex-col"
            >
              <div className="aspect-[3/4] bg-white dark:bg-slate-900 overflow-hidden flex items-center justify-center p-2">
                <img
                  src={item.previewUrl}
                  alt={`Rendered page ${item.pageNumber}`}
                  loading="lazy"
                  decoding="async"
                  className="max-w-full max-h-full object-contain"
                />
              </div>
              <div className="px-3.5 py-2.5 flex items-center justify-between gap-2 border-t border-slate-200 dark:border-slate-800">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-900 dark:text-white truncate">
                    Page {item.pageNumber}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    {formatBytes(item.blob.size)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => triggerBlobDownload(item.blob, item.filename)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  Save
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
