import { cx } from '../../utils/cx';

interface Props<T extends string> {
  label: string;
  options: ReadonlyArray<{ id: T; label: string }>;
  value: T;
  onChange: (id: T) => void;
}

/** A group of toggle buttons where exactly one is pressed. */
export default function Segmented<T extends string>({ label, options, value, onChange }: Props<T>) {
  return (
    <div role="group" aria-label={label} className="inline-flex flex-wrap rounded-full border border-line bg-card p-1">
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={value === option.id}
          onClick={() => onChange(option.id)}
          className={cx('min-h-9 rounded-full px-3.5 text-sm font-semibold transition-colors', value === option.id ? 'bg-forest text-ivory' : 'text-brand hover:bg-sage')}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
