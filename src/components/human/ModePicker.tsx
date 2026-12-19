import { MODES, type SimulationMode } from '../../types/simulation';
import { cx } from '../../utils/cx';

interface Props {
  value: SimulationMode;
  onChange: (mode: SimulationMode) => void;
  name: string;
  legend?: string;
  /** Compact tiles show only the label and category. */
  compact?: boolean;
}

/** Radio-style grid of all eight modes. Native radio inputs give arrow-key navigation for free. */
export default function ModePicker({ value, onChange, name, legend = 'Vision mode', compact = false }: Props) {
  return (
    <fieldset>
      <legend className="text-sm font-semibold text-ink">{legend}</legend>
      <div className={cx('mt-2 grid gap-2', compact ? 'grid-cols-2' : 'sm:grid-cols-2')}>
        {MODES.map((mode) => (
          <label key={mode.id} className="relative block min-w-0 cursor-pointer">
            <input
              type="radio"
              name={name}
              value={mode.id}
              checked={value === mode.id}
              onChange={() => onChange(mode.id)}
              className="peer sr-only"
            />
            <span className="flex h-full min-h-11 flex-col rounded-xl border border-line bg-card px-3 py-2 transition-colors hover:bg-sage peer-checked:border-forest peer-checked:bg-sage peer-checked:ring-2 peer-checked:ring-forest peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-indigo">
              <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span className="text-sm font-semibold text-ink">{mode.label}</span>
                {mode.rare && <span className="rounded-full bg-saffron/30 px-2 py-0.5 text-[11px] font-semibold text-ink">Rare type</span>}
              </span>
              <span className="text-xs text-muted">{mode.category}</span>
              {!compact && <span className="mt-0.5 text-xs text-muted">{mode.summary}</span>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
