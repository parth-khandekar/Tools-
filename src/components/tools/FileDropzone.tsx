import React, { useId, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, File as FileIcon, Trash2, Upload } from 'lucide-react';
import { formatBytes } from '../../utils/fileValidation.ts';

interface FileDropzoneProps {
  accept: string;
  multiple?: boolean;
  label: string;
  helperText: string;
  files: File[];
  disabled?: boolean;
  allowReorder?: boolean;
  onFilesAdded: (files: File[]) => void;
  onRemoveFile: (index: number) => void;
  onMoveFile?: (fromIndex: number, toIndex: number) => void;
}

export function FileDropzone({
  accept,
  multiple = false,
  label,
  helperText,
  files,
  disabled = false,
  allowReorder = false,
  onFilesAdded,
  onRemoveFile,
  onMoveFile,
}: FileDropzoneProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files ? Array.from(e.target.files) : [];
    if (selected.length > 0) {
      onFilesAdded(selected);
    }
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    if (disabled) return;
    const dropped = Array.from(e.dataTransfer.files);
    if (dropped.length > 0) {
      onFilesAdded(dropped);
    }
  };

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`relative rounded-xl border-2 border-dashed p-6 sm:p-8 text-center transition-colors ${
          dragging
            ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/30'
            : 'border-slate-300 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-900/50 hover:border-slate-400 dark:hover:border-slate-600'
        }`}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          onChange={handleFileChange}
          className="sr-only"
        />

        <div className="mx-auto w-11 h-11 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-blue-600 dark:text-blue-400 mb-3">
          <Upload className="w-5 h-5" aria-hidden="true" />
        </div>

        <p className="text-sm sm:text-base font-medium text-slate-900 dark:text-white">
          {label}
        </p>
        <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          {helperText}
        </p>

        <div className="mt-4">
          <label
            htmlFor={inputId}
            className={`inline-flex items-center justify-center px-4 py-2.5 text-sm font-medium rounded-lg border transition-colors ${
              disabled
                ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700 cursor-not-allowed'
                : 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer'
            }`}
          >
            Choose {multiple ? 'Files' : 'File'}
          </label>
        </div>
      </div>

      {files.length > 0 && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-200 dark:divide-slate-800">
          {files.map((file, idx) => (
            <div
              key={`${file.name}-${file.size}-${idx}`}
              className="flex items-center justify-between gap-3 px-4 py-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <FileIcon
                  className="w-4 h-4 text-slate-400 shrink-0"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                    {file.name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {formatBytes(file.size)}
                    {file.type ? ` · ${file.type}` : ''}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {allowReorder && onMoveFile && files.length > 1 && (
                  <>
                    <button
                      type="button"
                      disabled={disabled || idx === 0}
                      onClick={() => onMoveFile(idx, idx - 1)}
                      aria-label={`Move ${file.name} up`}
                      className="p-2 rounded-md text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={disabled || idx === files.length - 1}
                      onClick={() => onMoveFile(idx, idx + 1)}
                      aria-label={`Move ${file.name} down`}
                      className="p-2 rounded-md text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => onRemoveFile(idx)}
                  aria-label={`Remove ${file.name}`}
                  className="p-2 rounded-md text-slate-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 disabled:opacity-30"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
