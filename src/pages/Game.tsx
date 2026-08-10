import { useCallback, useEffect, useRef, useState } from 'react';
import { usePuzzleStore } from '@/stores/puzzleStore';
import { PuzzleBoard } from '@/components/game/PuzzleBoard';
import { GameStats } from '@/components/game/GameStats';
import { WinModal } from '@/components/game/WinModal';
import { ImageUploader } from '@/components/game/ImageUploader';
import { DifficultySelector } from '@/components/game/DifficultySelector';
import { Button } from '@/components/ui/Button';
import {
  readFileAsDataUrl,
  processImageDataUrl,
  loadImage,
  sliceImageIntoPieces,
  getUploadErrorMessage,
} from '@/lib/imageUtils';
import { getGridSize, DIFFICULTY_CONFIG, getPieceAtPosition } from '@/lib/puzzle';
import { validateFile } from '@/lib/validation';
import { saveScore } from '@/lib/scores';
import type { Difficulty } from '@/types';

type Phase = 'setup' | 'play';

const SectionHeader = ({ index, label }: { index: string; label: string }) => (
  <div className="flex items-baseline gap-2.5 mb-4">
    <span className="font-mono text-xs font-medium uppercase tracking-widest text-orange-500">
      {index}
    </span>
    <span className="eyebrow">{label}</span>
  </div>
);

