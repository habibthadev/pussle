import type { Difficulty } from '@/types';
import { DIFFICULTY_CONFIG } from '@/lib/puzzle';

interface DifficultySelectorProps {
  readonly value: Difficulty;
  readonly onChange: (d: Difficulty) => void;
}

const difficulties: Difficulty[] = ['easy', 'medium', 'hard'];

export const DifficultySelector = ({ value, onChange }: DifficultySelectorProps) => (
  <div className="segmented" role="radiogroup" aria-label="Grid density">
    {difficulties.map((d) => {
      const cfg = DIFFICULTY_CONFIG[d];
      const active = value === d;
      return (
        <button
          key={d}
          type="button"
          role="radio"
          aria-checked={active}
          onClick={() => onChange(d)}
          className={['segmented-item', active ? 'is-active' : ''].filter(Boolean).join(' ')}
        >
          <span>{cfg.label}</span>
          <span className="segmented-item-sub">
            {cfg.grid}×{cfg.grid} · {cfg.grid * cfg.grid - 1}
          </span>
        </button>
      );
    })}
  </div>
);
