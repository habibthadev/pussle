import { useTimer } from '@/hooks/useTimer';
import { formatTime, getCompletionPercentage } from '@/lib/puzzle';
import type { GameStats as GameStatsType, PuzzlePiece } from '@/types';

interface GameStatsProps {
  readonly stats: GameStatsType;
  readonly isComplete: boolean;
  readonly pieces: PuzzlePiece[];
}

const pad = (n: number, len = 4) => String(n).padStart(len, '0');

export const GameStats = ({ stats, isComplete, pieces }: GameStatsProps) => {
  const { elapsed } = useTimer(stats.startTime || null, isComplete);
  const displayElapsed = isComplete && stats.endTime
    ? stats.endTime - stats.startTime
    : elapsed;
  const pct = getCompletionPercentage(pieces);

  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
      <div className="flex items-baseline gap-2">
        <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-neutral-500">
          Moves
        </span>
        <span className="font-mono text-sm font-semibold text-neutral-100 tabular-nums">
          {pad(stats.moves)}
        </span>
      </div>

      <div className="flex items-baseline gap-2">
        <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-neutral-500">
          Elapsed
        </span>
        <span className="font-mono text-sm font-semibold text-neutral-100 tabular-nums">
          {formatTime(displayElapsed)}
        </span>
      </div>

      <div className="flex items-center gap-2 min-w-[120px]">
        <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-neutral-500">
          Resolved
        </span>
        <div className="flex-1 h-[2px] bg-neutral-800 overflow-hidden rounded-full">
          <div
            className="h-full bg-orange-500 transition-colors duration-200"
            style={{ width: `${pct}%` }}
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${pct}% complete`}
          />
        </div>
        <span className="font-mono text-[11px] font-medium text-orange-500 tabular-nums w-8 text-right">
          {pct}%
        </span>
      </div>
    </div>
  );
};
