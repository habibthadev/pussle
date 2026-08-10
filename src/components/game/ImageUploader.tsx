import { useRef, useState, useCallback } from 'react';
import type { DragEvent, ChangeEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { ALLOWED_TYPES } from '@/lib/validation';

interface ImageUploaderProps {
  readonly onFile: (file: File) => void;
  readonly isProcessing: boolean;
}

const SourceIcon = ({ className = '' }: { className?: string }) => (
  <svg
    className={className}
    width="30"
    height="30"
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect x="3" y="6" width="26" height="20" rx="2" stroke="currentColor" strokeWidth="1.25" />
    <path d="M3 21L11 13L17 19L21 15L29 23" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="22" cy="11" r="2" stroke="currentColor" strokeWidth="1.25" />
  </svg>
);

const SpinnerIcon = () => (
  <svg className="animate-spin" width="16" height="16" viewBox="0 0 20 20" fill="none">
    <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.5" strokeDasharray="25 15" />
  </svg>
);

export const ImageUploader = ({ onFile, isProcessing }: ImageUploaderProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback(() => setIsDragOver(false), []);

  const handleDrop = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) onFile(file);
    },
    [onFile],
  );

  const handleInputChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) onFile(file);
      e.target.value = '';
    },
    [onFile],
  );

  const openPicker = useCallback(() => {
    if (!isProcessing) inputRef.current?.click();
  }, [isProcessing]);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={openPicker}
      onKeyDown={(e) => e.key === 'Enter' && openPicker()}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={[
        'relative w-full border-2 border-dashed rounded-lg transition-colors duration-200 cursor-pointer',
        'flex flex-col items-center justify-center gap-4 min-h-[200px] sm:min-h-[230px] px-6',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500',
        isDragOver
          ? 'border-orange-500/70 bg-orange-500/5'
          : 'border-neutral-700 hover:border-neutral-500',
        isProcessing ? 'pointer-events-none' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {isProcessing ? (
        <div className="flex flex-col items-center gap-3 text-neutral-500">
          <SpinnerIcon />
          <span className="font-mono text-xs font-medium uppercase tracking-wider">
            Slicing source…
          </span>
        </div>
      ) : (
        <>
          <div
            className={[
              'transition-colors duration-200',
              isDragOver ? 'text-orange-500' : 'text-neutral-500',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            <SourceIcon />
          </div>
          <div className="text-center">
            <p className="font-mono text-xs font-medium uppercase tracking-wider text-neutral-200">
              {isDragOver ? 'Release to load source' : 'Drop source image'}
            </p>
            <p className="font-mono text-[11px] tracking-wide text-neutral-500 mt-1.5">
              or click to browse — jpeg · png · webp · gif — max 10mb
            </p>
          </div>
          <Button variant="secondary" size="sm" className="pointer-events-none">
            Browse Files
          </Button>
        </>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={ALLOWED_TYPES.join(',')}
        onChange={handleInputChange}
        className="sr-only"
        aria-label="Upload puzzle image"
      />
    </div>
  );
};
