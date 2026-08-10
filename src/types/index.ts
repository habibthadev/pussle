export type Difficulty = 'easy' | 'medium' | 'hard';

export interface PuzzlePiece {
  readonly id: number;
  readonly correctIndex: number;
  currentIndex: number;
  readonly imageData: string;
}

export interface GameConfig {
  readonly difficulty: Difficulty;
  readonly imageUrl: string;
  readonly gridSize: number;
  readonly imageName: string;
}

export interface GameStats {
  readonly moves: number;
  readonly startTime: number;
  readonly endTime: number | null;
}

export interface PuzzleState {
  readonly config: GameConfig | null;
  readonly pieces: PuzzlePiece[];
  readonly emptyIndex: number;
  readonly stats: GameStats;
  readonly isComplete: boolean;
}

export interface PuzzleActions {
  readonly initGame: (config: GameConfig, pieces: PuzzlePiece[]) => void;
  readonly movePiece: (pieceId: number) => void;
  readonly resetGame: () => void;
}

export type PuzzleStore = PuzzleState & PuzzleActions;

export interface DifficultyOption {
  readonly id: Difficulty;
  readonly label: string;
  readonly grid: number;
  readonly pieces: number;
  readonly description: string;
}

export type UploadError =
  | 'FILE_TOO_LARGE'
  | 'INVALID_TYPE'
  | 'LOAD_FAILED'
  | 'CANVAS_FAILED'
  | 'DIMENSION_TOO_SMALL';
