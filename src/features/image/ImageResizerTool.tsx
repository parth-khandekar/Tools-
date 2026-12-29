import { useEffect, useState } from 'react';
import { FileDropzone } from '../../components/tools/FileDropzone.tsx';
import { ProcessingBanner } from '../../components/tools/ProcessingBanner.tsx';
import { useAuth } from '../../context/AuthContext.tsx';
import {
  triggerBlobDownload,
  validateFiles,
  type ProcessingState,
} from '../../utils/fileValidation.ts';
import { canvasToBlob, loadImageElement, mimeToExtension } from './imageCanvasUtils.ts';

const VALIDATION_RULE = {
  allowedExtensions: ['png', 'jpg', 'jpeg', 'webp'],
  allowedMimeTypes: ['image/png', 'image/jpeg', 'image/webp'],
  maxSizeBytes: 25 * 1024 * 1024,
  maxFiles: 1,
};

export default function ImageResizerTool() {
  const { recordToolActivity } = useAuth();
  const [files, setFiles] = useState<File[]>([]);
  const [origSize, setOrigSize] = useState<{ w: number; h: number } | null>(null);
  const [width, setWidth] = useState<number>(800);
  const [height, setHeight] = useState<number>(600);
  const [lockRatio, setLockRatio] = useState(true);
  const [state, setState] = useState<ProcessingState>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [outputName, setOutputName] = useState('resized-image.png');

  useEffect(() => {
    return () => {
      if (outputUrl) URL.revokeObjectURL(outputUrl);
    };
  }, [outputUrl]);

  const handleFilesAdded = async (incoming: File[]) => {
    setState('validating');
    setErrorMessage(null);
    if (outputUrl) URL.revokeObjectURL(outputUrl);
    setOutputUrl(null);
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
        const loaded = await loadImageElement(file);
        URL.revokeObjectURL(loaded.objectUrl);
        setFiles([file]);
        setOrigSize({ w: loaded.width, h: loaded.height });
        setWidth(loaded.width);
        setHeight(loaded.height);
        setState('ready');
      } catch (err) {
        setErrorMessage(err instanceof Error ? err.message : 'Unable to read image.');
        setState('error');
      }
    }
  };

  const handleWidthChange = (nextW: number) => {
    const clamped = Math.max(1, Math.min(8000, Math.round(nextW || 1)));
    setWidth(clamped);
    if (lockRatio && origSize) {
      setHeight(Math.max(1, Math.round((clamped * origSize.h) / origSize.w)));
    }
  };

  const handleHeightChange = (nextH: number) => {
    const clamped = Math.max(1, Math.min(8000, Math.round(nextH || 1)));
    setHeight(clamped);
    if (lockRatio && origSize) {
      setWidth(Math.max(1, Math.round((clamped * origSize.w) / origSize.h)));
    }
  };

  const handleResize = async () => {
    if (files.length === 0) return;
    setState('processing');
    setErrorMessage(null);

    try {
      const file = files[0];
      const loaded = await loadImageElement(file);
      try {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas context unavailable.');
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(loaded.image, 0, 0, width, height);

        const mime =
          file.type === 'image/png' || file.type === 'image/webp' || file.type === 'image/jpeg'
            ? file.type
            : 'image/png';
        const blob = await canvasToBlob(canvas, mime, 0.92);
        const base = file.name.replace(/\.[^.]+$/, '') || 'image';
        const name = `${base}-${width}x${height}.${mimeToExtension(mime)}`;

        const nextUrl = URL.createObjectURL(blob);
        if (outputUrl) URL.revokeObjectURL(outputUrl);
        setOutputUrl(nextUrl);
        setOutputBlob(blob);
        setOutputName(name);
        setState('completed');
        recordToolActivity('image-resizer', 'Image Resizer', 'completed');
      } finally {
        URL.revokeObjectURL(loaded.objectUrl);
      }
    } catch (err) {
      setState('error');
      setErrorMessage(err instanceof Error ? err.message : 'Failed to resize image.');
      recordToolActivity('image-resizer', 'Image Resizer', 'failed');
    }
  };

  const handleReset = () => {
    if (outputUrl) URL.revokeObjectURL(outputUrl);
    setOutputUrl(null);
    setOutputBlob(null);
    setFiles([]);
    setOrigSize(null);
    setErrorMessage(null);
    setState('idle');
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp"
        label="Drop an image to resize"
        helperText="PNG, JPG, or WebP · Max 25 MB · Output up to 8000 × 8000 px"
        files={files}
        disabled={state === 'processing'}
        onFilesAdded={(added) => void handleFilesAdded(added)}
        onRemoveFile={handleReset}
      />

      {origSize && (
        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-300 tabular-nums">
            Original dimensions: <strong>{origSize.w} × {origSize.h} px</strong>
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div>
              <label
                htmlFor="resize-width"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Width (px)
              </label>
              <input
                id="resize-width"
                type="number"
                min={1}
                max={8000}
                value={width}
                onChange={(e) => handleWidthChange(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="resize-height"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Height (px)
              </label>
              <input
                id="resize-height"
                type="number"
                min={1}
                max={8000}
                value={height}
                onChange={(e) => handleHeightChange(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <label className="inline-flex items-center gap-2 py-2.5 text-sm text-slate-700 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={lockRatio}
                onChange={(e) => setLockRatio(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              Lock Aspect Ratio
            </label>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { label: '50%', w: Math.max(1, Math.round(origSize.w * 0.5)) },
              { label: '1280px wide', w: 1280 },
              { label: '1080px wide', w: 1080 },
              { label: '800px wide', w: 800 },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => handleWidthChange(preset.w)}
                className="px-3 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <button
        type="button"
        disabled={files.length === 0 || state === 'processing'}
        onClick={() => void handleResize()}
        className="w-full sm:w-auto px-5 py-2.5 text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {state === 'processing' ? 'Resizing...' : 'Resize Image'}
      </button>

      <ProcessingBanner
        state={state}
        statusMessage="Resizing image in your browser..."
        errorMessage={errorMessage}
        resultInfo={
          outputBlob
            ? {
                filename: outputName,
                sizeBytes: outputBlob.size,
                detail: `${width} × ${height} px`,
              }
            : null
        }
        onDownload={() => outputBlob && triggerBlobDownload(outputBlob, outputName)}
        onReset={handleReset}
        downloadLabel="Download Resized Image"
      />

      {outputUrl && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 p-4 flex justify-center">
          <img
            src={outputUrl}
            alt="Resized image preview"
            loading="lazy"
            decoding="async"
            className="max-h-72 rounded-lg object-contain"
          />
        </div>
      )}
    </div>
  );
}
