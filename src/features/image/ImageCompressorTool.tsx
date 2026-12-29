import { useEffect, useState } from 'react';
import imageCompression from 'browser-image-compression';
import { FileDropzone } from '../../components/tools/FileDropzone.tsx';
import { ProcessingBanner } from '../../components/tools/ProcessingBanner.tsx';
import { useAuth } from '../../context/AuthContext.tsx';
import {
  formatBytes,
  triggerBlobDownload,
  validateFiles,
  type ProcessingState,
} from '../../utils/fileValidation.ts';
import { mimeToExtension } from './imageCanvasUtils.ts';

const VALIDATION_RULE = {
  allowedExtensions: ['png', 'jpg', 'jpeg', 'webp'],
  allowedMimeTypes: ['image/png', 'image/jpeg', 'image/webp'],
  maxSizeBytes: 25 * 1024 * 1024,
  maxFiles: 1,
};

export default function ImageCompressorTool() {
  const { recordToolActivity } = useAuth();
  const [files, setFiles] = useState<File[]>([]);
  const [quality, setQuality] = useState<number>(80);
  const [maxDimension, setMaxDimension] = useState<number>(1920);
  const [outputMime, setOutputMime] = useState<'auto' | 'image/jpeg' | 'image/webp' | 'image/png'>('auto');
  const [state, setState] = useState<ProcessingState>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [outputFilename, setOutputFilename] = useState('compressed-image.jpg');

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
      setFiles([validFiles[0]]);
      setState('ready');
    }
  };

  const handleCompress = async () => {
    if (files.length === 0) return;
    const source = files[0];
    setState('processing');
    setErrorMessage(null);

    try {
      const targetMime =
        outputMime === 'auto'
          ? (source.type as 'image/jpeg' | 'image/png' | 'image/webp') || 'image/jpeg'
          : outputMime;

      const compressed = await imageCompression(source, {
        initialQuality: quality / 100,
        maxWidthOrHeight: maxDimension > 0 ? maxDimension : undefined,
        fileType: targetMime,
        useWebWorker: true,
      });

      const base = source.name.replace(/\.[^.]+$/, '') || 'image';
      const ext = mimeToExtension(targetMime);
      const nextUrl = URL.createObjectURL(compressed);
      if (outputUrl) URL.revokeObjectURL(outputUrl);

      setOutputBlob(compressed);
      setOutputUrl(nextUrl);
      setOutputFilename(`${base}-compressed.${ext}`);
      setState('completed');
      recordToolActivity('image-compressor', 'Image Compressor', 'completed');
    } catch (err) {
      setState('error');
      setErrorMessage(
        err instanceof Error ? err.message : 'Failed to compress image in browser.',
      );
      recordToolActivity('image-compressor', 'Image Compressor', 'failed');
    }
  };

  const handleReset = () => {
    if (outputUrl) URL.revokeObjectURL(outputUrl);
    setOutputUrl(null);
    setOutputBlob(null);
    setFiles([]);
    setErrorMessage(null);
    setState('idle');
  };

  const sourceSize = files[0]?.size ?? 0;
  const savingsPct =
    outputBlob && sourceSize > 0
      ? Math.round(((sourceSize - outputBlob.size) / sourceSize) * 100)
      : 0;

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp"
        label="Drop a PNG, JPG, or WebP image to compress"
        helperText="Max 25 MB · Adjust quality and max dimensions locally"
        files={files}
        disabled={state === 'processing'}
        onFilesAdded={(added) => void handleFilesAdded(added)}
        onRemoveFile={handleReset}
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label
            htmlFor="compress-quality"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 tabular-nums"
          >
            Quality ({quality}%)
          </label>
          <input
            id="compress-quality"
            type="range"
            min={20}
            max={95}
            step={5}
            value={quality}
            onChange={(e) => setQuality(Number(e.target.value))}
            className="w-full accent-blue-600"
          />
        </div>

        <div>
          <label
            htmlFor="compress-dim"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Max Width / Height
          </label>
          <select
            id="compress-dim"
            value={maxDimension}
            onChange={(e) => setMaxDimension(Number(e.target.value))}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
          >
            <option value={0}>Keep original dimensions</option>
            <option value={1920}>1920 px (Full HD)</option>
            <option value={1280}>1280 px (Web)</option>
            <option value={800}>800 px (Compact)</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="compress-format"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Output Format
          </label>
          <select
            id="compress-format"
            value={outputMime}
            onChange={(e) =>
              setOutputMime(
                e.target.value as 'auto' | 'image/jpeg' | 'image/webp' | 'image/png',
              )
            }
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
          >
            <option value="auto">Same as input</option>
            <option value="image/webp">WebP (Smallest)</option>
            <option value="image/jpeg">JPG</option>
            <option value="image/png">PNG</option>
          </select>
        </div>
      </div>

      <button
        type="button"
        disabled={files.length === 0 || state === 'processing'}
        onClick={() => void handleCompress()}
        className="w-full sm:w-auto px-5 py-2.5 text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {state === 'processing' ? 'Compressing...' : 'Compress Image'}
      </button>

      <ProcessingBanner
        state={state}
        statusMessage="Optimizing image in your browser..."
        errorMessage={errorMessage}
        resultInfo={
          outputBlob
            ? {
                filename: outputFilename,
                sizeBytes: outputBlob.size,
                detail:
                  savingsPct >= 0
                    ? `${savingsPct}% smaller (was ${formatBytes(sourceSize)})`
                    : `Output size (was ${formatBytes(sourceSize)})`,
              }
            : null
        }
        onDownload={() => outputBlob && triggerBlobDownload(outputBlob, outputFilename)}
        onReset={handleReset}
        downloadLabel="Download Compressed Image"
      />

      {outputUrl && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 p-4 flex justify-center">
          <img
            src={outputUrl}
            alt="Compressed preview"
            loading="lazy"
            decoding="async"
            className="max-h-72 rounded-lg object-contain"
          />
        </div>
      )}
    </div>
  );
}
