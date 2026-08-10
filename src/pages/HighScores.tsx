import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { getScores, clearScores, type ScoreRecord } from '@/lib/scores';
import { formatTime } from '@/lib/puzzle';
import type { Difficulty } from '@/types';

type Filter = 'all' | Difficulty;

const filters: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'easy', label: 'Easy' },
  { id: 'medium', label: 'Medium' },
  { id: 'hard', label: 'Hard' },
];

const formatDate = (iso: string): string => {
  try {
    return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  } catch {
    return '—';
  }
};

const RankRow = ({ rank, score }: { rank: number; score: ScoreRecord }) => (
  <li
    className={[
      'flex items-center gap-3 sm:gap-4 px-4 py-3 border border-neutral-800 rounded-lg',
      rank === 1 ? 'bg-neutral-900' : 'bg-transparent',
    ].join(' ')}
  >
    <span
      className={[
        'font-mono text-xs font-semibold w-7 shrink-0',
        rank === 1 ? 'text-orange-500' : 'text-neutral-500',
      ].join(' ')}
    >
      {String(rank).padStart(2, '0')}
    </span>

    <div className="flex items-baseline gap-2 shrink-0">
      <span className="font-mono text-base font-semibold text-neutral-100 tabular-nums">
        {String(score.moves).padStart(3, '0')}
      </span>
      <span className="font-mono text-[10px] uppercase tracking-wider text-neutral-500">
        moves
      </span>
    </div>

    <div className="flex items-baseline gap-2 shrink-0">
      <span className="font-mono text-base font-semibold text-neutral-100 tabular-nums">
        {formatTime(score.elapsedMs)}
      </span>
      <span className="font-mono text-[10px] uppercase tracking-wider text-neutral-500">
        elapsed
      </span>
    </div>

    <span
      className={[
        'badge ml-auto shrink-0',
        score.difficulty === 'easy' && 'badge-blue',
        score.difficulty === 'medium' && 'badge-orange',
      ].join(' ')}
    >
      {score.difficulty} · {score.gridSize}×{score.gridSize}
    </span>

    <span className="font-mono text-[11px] tracking-wide text-neutral-450 max-w-[90px] sm:max-w-[160px] truncate shrink-0">
      {score.imageName.toUpperCase()}
    </span>

    <span className="font-mono text-[11px] tracking-wide text-neutral-500 w-12 shrink-0 hidden sm:block">
      {formatDate(score.date)}
    </span>
  </li>
);

export const HighScores = () => {
  const [scores, setScores] = useState<ScoreRecord[]>(() => getScores());
  const [filter, setFilter] = useState<Filter>('all');

  const filtered = useMemo(
    () => (filter === 'all' ? scores : scores.filter((s) => s.difficulty === filter)),
    [scores, filter],
  );

  const totals = useMemo(() => {
    const bestMoves = scores.length > 0 ? scores[0].moves : null;
    const bestTime = scores.length > 0 ? scores[0].elapsedMs : null;
    return { solves: scores.length, bestMoves, bestTime };
  }, [scores]);

  const handleClear = () => {
    if (window.confirm('Erase every recorded solve on this device?')) {
      clearScores();
      setScores([]);
    }
  };

  return (
    <main className="max-w-2xl mx-auto px-5 sm:px-6 lg:px-8 py-12 sm:py-16">
      <p className="font-mono text-xs font-medium uppercase tracking-widest text-neutral-500">
        Archive — local
      </p>
      <h1 className="mt-4 font-sans text-4xl font-semibold tracking-tight text-neutral-100 leading-none">
        HIGH SCORES
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-neutral-450 max-w-md">
        Best solves recorded on this device. Nothing leaves the browser.
        Lower moves win; elapsed time breaks the tie.
      </p>

      <div className="mt-8 grid grid-cols-3 gap-3 max-w-md">
        <div className="rounded-lg border border-neutral-800 bg-neutral-900 px-4 py-3">
          <p className="font-mono text-[10px] uppercase tracking-widest text-neutral-500">Solves</p>
          <p className="font-mono text-2xl font-semibold text-neutral-100 tabular-nums mt-1.5">
            {String(totals.solves).padStart(2, '0')}
          </p>
        </div>
        <div className="rounded-lg border border-neutral-800 bg-neutral-900 px-4 py-3">
          <p className="font-mono text-[10px] uppercase tracking-widest text-neutral-500">Best moves</p>
          <p className="font-mono text-2xl font-semibold text-neutral-100 tabular-nums mt-1.5">
            {totals.bestMoves !== null ? String(totals.bestMoves).padStart(3, '0') : '—'}
          </p>
        </div>
        <div className="rounded-lg border border-neutral-800 bg-neutral-900 px-4 py-3">
          <p className="font-mono text-[10px] uppercase tracking-widest text-neutral-500">Best time</p>
          <p className="font-mono text-2xl font-semibold text-neutral-100 tabular-nums mt-1.5">
            {totals.bestTime !== null ? formatTime(totals.bestTime) : '—'}
          </p>
        </div>
      </div>

      <div className="mt-10 flex items-center justify-between gap-4 flex-wrap">
        <div className="flex gap-2">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={[
                'btn btn-sm',
                filter === f.id ? 'btn-secondary' : 'btn-ghost',
              ].join(' ')}
            >
              {f.label}
            </button>
          ))}
        </div>
        {scores.length > 0 && (
          <Button variant="ghost" size="sm" onClick={handleClear}>
            Clear archive
          </Button>
        )}
      </div>

      <div className="mt-6">
        {filtered.length === 0 ? (
          <div className="rounded-lg border border-dashed border-neutral-700 px-6 py-12 text-center">
            <p className="font-mono text-xs font-medium uppercase tracking-widest text-neutral-500">
              {scores.length === 0 ? 'No solves recorded' : 'Nothing in this bracket yet'}
            </p>
            <p className="font-mono text-[11px] tracking-wide text-neutral-450 mt-2 max-w-xs mx-auto">
              {scores.length === 0
                ? 'Every finished puzzle lands here automatically. The board is waiting.'
                : 'Finish a puzzle on this difficulty and it will appear here.'}
            </p>
            <Link to="/" className="inline-block mt-6">
              <Button variant="primary" size="md">
                Begin the solve
              </Button>
            </Link>
          </div>
        ) : (
          <ul className="space-y-2">
            {filtered.slice(0, 10).map((score, i) => (
              <RankRow key={score.id} rank={i + 1} score={score} />
            ))}
          </ul>
        )}
      </div>

      <p className="font-mono text-[10px] uppercase tracking-widest text-neutral-600 mt-8">
        Records persist on this device only — cleared with the archive button or site data
      </p>
    </main>
  );
};
