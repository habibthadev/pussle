import { create } from 'zustand';
import type { PuzzleStore, GameConfig, PuzzlePiece } from '@/types';
import {
  checkCompletion,
  canSlideIntoEmpty,
  getEmptyIndex,
} from '@/lib/puzzle';

const initialStats = {
  moves: 0,
  startTime: 0,
  endTime: null,
};

export const usePuzzleStore = create<PuzzleStore>((set, get) => ({
  config: null,
  pieces: [],
  emptyIndex: 0,
  stats: initialStats,
  isComplete: false,

  initGame: (config: GameConfig, pieces: PuzzlePiece[]) =>
    set({
      config,
      pieces,
      emptyIndex: getEmptyIndex(config.gridSize),
      stats: { moves: 0, startTime: Date.now(), endTime: null },
      isComplete: false,
    }),

  movePiece: (pieceId: number) => {
    const { pieces, stats, emptyIndex, config } = get();
    if (!config) return;

    const piece = pieces.find((p) => p.id === pieceId);
    if (!piece || piece.currentIndex === emptyIndex) return;
    if (!canSlideIntoEmpty(piece.currentIndex, emptyIndex, config.gridSize)) return;

    const newPieces = pieces.map((p) =>
      p.id === pieceId ? { ...p, currentIndex: emptyIndex } : p,
    );
    const complete = checkCompletion(newPieces);

    set({
      pieces: newPieces,
      emptyIndex: piece.currentIndex,
      stats: {
        ...stats,
        moves: stats.moves + 1,
        endTime: complete ? Date.now() : null,
      },
      isComplete: complete,
    });
  },

  resetGame: () =>
    set({
      config: null,
      pieces: [],
      emptyIndex: 0,
      stats: initialStats,
      isComplete: false,
    }),
}));
