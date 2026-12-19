import { useId, useState } from 'react';
import { normalizeHex } from '../../utils/colorMath';

interface Props {
  label: string;
  value: string;
  onChange: (hex: string) => void;
}

/** A color picker paired with a hex text box. Invalid text is flagged and never applied. */
export default function ColorField({ label, value, onChange }: Props) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const text = draft ?? value;
  const invalid = draft !== null && normalizeHex(draft) === null;

  return (
    <div>
      <label htmlFor={`${id}-hex`} className="text-sm font-semibold">
        {label}
      </label>
      <div className="mt-1.5 flex items-center gap-2">
        <input
          type="color"
          aria-label={`${label} color picker`}
          value={normalizeHex(value) ?? '#000000'}
          onChange={(event) => {
            setDraft(null);
            onChange(event.target.value.toUpperCase());
          }}
          className="h-11 w-12 cursor-pointer rounded-lg border border-line bg-card p-1"
        />
        <input
          id={`${id}-hex`}
          type="text"
          inputMode="text"
          spellCheck={false}
          autoComplete="off"
          value={text}
          aria-invalid={invalid}
          aria-describedby={invalid ? `${id}-err` : undefined}
          onChange={(event) => {
            const next = event.target.value;
            setDraft(next);
            const hex = normalizeHex(next);
            if (hex) onChange(hex);
          }}
          onBlur={() => setDraft(null)}
          className="field w-32 font-mono uppercase"
        />
      </div>
      {invalid && (
        <p id={`${id}-err`} className="mt-1 text-xs text-coral-dark">
          Enter a hex color such as #1E88E5.
        </p>
      )}
    </div>
  );
}
