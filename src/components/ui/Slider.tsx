import { useId } from 'react';

interface Props {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  help?: string;
  disabled?: boolean;
  id?: string;
}

export default function Slider({ label, value, onChange, min = 0, max = 100, step = 1, unit = '%', help, disabled, id }: Props) {
  const auto = useId();
  const inputId = id ?? `slider-${auto}`;
  const helpId = `${inputId}-help`;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={inputId} className="text-sm font-semibold text-ink">
          {label}
        </label>
        <output htmlFor={inputId} className="tabular text-sm font-semibold text-brand">
          {value}
          {unit}
        </output>
      </div>
      <input
        id={inputId}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        aria-describedby={help ? helpId : undefined}
        onChange={(event) => onChange(Number(event.target.value))}
        className="mt-2 h-2 w-full cursor-pointer accent-forest disabled:cursor-not-allowed disabled:opacity-50"
      />
      {help && (
        <p id={helpId} className="mt-1.5 text-xs leading-relaxed text-muted">
          {help}
        </p>
      )}
    </div>
  );
}
