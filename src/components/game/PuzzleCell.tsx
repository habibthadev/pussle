import type { PuzzlePiece } from '@/types';

interface PuzzleCellProps {
  readonly piece: PuzzlePiece;
  readonly isMovable: boolean;
  readonly isShaking: boolean;
  readonly onPieceClick: (id: number) => void;
}

export const PuzzleCell = ({
  piece,
  isMovable,
  isShaking,
  onPieceClick,
}: PuzzleCellProps) => {
  const isCorrect = piece.currentIndex === piece.correctIndex;

  return (
    <button
      type="button"
      onClick={() => onPieceClick(piece.id)}
      aria-label={`Puzzle piece ${piece.id + 1}${isCorrect ? ', correctly placed' : ''}`}
      className={[
        'relative w-full aspect-square overflow-hidden rounded-md select-none bg-neutral-900',
        'border transition-colors duration-200',
        'focus:outline-none focus-visible:ring-1 focus-visible:ring-orange-500 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950',
        isMovable
          ? 'piece-movable border-orange-500/70 hover:border-orange-400'
          : 'border-neutral-800 cursor-default',
        isShaking ? 'piece-shake' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <img
        src={piece.imageData}
        alt=""
        aria-hidden="true"
        draggable={false}
        className="w-full h-full object-cover block select-none pointer-events-none"
      />
      {isCorrect && (
        <div
          className="absolute top-1 right-1 w-1 h-1 rounded-full bg-orange-500"
          aria-hidden="true"
        />
      )}
    </button>
  );
};
