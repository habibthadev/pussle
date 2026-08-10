import { useRef, useState, useCallback } from 'react';
import { usePuzzleStore } from '@/stores/puzzleStore';
import { canSlideIntoEmpty, getPieceAtPosition } from '@/lib/puzzle';
import { PuzzleCell } from './PuzzleCell';
import type { PuzzlePiece } from '@/types';

interface PuzzleBoardProps {
  readonly pieces: PuzzlePiece[];
  readonly gridSize: number;
  readonly isComplete: boolean;
}

const EmptySlot = () => (
  <div className="relative w-full aspect-square rounded-md bg-neutral-950">
    <div
      className="absolute inset-0 rounded-md border border-dashed border-neutral-600"
      aria-hidden="true"
    />
  </div>
);

export const PuzzleBoard = ({ pieces, gridSize, isComplete }: PuzzleBoardProps) => {
  const emptyIndex = usePuzzleStore((s) => s.emptyIndex);
  const movePiece = usePuzzleStore((s) => s.movePiece);
  const [shakingId, setShakingId] = useState<number | null>(null);
  const shakeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handlePieceClick = useCallback(
    (pieceId: number) => {
      const piece = pieces.find((p) => p.id === pieceId);
      if (!piece || isComplete) return;

      if (canSlideIntoEmpty(piece.currentIndex, emptyIndex, gridSize)) {
        movePiece(pieceId);
      } else {
        setShakingId(pieceId);
        if (shakeTimer.current) clearTimeout(shakeTimer.current);
        shakeTimer.current = setTimeout(() => setShakingId(null), 350);
      }
    },
    [pieces, emptyIndex, gridSize, isComplete, movePiece],
  );

  const cells = [];
  for (let pos = 0; pos < gridSize * gridSize; pos++) {
    if (pos === emptyIndex) {
      cells.push(<EmptySlot key={`empty-${pos}`} />);
      continue;
    }
    const piece = getPieceAtPosition(pieces, pos);
    if (!piece) continue;
    cells.push(
      <PuzzleCell
        key={piece.id}
        piece={piece}
        isMovable={canSlideIntoEmpty(piece.currentIndex, emptyIndex, gridSize)}
        isShaking={shakingId === piece.id}
        onPieceClick={handlePieceClick}
      />,
    );
  }

  return (
    <div className="w-full">
      <div
        className={[
          'relative w-full max-w-[560px] mx-auto aspect-square rounded-lg p-1.5 sm:p-2',
          'bg-neutral-900 border transition-colors duration-200 shadow-showcase',
          isComplete ? 'border-orange-500/60' : 'border-neutral-800',
        ]
          .filter(Boolean)
          .join(' ')}
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
          gridTemplateRows: `repeat(${gridSize}, 1fr)`,
          gap: '6px',
        }}
        role="grid"
        aria-label={`${gridSize}×${gridSize} sliding puzzle`}
        aria-readonly={isComplete}
      >
        {cells}
      </div>

      <p className="font-mono text-xs font-medium tracking-wider uppercase text-neutral-500 mt-4 text-center">
        {isComplete
          ? 'Solved — source image reconstructed'
          : shakingId !== null
          ? 'That piece is not adjacent to the gap'
          : 'Only pieces beside the gap can move'}
      </p>
    </div>
  );
};
