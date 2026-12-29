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

type AspectPreset = 'free' | '1:1' | '4:3' | '16:9';

const VALIDATION_RULE = {
  allowedExtensions: ['png', 'jpg', 'jpeg', 'webp'],
  allowedMimeTypes: ['image/png', 'image/jpeg', 'image/webp'],
  maxSizeBytes: 25 * 1024 * 1024,
  maxFiles: 1,
};

export default function ImageCropperTool() {
  const { recordToolActivity } = useAuth();
  const [files, setFiles] = useState<File[]>([]);
  const [sourceUrl, setSourceUrl] = useState<string | null>(null);
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null);
  const [aspect, setAspect] = useState<AspectPreset>('free');

  // Crop region in percentages (0-100) for intuitive responsive UI
  const [cropX, setCropX] = useState(10);
  const [cropY, setCropY] = useState(10);
  const [cropW, setCropW] = useState(80);
  const [cropH, setCropH] = useState(80);

  const [state, setState] = useState<ProcessingState>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [outputName, setOutputName] = useState('cropped.png');

  useEffect(() => {
    return () => {
      if (sourceUrl) URL.revokeObjectURL(sourceUrl);
      if (outputUrl) URL.revokeObjectURL(outputUrl);
    };
  }, [sourceUrl, outputUrl]);

  const applyAspectPreset = (nextAspect: AspectPreset, naturalW: number, naturalH: number) => {
    setAspect(nextAspect);
    if (nextAspect === 'free') {
      setCropX(10);
      setCropY(10);
      setCropW(80);
      setCropH(80);
      return;
    }
    const [rw, rh] =
      nextAspect === '1:1' ? [1, 1] : nextAspect === '4:3' ? [4, 3] : [16, 9];
    const targetRatio = rw / rh;
    const imgRatio = naturalW / naturalH;

    let pctW = 80;
    let pctH = Math.round((pctW * imgRatio) / targetRatio);
    if (pctH > 90) {
      pctH = 80;
      pctW = Math.round((pctH * targetRatio) / imgRatio);
    }
    pctW = Math.max(10, Math.min(100, pctW));
    pctH = Math.max(10, Math.min(100, pctH));
    setCropW(pctW);
    setCropH(pctH);
    setCropX(Math.floor((100 - pctW) / 2));
    setCropY(Math.floor((100 - pctH) / 2));
  };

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
        if (sourceUrl) URL.revokeObjectURL(sourceUrl);
        setSourceUrl(loaded.objectUrl);
        setDims({ w: loaded.width, h: loaded.height });
        setFiles([file]);
        applyAspectPreset('free', loaded.width, loaded.height);
        setState('ready');
      } catch (err) {
        setErrorMessage(err instanceof Error ? err.message : 'Unable to read image.');
        setState('error');
      }
    }
  };

  const handleCrop = async () => {
    if (files.length === 0 || !dims) return;
    setState('processing');
    setErrorMessage(null);

    try {
      const file = files[0];
      const loaded = await loadImageElement(file);
      try {
        const sx = Math.round((cropX / 100) * loaded.width);
        const sy = Math.round((cropY / 100) * loaded.height);
        const sw = Math.max(1, Math.round((cropW / 100) * loaded.width));
        const sh = Math.max(1, Math.round((cropH / 100) * loaded.height));

        const canvas = document.createElement('canvas');
        canvas.width = sw;
        canvas.height = sh;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas context unavailable.');
        ctx.drawImage(loaded.image, sx, sy, sw, sh, 0, 0, sw, sh);

        const mime =
          file.type === 'image/png' || file.type === 'image/webp' || file.type === 'image/jpeg'
            ? file.type
            : 'image/png';
        const blob = await canvasToBlob(canvas, mime, 0.92);
        const base = file.name.replace(/\.[^.]+$/, '') || 'image';
        const name = `${base}-cropped-${sw}x${sh}.${mimeToExtension(mime)}`;

        const nextUrl = URL.createObjectURL(blob);
        if (outputUrl) URL.revokeObjectURL(outputUrl);
        setOutputUrl(nextUrl);
        setOutputBlob(blob);
        setOutputName(name);
        setState('completed');
        recordToolActivity('image-cropper', 'Image Cropper', 'completed');
      } finally {
        URL.revokeObjectURL(loaded.objectUrl);
      }
    } catch (err) {
      setState('error');
      setErrorMessage(err instanceof Error ? err.message : 'Failed to crop image.');
      recordToolActivity('image-cropper', 'Image Cropper', 'failed');
    }
  };

  const handleReset = () => {
    if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    if (outputUrl) URL.revokeObjectURL(outputUrl);
    setSourceUrl(null);
    setOutputUrl(null);
    setOutputBlob(null);
    setDims(null);
    setFiles([]);
    setErrorMessage(null);
    setState('idle');
  };

  const pixelPreview = dims
    ? `${Math.max(1, Math.round((cropW / 100) * dims.w))} × ${Math.max(
        1,
        Math.round((cropH / 100) * dims.h),
      )} px`
    : '';

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp"
        label="Drop an image to crop"
        helperText="PNG, JPG, or WebP · Max 25 MB · Exports at full source pixel resolution"
        files={files}
        disabled={state === 'processing'}
        onFilesAdded={(added) => void handleFilesAdded(added)}
        onRemoveFile={handleReset}
      />

      {sourceUrl && dims && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {(['free', '1:1', '4:3', '16:9'] as AspectPreset[]).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => applyAspectPreset(preset, dims.w, dims.h)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                    aspect === preset
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  {preset === 'free' ? 'Freeform' : preset}
                </button>
              ))}
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
              Output: {pixelPreview}
            </span>
          </div>

          <div className="flex justify-center bg-slate-100 dark:bg-slate-800/60 rounded-xl p-4 border border-slate-200 dark:border-slate-800">
            <div className="relative inline-block max-w-full overflow-hidden">
              <img
                src={sourceUrl}
                alt="Crop area preview"
                className="max-h-80 w-auto block select-none"
              />
              <div
                aria-hidden="true"
                className="absolute border-2 border-blue-500 bg-blue-500/15 pointer-events-none"
                style={{
                  left: `${cropX}%`,
                  top: `${cropY}%`,
                  width: `${cropW}%`,
                  height: `${cropH}%`,
                  boxShadow: '0 0 0 9999px rgba(15, 23, 42, 0.45)',
                }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label
                htmlFor="crop-x"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1 tabular-nums"
              >
                Left Offset ({cropX}%)
              </label>
              <input
                id="crop-x"
                type="range"
                min={0}
                max={Math.max(0, 100 - cropW)}
                value={cropX}
                onChange={(e) => setCropX(Number(e.target.value))}
                className="w-full accent-blue-600"
              />
            </div>

            <div>
              <label
                htmlFor="crop-y"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1 tabular-nums"
              >
                Top Offset ({cropY}%)
              </label>
              <input
                id="crop-y"
                type="range"
                min={0}
                max={Math.max(0, 100 - cropH)}
                value={cropY}
                onChange={(e) => setCropY(Number(e.target.value))}
                className="w-full accent-blue-600"
              />
            </div>

            <div>
              <label
                htmlFor="crop-w"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1 tabular-nums"
              >
                Width ({cropW}%)
              </label>
              <input
                id="crop-w"
                type="range"
                min={10}
                max={100 - cropX}
                value={cropW}
                onChange={(e) => {
                  const nextW = Number(e.target.value);
                  setCropW(nextW);
                  if (aspect !== 'free') setAspect('free');
                }}
                className="w-full accent-blue-600"
              />
            </div>

            <div>
              <label
                htmlFor="crop-h"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1 tabular-nums"
              >
                Height ({cropH}%)
              </label>
              <input
                id="crop-h"
                type="range"
                min={10}
                max={100 - cropY}
                value={cropH}
                onChange={(e) => {
                  const nextH = Number(e.target.value);
                  setCropH(nextH);
                  if (aspect !== 'free') setAspect('free');
                }}
                className="w-full accent-blue-600"
              />
            </div>
          </div>
        </div>
      )}

      <button
        type="button"
        disabled={files.length === 0 || state === 'processing'}
        onClick={() => void handleCrop()}
        className="w-full sm:w-auto px-5 py-2.5 text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {state === 'processing' ? 'Cropping...' : 'Crop Image'}
      </button>

      <ProcessingBanner
        state={state}
        statusMessage="Cropping image in your browser..."
        errorMessage={errorMessage}
        resultInfo={
          outputBlob
            ? {
                filename: outputName,
                sizeBytes: outputBlob.size,
                detail: pixelPreview,
              }
            : null
        }
        onDownload={() => outputBlob && triggerBlobDownload(outputBlob, outputName)}
        onReset={handleReset}
        downloadLabel="Download Cropped Image"
      />

      {outputUrl && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 p-4 flex justify-center">
          <img
            src={outputUrl}
            alt="Cropped result preview"
            loading="lazy"
            decoding="async"
            className="max-h-72 rounded-lg object-contain"
          />
        </div>
      )}
    </div>
  );
}
