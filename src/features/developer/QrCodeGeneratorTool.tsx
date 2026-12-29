import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { AlertCircle, Download, RotateCcw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';
import { triggerBlobDownload } from '../../utils/fileValidation.ts';

type ErrorCorrection = 'L' | 'M' | 'Q' | 'H';

export default function QrCodeGeneratorTool() {
  const { recordToolActivity } = useAuth();
  const [content, setContent] = useState('https://filerize.app');
  const [size, setSize] = useState<number>(320);
  const [ecLevel, setEcLevel] = useState<ErrorCorrection>('M');
  const [fgColor, setFgColor] = useState('#0f172a');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [dataUrl, setDataUrl] = useState<string>('');
  const [svgMarkup, setSvgMarkup] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const generateQr = async (recordHistory = false) => {
    const trimmed = content.trim();
    if (!trimmed) {
      setDataUrl('');
      setSvgMarkup('');
      setError('Enter a URL or text message to generate a QR code.');
      return;
    }

    try {
      setError(null);
      const opts = {
        width: size,
        margin: 2,
        errorCorrectionLevel: ecLevel,
        color: {
          dark: fgColor,
          light: bgColor,
        },
      };
      const [pngUrl, svg] = await Promise.all([
        QRCode.toDataURL(trimmed, opts),
        QRCode.toString(trimmed, { ...opts, type: 'svg' }),
      ]);
      setDataUrl(pngUrl);
      setSvgMarkup(svg);
      if (recordHistory) {
        recordToolActivity('qr-code-generator', 'QR Code Generator', 'completed');
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not encode this text into a QR code. Try shorter text.',
      );
      if (recordHistory) {
        recordToolActivity('qr-code-generator', 'QR Code Generator', 'failed');
      }
    }
  };

  useEffect(() => {
    void generateQr(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [content, size, ecLevel, fgColor, bgColor]);

  const handleDownloadPng = async () => {
    if (!dataUrl) return;
    const res = await fetch(dataUrl);
    const blob = await res.blob();
    triggerBlobDownload(blob, 'filerize-qr.png');
    recordToolActivity('qr-code-generator', 'QR Code Generator', 'completed');
  };

  const handleDownloadSvg = () => {
    if (!svgMarkup) return;
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml' });
    triggerBlobDownload(blob, 'filerize-qr.svg');
    recordToolActivity('qr-code-generator', 'QR Code Generator', 'completed');
  };

  const handleReset = () => {
    setContent('');
    setSize(320);
    setEcLevel('M');
    setFgColor('#0f172a');
    setBgColor('#ffffff');
    setDataUrl('');
    setSvgMarkup('');
    setError(null);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
      <div className="md:col-span-7 space-y-5">
        <div>
          <label
            htmlFor="qr-text-input"
            className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
          >
            URL or Text Content
          </label>
          <textarea
            id="qr-text-input"
            rows={4}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="https://example.com or any plain text"
            className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="qr-size"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Output Size (PNG)
            </label>
            <select
              id="qr-size"
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            >
              <option value={256}>256 × 256 px</option>
              <option value={320}>320 × 320 px</option>
              <option value={512}>512 × 512 px</option>
              <option value={1024}>1024 × 1024 px</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="qr-ec"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Error Correction
            </label>
            <select
              id="qr-ec"
              value={ecLevel}
              onChange={(e) => setEcLevel(e.target.value as ErrorCorrection)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            >
              <option value="L">L — Low (7%)</option>
              <option value="M">M — Medium (15%)</option>
              <option value="Q">Q — Quartile (25%)</option>
              <option value="H">H — High (30%)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="qr-fg"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Foreground Color
            </label>
            <div className="flex items-center gap-2">
              <input
                id="qr-fg"
                type="color"
                value={fgColor}
                onChange={(e) => setFgColor(e.target.value)}
                className="w-10 h-9 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
              <span className="text-xs font-mono text-slate-600 dark:text-slate-300">
                {fgColor}
              </span>
            </div>
          </div>

          <div>
            <label
              htmlFor="qr-bg"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Background Color
            </label>
            <div className="flex items-center gap-2">
              <input
                id="qr-bg"
                type="color"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                className="w-10 h-9 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
              <span className="text-xs font-mono text-slate-600 dark:text-slate-300">
                {bgColor}
              </span>
            </div>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-800 dark:text-red-200"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <button
            type="button"
            disabled={!dataUrl}
            onClick={() => void handleDownloadPng()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors disabled:opacity-40"
          >
            <Download className="w-4 h-4" />
            Download PNG
          </button>
          <button
            type="button"
            disabled={!svgMarkup}
            onClick={handleDownloadSvg}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors disabled:opacity-40"
          >
            <Download className="w-4 h-4" />
            Download SVG
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
        </div>
      </div>

      <div className="md:col-span-5 rounded-xl bg-slate-50 dark:bg-slate-800/50 p-6 flex flex-col items-center justify-center min-h-72">
        {dataUrl ? (
          <>
            <img
              src={dataUrl}
              alt="Generated QR code preview"
              width={224}
              height={224}
              loading="lazy"
              decoding="async"
              className="w-56 h-56 rounded-lg border border-slate-200 dark:border-slate-700 bg-white"
            />
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {size} × {size} px · Error correction {ecLevel}
            </p>
          </>
        ) : (
          <p className="text-sm text-slate-500 dark:text-slate-400 text-center">
            Enter a URL or text on the left to generate a QR code preview.
          </p>
        )}
      </div>
    </div>
  );
}
