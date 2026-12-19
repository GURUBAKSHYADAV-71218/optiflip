import type { CSSProperties } from 'react';

interface Props {
  fg: string;
  bg: string;
  caption: string;
  large?: boolean;
}

/** A foreground-on-background sample. The hex values are always printed, so meaning never depends on hue alone. */
export default function PairSample({ fg, bg, caption, large }: Props) {
  const style: CSSProperties = { color: fg, backgroundColor: bg };
  return (
    <figure className="min-w-0">
      <div style={style} className={`flex items-center justify-center rounded-xl border border-line px-3 ${large ? 'h-24 text-3xl' : 'h-16 text-2xl'} font-semibold`} aria-hidden="true">
        Aa 123
      </div>
      <figcaption className="mt-1.5 text-xs text-muted">
        <span className="font-semibold text-ink">{caption}</span>
        <span className="tabular block font-mono">
          {fg} on {bg}
        </span>
      </figcaption>
    </figure>
  );
}
