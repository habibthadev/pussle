import { Button } from '@/components/ui/Button';
import { formatTime } from '@/lib/puzzle';
import type { GameStats, GameConfig } from '@/types';

interface WinModalProps {
  readonly stats: GameStats;
  readonly config: GameConfig;
  readonly onPlayAgain: () => void;
  readonly onNewPuzzle: () => void;
}

const getRating = (moves: number, pieces: number): { label: string; desc: string } => {
  const ratio = moves / pieces;
  if (ratio < 2.5) return { label: 'EXEMPLARY', desc: 'Every move placed a piece where it belonged. No wasted motion.' };
  if (ratio < 5) return { label: 'DELIBERATE', desc: 'Measured. Confident. Almost wasteful with precision.' };
  if (ratio < 10) return { label: 'PATIENT', desc: 'The gap waited. So did you.' };
  return { label: 'ENDURANT', desc: 'A full marathon. The source image owes you one.' };
};

const StatCell = ({ label, value }: { label: string; value: string }) => (
  <div className="text-center">
    <p className="font-mono text-[10px] font-medium uppercase tracking-widest text-neutral-500">
      {label}
    </p>
    <p className="font-mono text-lg font-semibold text-neutral-100 tabular-nums mt-1.5">
      {value}
    </p>
  </div>
);

export const WinModal = ({ stats, config, onPlayAgain, onNewPuzzle }: WinModalProps) => {
  const elapsed = stats.endTime ? stats.endTime - stats.startTime : 0;
  const total = config.gridSize * config.gridSize - 1;
  const rating = getRating(stats.moves, total);
  const ratio = (stats.moves / total).toFixed(1);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="win-title"
    >
      <div className="bg-neutral-900 border border-neutral-800 rounded-lg w-full max-w-md animate-fade-in">
        <div className="px-7 sm:px-9 pt-8 pb-7 text-center">
          <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-orange-500">
            Operation complete
          </p>

          <h2
            id="win-title"
            className="mt-3 font-sans text-5xl font-semibold tracking-tight text-neutral-100 leading-none"
          >
            SOLVED
          </h2>

          <p className="text-sm leading-relaxed text-neutral-450 mt-3 max-w-xs mx-auto">
            Every piece was already in the right place. You simply moved them there.
          </p>

          <div className="mt-6 grid grid-cols-3 divide-x divide-neutral-800 border-y border-neutral-800 py-4">
            <StatCell label="Moves" value={String(stats.moves).padStart(3, '0')} />
            <StatCell label="Elapsed" value={formatTime(elapsed)} />
            <StatCell label="Ratio" value={`${ratio}×`} />
          </div>

          <div className="mt-5 flex items-center justify-center gap-3">
            <span className="font-mono text-[11px] font-medium uppercase tracking-widest text-neutral-500">
              Efficiency
            </span>
            <span className="badge badge-orange">{rating.label}</span>
          </div>
          <p className="font-mono text-[11px] tracking-wide text-neutral-500 mt-2 max-w-xs mx-auto leading-relaxed">
            {rating.desc}
          </p>
        </div>

        <div className="px-7 sm:px-9 pb-7 space-y-2">
          <Button variant="primary" size="md" fullWidth onClick={onPlayAgain}>
            Play Again
          </Button>
          <Button variant="ghost" size="md" fullWidth onClick={onNewPuzzle}>
            New Source
          </Button>
        </div>

        <div className="border-t border-neutral-800 px-7 py-2.5 flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-wider text-neutral-500">
            {config.gridSize}×{config.gridSize} · {total} pieces
          </span>
          <span className="font-mono text-[10px] uppercase tracking-wider text-neutral-500">
            {config.imageName.slice(0, 14).toUpperCase()}
          </span>
        </div>
      </div>
    </div>
  );
};
