import type { PuzzlePiece, Difficulty } from '@/types';

export const DIFFICULTY_CONFIG: Record<Difficulty, { grid: number; label: string; desc: string }> = {
  easy: { grid: 3, label: 'EASY', desc: '3 × 3 · 8 pieces' },
  medium: { grid: 4, label: 'MEDIUM', desc: '4 × 4 · 15 pieces' },
  hard: { grid: 5, label: 'HARD', desc: '5 × 5 · 24 pieces' },
};

export const getGridSize = (difficulty: Difficulty): number =>
  DIFFICULTY_CONFIG[difficulty].grid;

/** The classic slide puzzle keeps a single empty slot — bottom-right. */
export const getEmptyIndex = (gridSize: number): number => gridSize * gridSize - 1;

const countInversions = (tiles: number[]): number => {
  let inversions = 0;
  for (let i = 0; i < tiles.length; i++) {
    for (let j = i + 1; j < tiles.length; j++) {
      if (tiles[i] > tiles[j]) inversions++;
    }
  }
  return inversions;
};

/**
 * Solvability rule for a sliding puzzle:
 * - odd grid width: solvable iff inversions are even
 * - even grid width: solvable iff (inversions + blank row from bottom) is odd
 */
export const isSolvable = (tiles: number[], emptyIndex: number, gridSize: number): boolean => {
  const inversions = countInversions(tiles);
  if (gridSize % 2 === 1) return inversions % 2 === 0;
  const emptyRowFromBottom = gridSize - Math.floor(emptyIndex / gridSize);
  return (inversions + emptyRowFromBottom) % 2 === 1;
};

export const isPuzzleSolved = (tiles: number[]): boolean =>
  tiles.every((val, idx) => val === idx);

/**
 * Returns `tiles[i]` = the board position of piece `i`.
 * The result is always solvable and never already solved.
 */
export const createSolvableShuffle = (gridSize: number): number[] => {
  const emptyIndex = getEmptyIndex(gridSize);
  const tileCount = gridSize * gridSize - 1;

  let tiles: number[];
  do {
    tiles = Array.from({ length: tileCount }, (_, i) => i);
    for (let i = tiles.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
    }
    if (!isSolvable(tiles, emptyIndex, gridSize)) {
      [tiles[0], tiles[1]] = [tiles[1], tiles[0]];
    }
  } while (isPuzzleSolved(tiles));

  return tiles;
};

export const checkCompletion = (pieces: PuzzlePiece[]): boolean =>
  pieces.every((p) => p.currentIndex === p.correctIndex);

/** A piece can only slide into the empty slot when it sits directly next to it. */
export const canSlideIntoEmpty = (
  pieceIndex: number,
  emptyIndex: number,
  gridSize: number,
): boolean => {
  const pieceRow = Math.floor(pieceIndex / gridSize);
  const pieceCol = pieceIndex % gridSize;
  const emptyRow = Math.floor(emptyIndex / gridSize);
  const emptyCol = emptyIndex % gridSize;
  return Math.abs(pieceRow - emptyRow) + Math.abs(pieceCol - emptyCol) === 1;
};

export const formatTime = (ms: number): string => {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
};

export const getPieceAtPosition = (
  pieces: PuzzlePiece[],
  position: number,
): PuzzlePiece | undefined => pieces.find((p) => p.currentIndex === position);

export const getSortedPieces = (pieces: PuzzlePiece[]): PuzzlePiece[] =>
  [...pieces].sort((a, b) => a.currentIndex - b.currentIndex);

export const getCompletionPercentage = (pieces: PuzzlePiece[]): number => {
  if (pieces.length === 0) return 0;
  const correct = pieces.filter((p) => p.currentIndex === p.correctIndex).length;
  return Math.round((correct / pieces.length) * 100);
};
