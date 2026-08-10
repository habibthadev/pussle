import type { PuzzlePiece } from '@/types';
import { MIN_DIMENSION } from '@/lib/validation';
import { createSolvableShuffle } from '@/lib/puzzle';

export const readFileAsDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result;
      if (typeof result === 'string') resolve(result);
      else reject(new Error('LOAD_FAILED'));
    };
    reader.onerror = () => reject(new Error('LOAD_FAILED'));
    reader.readAsDataURL(file);
  });

export const loadImage = (src: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('LOAD_FAILED'));
    img.src = src;
  });

export const validateImageDimensions = (img: HTMLImageElement): boolean =>
  img.naturalWidth >= MIN_DIMENSION && img.naturalHeight >= MIN_DIMENSION;

/**
 * Source images are downscaled once on upload so the browser never holds
 * the full-size base64 blob in memory twice. Pieces and the reference
 * image are sliced from this single canvas.
 */
const MAX_SOURCE_SIDE = 1024;

const drawToCanvas = (img: HTMLImageElement, maxSide: number): HTMLCanvasElement | null => {
  const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
  const width = Math.max(1, Math.round(img.naturalWidth * scale));
  const height = Math.max(1, Math.round(img.naturalHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);
  return canvas;
};

/**
 * Slices the image into gridSize²−1 square pieces (cover-cropped to a square),
 * arranged in a solvable slide-puzzle shuffle. The last cell stays empty.
 */
export const sliceImageIntoPieces = (
  source: HTMLImageElement | HTMLCanvasElement,
  gridSize: number,
): PuzzlePiece[] | null => {
  const sw = source instanceof HTMLImageElement ? source.naturalWidth : source.width;
  const sh = source instanceof HTMLImageElement ? source.naturalHeight : source.height;
  const side = Math.min(sw, sh);
  const srcX = Math.floor((sw - side) / 2);
  const srcY = Math.floor((sh - side) / 2);
  const pieceSize = Math.floor(side / gridSize);
  const totalPieces = gridSize * gridSize - 1;
  const positions = createSolvableShuffle(gridSize);
  const pieces: PuzzlePiece[] = [];

  for (let i = 0; i < totalPieces; i++) {
    const row = Math.floor(i / gridSize);
    const col = i % gridSize;

    const canvas = document.createElement('canvas');
    canvas.width = pieceSize;
    canvas.height = pieceSize;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.drawImage(
      source,
      srcX + col * pieceSize,
      srcY + row * pieceSize,
      pieceSize,
      pieceSize,
      0,
      0,
      pieceSize,
      pieceSize,
    );

    const imageData = canvas.toDataURL('image/jpeg', 0.92);

    pieces.push({
      id: i,
      correctIndex: i,
      currentIndex: positions[i],
      imageData,
    });
  }

  return pieces;
};

/**
 * Takes an already-read data URL (read once at upload time), validates it,
 * downscales it once, and slices it into pieces. Never re-reads the File.
 */
export const processImageDataUrl = async (
  dataUrl: string,
  gridSize: number,
): Promise<{ pieces: PuzzlePiece[]; imageUrl: string } | { error: string }> => {
  try {
    const img = await loadImage(dataUrl);

    if (!validateImageDimensions(img)) {
      return { error: 'DIMENSION_TOO_SMALL' };
    }

    const canvas = drawToCanvas(img, MAX_SOURCE_SIDE);
    if (!canvas) return { error: 'CANVAS_FAILED' };

    const pieces = sliceImageIntoPieces(canvas, gridSize);
    if (!pieces) return { error: 'CANVAS_FAILED' };

    let imageUrl: string;
    try {
      imageUrl = canvas.toDataURL('image/jpeg', 0.88);
    } catch {
      return { error: 'CANVAS_FAILED' };
    }

    return { pieces, imageUrl };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'LOAD_FAILED';
    return { error: message };
  }
};

export const getUploadErrorMessage = (error: string): string => {
  const messages: Record<string, string> = {
    FILE_TOO_LARGE: 'Image is too large. Max 10MB.',
    INVALID_TYPE: 'Only JPEG, PNG, WebP, and GIF files are supported.',
    LOAD_FAILED: 'Could not load the image. Try another file.',
    CANVAS_FAILED: 'Failed to process the image. Try another file.',
    DIMENSION_TOO_SMALL: `Image must be at least ${MIN_DIMENSION}×${MIN_DIMENSION}px.`,
  };
  return messages[error] ?? 'An unexpected error occurred.';
};