const SetupScreen = ({
  image,
  difficulty,
  isProcessing,
  uploadError,
  onFile,
  onDifficultyChange,
  onStart,
  onChangeImage,
}: {
  readonly image: { url: string; name: string } | null;
  readonly difficulty: Difficulty;
  readonly isProcessing: boolean;
  readonly uploadError: string | null;
  readonly onFile: (file: File) => void;
  readonly onDifficultyChange: (d: Difficulty) => void;
  readonly onStart: () => void;
  readonly onChangeImage: () => void;
}) => (
  <main className="max-w-2xl mx-auto px-5 sm:px-6 lg:px-8 py-12 sm:py-20">
    <header className="text-center">
      <p className="font-mono text-xs font-medium uppercase tracking-widest text-neutral-500">
        Issue no. 001 — picture slide puzzle
      </p>
      <h1 className="mt-4 font-sans text-5xl font-semibold tracking-tight text-neutral-100 leading-none">
        PUSSLE
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-neutral-450 max-w-md mx-auto">
        Every piece moves one at a time, into the gap, in sequence.
        The source image is whatever you bring.
      </p>
    </header>

    <div className="mt-12 space-y-12">
      <section>
        <SectionHeader index="01" label="Source image" />
        {image ? (
          <div className="flex flex-col items-center gap-3">
            <div className="w-full max-w-[340px] aspect-square rounded-lg overflow-hidden border border-neutral-800 bg-neutral-900 p-3">
              <img
                src={image.url}
                alt="Selected puzzle image"
                className="w-full h-full object-cover rounded-md"
              />
            </div>
            <p className="font-mono text-[11px] tracking-wide text-neutral-500">
              source — {image.name.toUpperCase()}
            </p>
            <Button variant="ghost" size="sm" onClick={onChangeImage}>
              Replace source
            </Button>
          </div>
        ) : (
          <ImageUploader onFile={onFile} isProcessing={isProcessing} />
        )}

        {uploadError && (
          <div className="mt-4 flex items-start gap-2.5 border border-red-400/30 bg-red-400/5 rounded-lg px-3.5 py-2.5">
            <svg className="shrink-0 mt-0.5" width="14" height="14" viewBox="0 0 14 14" fill="none">
              <circle cx="7" cy="7" r="6" stroke="#ff6568" strokeWidth="1.25" />
              <path d="M7 4V7.5M7 9.5V10" stroke="#ff6568" strokeWidth="1.25" strokeLinecap="round" />
            </svg>
            <p className="font-mono text-xs text-red-400 leading-relaxed">{uploadError}</p>
          </div>
        )}
      </section>

      <section>
        <SectionHeader index="02" label="Grid density" />
        <DifficultySelector value={difficulty} onChange={onDifficultyChange} />
        <p className="font-mono text-[11px] tracking-wide text-neutral-500 mt-2.5">
          more pieces, longer solve
        </p>
      </section>

      <section>
        <SectionHeader index="03" label="Operating notes" />
        <ul className="space-y-2">
          {[
            'Only pieces adjacent to the gap can move',
            'Arrow keys are supported',
            'The source image stays visible below the board',
            'Completion is a single correct arrangement',
          ].map((note, i) => (
            <li key={i} className="flex items-baseline gap-3">
              <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-neutral-600 shrink-0">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="font-mono text-[11px] tracking-wide text-neutral-450">
                {note}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>

    <div className="mt-12 flex flex-col items-center gap-4">
      <Button
        variant="primary"
        size="lg"
        fullWidth
        onClick={onStart}
        disabled={!image || isProcessing}
      >
        {isProcessing ? 'Slicing source…' : image ? 'Begin the solve' : 'Select a source image'}
      </Button>
      <p className="font-mono text-[10px] uppercase tracking-widest text-neutral-600">
        All processing on-device · no uploads · no account
      </p>
    </div>
  </main>
);

const PlayScreen = ({
  imageName,
  difficulty,
  gridSize,
  isComplete,
  isReshuffling,
  onRestart,
  onNewPuzzle,
}: {
  readonly imageName: string;
  readonly difficulty: Difficulty;
  readonly gridSize: number;
  readonly isComplete: boolean;
  readonly isReshuffling: boolean;
  readonly onRestart: () => void;
  readonly onNewPuzzle: () => void;
}) => {
  const pieces = usePuzzleStore((s) => s.pieces);
  const stats = usePuzzleStore((s) => s.stats);
  const config = usePuzzleStore((s) => s.config);
  const cfg = DIFFICULTY_CONFIG[difficulty];
  const total = gridSize * gridSize - 1;

  return (
    <main className="max-w-2xl mx-auto px-5 sm:px-6 lg:px-8 py-8 sm:py-12">
      <header className="flex flex-wrap items-end gap-x-6 gap-y-4">
        <div>
          <h1 className="font-sans text-2xl font-semibold tracking-tight text-neutral-100 leading-none">
            PUSSLE
          </h1>
          <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-neutral-500 mt-1.5">
            {cfg.label} · {cfg.grid}×{cfg.grid} · {total} pieces
          </p>
        </div>

        <div className="w-full sm:w-auto sm:ml-auto flex flex-col gap-3">
          <GameStats stats={stats} isComplete={isComplete} pieces={pieces} />
          <div className="flex gap-2 justify-end">
            <Button variant="secondary" size="sm" onClick={onRestart} disabled={isReshuffling}>
              {isReshuffling ? 'Shuffling…' : 'Shuffle'}
            </Button>
            <Button variant="ghost" size="sm" onClick={onNewPuzzle}>
              New source
            </Button>
          </div>
        </div>
      </header>

      <div className="relative max-w-[560px] mx-auto mt-8">
        <PuzzleBoard pieces={pieces} gridSize={gridSize} isComplete={isComplete} />
      </div>

      <div className="max-w-[560px] mx-auto mt-6">
        <div className="flex items-baseline justify-between mb-3">
          <span className="eyebrow">Reference</span>
          <span className="font-mono text-[10px] uppercase tracking-widest text-neutral-600">
            source — {imageName}
          </span>
        </div>
        <div className="rounded-lg border border-neutral-800 bg-neutral-900 p-1.5">
          {config && (
            <img
              src={config.imageUrl}
              alt="Reference source image"
              className="w-full rounded-md object-cover"
            />
          )}
        </div>
      </div>

      <p className="font-mono text-[10px] uppercase tracking-widest text-neutral-600 text-center mt-6">
        slide pieces · arrow keys work too
      </p>
    </main>
  );
};

export const Game = () => {
  const [phase, setPhase] = useState<Phase>('setup');
  const [image, setImage] = useState<{ url: string; name: string } | null>(null);
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isReshuffling, setIsReshuffling] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const config = usePuzzleStore((s) => s.config);
  const stats = usePuzzleStore((s) => s.stats);
  const isComplete = usePuzzleStore((s) => s.isComplete);
  const initGame = usePuzzleStore((s) => s.initGame);
  const resetGame = usePuzzleStore((s) => s.resetGame);
  const movePiece = usePuzzleStore((s) => s.movePiece);
  const savedGameRef = useRef<string | null>(null);

  useEffect(() => {
    if (!isComplete || !config || !stats.endTime) return;
    const gameKey = `${stats.startTime}:${stats.endTime}`;
    if (savedGameRef.current === gameKey) return;
    savedGameRef.current = gameKey;
    saveScore({
      id: gameKey,
      difficulty: config.difficulty,
      gridSize: config.gridSize,
      moves: stats.moves,
      elapsedMs: stats.endTime - stats.startTime,
      date: new Date().toISOString(),
      imageName: config.imageName,
    });
  }, [isComplete, config, stats]);

  const handleFileSelect = useCallback(
    async (file: File) => {
      setUploadError(null);
      const validation = validateFile(file);
      if (!validation.success) {
        setUploadError(getUploadErrorMessage(validation.error));
        return;
      }
      try {
        const url = await readFileAsDataUrl(file);
        setImage({ url, name: file.name.replace(/\.[^/.]+$/, '') });
      } catch {
        setUploadError(getUploadErrorMessage('LOAD_FAILED'));
      }
    },
    [],
  );

  const handleStart = useCallback(async () => {
    if (!image || isProcessing) return;
    setIsProcessing(true);
    try {
      const gridSize = getGridSize(difficulty);
      const result = await processImageDataUrl(image.url, gridSize);
      if ('error' in result) {
        setUploadError(getUploadErrorMessage(result.error));
        return;
      }
      initGame(
        {
          difficulty,
          imageUrl: result.imageUrl,
          gridSize,
          imageName: image.name,
        },
        result.pieces,
      );
      setPhase('play');
    } catch {
      setUploadError(getUploadErrorMessage('LOAD_FAILED'));
    } finally {
      setIsProcessing(false);
    }
  }, [image, difficulty, isProcessing, initGame]);

  const handleRestart = useCallback(async () => {
    if (!config) return;
    setIsReshuffling(true);
    try {
      const img = await loadImage(config.imageUrl);
      const newPieces = sliceImageIntoPieces(img, config.gridSize);
      if (newPieces) initGame(config, newPieces);
    } catch {
      // image data still in memory from initial load
    }
    setIsReshuffling(false);
  }, [config, initGame]);

  const handleNewPuzzle = useCallback(() => {
    resetGame();
    setImage(null);
    setUploadError(null);
    setPhase('setup');
  }, [resetGame]);

  useEffect(() => {
    if (phase !== 'play' || isComplete || !config) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown' && e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      const state = usePuzzleStore.getState();
      const grid = state.config?.gridSize;
      if (!grid) return;
      const { emptyIndex } = state;
      const row = Math.floor(emptyIndex / grid);
      const col = emptyIndex % grid;
      let target = -1;
      if (e.key === 'ArrowUp' && row > 0) target = emptyIndex - grid;
      if (e.key === 'ArrowDown' && row < grid - 1) target = emptyIndex + grid;
      if (e.key === 'ArrowLeft' && col > 0) target = emptyIndex - 1;
      if (e.key === 'ArrowRight' && col < grid - 1) target = emptyIndex + 1;
      if (target < 0) return;
      const piece = getPieceAtPosition(state.pieces, target);
      if (piece) movePiece(piece.id);
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, isComplete, config, movePiece]);

  return (
    <div className="min-h-screen">
      {phase === 'setup' ? (
        <SetupScreen
          image={image}
          difficulty={difficulty}
          isProcessing={isProcessing}
          uploadError={uploadError}
          onFile={handleFileSelect}
          onDifficultyChange={setDifficulty}
          onStart={handleStart}
          onChangeImage={() => {
            setImage(null);
            setUploadError(null);
          }}
        />
      ) : (
        <PlayScreen
          imageName={config?.imageName ?? ''}
          difficulty={config?.difficulty ?? 'medium'}
          gridSize={config?.gridSize ?? 3}
          isComplete={isComplete}
          isReshuffling={isReshuffling}
          onRestart={handleRestart}
          onNewPuzzle={handleNewPuzzle}
        />
      )}

      {phase === 'play' && isComplete && config && (
        <WinModal
          stats={stats}
          config={config}
          onPlayAgain={handleRestart}
          onNewPuzzle={handleNewPuzzle}
        />
      )}
    </div>
  );
};
