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
  allowedExtensions: ['png', 'jpg', 'jpeg', 'webp', 'gif'],
  allowedMimeTypes: ['image/png', 'image/jpeg', 'image/webp', 'image/gif'],
  maxSizeBytes: 25 * 1024 * 1024,
  maxFiles: 1,
};

export default function ImageConverterTool() {
  const { recordToolActivity } = useAuth();
  const [files, setFiles] = useState<File[]>([]);
  const [targetMime, setTargetMime] = useState<'image/png' | 'image/jpeg' | 'image/webp'>('image/webp');
  const [quality, setQuality] = useState(90);
  const [bgColor, setBgColor] = useState('#ffffff');
  const [state, setState] = useState<ProcessingState>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [outputName, setOutputName] = useState('converted.webp');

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

  const handleConvert = async () => {
    if (files.length === 0) return;
    setState('processing');
    setErrorMessage(null);

    try {
      const file = files[0];
      const loaded = await loadImageElement(file);
      try {
        const canvas = document.createElement('canvas');
        canvas.width = loaded.width;
        canvas.height = loaded.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas context unavailable.');

        if (targetMime === 'image/jpeg') {
          ctx.fillStyle = bgColor;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.drawImage(loaded.image, 0, 0);

        const blob = await canvasToBlob(canvas, targetMime, quality / 100);
        const base = file.name.replace(/\.[^.]+$/, '') || 'image';
        const ext = mimeToExtension(targetMime);
        const name = `${base}.${ext}`;

        const nextUrl = URL.createObjectURL(blob);
        if (outputUrl) URL.revokeObjectURL(outputUrl);
        setOutputUrl(nextUrl);
        setOutputBlob(blob);
        setOutputName(name);
        setState('completed');
        recordToolActivity('image-converter', 'Image Converter', 'completed');
      } finally {
        URL.revokeObjectURL(loaded.objectUrl);
      }
    } catch (err) {
      setState('error');
      setErrorMessage(err instanceof Error ? err.message : 'Failed to convert image.');
      recordToolActivity('image-converter', 'Image Converter', 'failed');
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

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="image/png,image/jpeg,image/webp,image/gif,.png,.jpg,.jpeg,.webp,.gif"
        label="Drop an image to convert format"
        helperText="Supports PNG, JPG, WebP, and static GIF frames · Max 25 MB"
        files={files}
        disabled={state === 'processing'}
        onFilesAdded={(added) => void handleFilesAdded(added)}
        onRemoveFile={handleReset}
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label
            htmlFor="convert-format"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Target Format
          </label>
          <select
            id="convert-format"
            value={targetMime}
            onChange={(e) =>
              setTargetMime(e.target.value as 'image/png' | 'image/jpeg' | 'image/webp')
            }
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
          >
            <option value="image/webp">WebP</option>
            <option value="image/png">PNG (Lossless)</option>
            <option value="image/jpeg">JPG / JPEG</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="convert-quality"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 tabular-nums"
          >
            Quality ({targetMime === 'image/png' ? 'Lossless' : `${quality}%`})
          </label>
          <input
            id="convert-quality"
            type="range"
            min={30}
            max={100}
            step={5}
            disabled={targetMime === 'image/png'}
            value={quality}
            onChange={(e) => setQuality(Number(e.target.value))}
            className="w-full accent-blue-600 disabled:opacity-40"
          />
        </div>

        <div>
          <label
            htmlFor="convert-bg"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            JPG Background Fill
          </label>
          <div className="flex items-center gap-2">
            <input
              id="convert-bg"
              type="color"
              disabled={targetMime !== 'image/jpeg'}
              value={bgColor}
              onChange={(e) => setBgColor(e.target.value)}
              className="w-10 h-9 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 disabled:opacity-40"
            />
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
              {targetMime === 'image/jpeg' ? bgColor : 'Alpha kept'}
            </span>
          </div>
        </div>
      </div>

      <button
        type="button"
        disabled={files.length === 0 || state === 'processing'}
        onClick={() => void handleConvert()}
        className="w-full sm:w-auto px-5 py-2.5 text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {state === 'processing' ? 'Converting...' : 'Convert Image'}
      </button>

      <ProcessingBanner
        state={state}
        statusMessage="Converting image format in your browser..."
        errorMessage={errorMessage}
        resultInfo={
          outputBlob
            ? {
                filename: outputName,
                sizeBytes: outputBlob.size,
                detail: targetMime.replace('image/', '').toUpperCase(),
              }
            : null
        }
        onDownload={() => outputBlob && triggerBlobDownload(outputBlob, outputName)}
        onReset={handleReset}
        downloadLabel="Download Converted Image"
      />

      {outputUrl && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 p-4 flex justify-center">
          <img
            src={outputUrl}
            alt="Converted image preview"
            loading="lazy"
            decoding="async"
            className="max-h-72 rounded-lg object-contain"
          />
        </div>
      )}
    </div>
  );
}
