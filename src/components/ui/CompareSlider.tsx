import { useEffect, useRef, useState } from 'react';

interface Props {
  before: HTMLCanvasElement | null;
  after: HTMLCanvasElement | null;
  beforeLabel: string;
  afterLabel: string;
  /** Short description of the scene, for assistive technology. */
  description: string;
  initial?: number;
}

function Layer({ source, className }: { source: HTMLCanvasElement | null; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const target = ref.current;
    if (!target || !source) return;
    target.width = source.width;
    target.height = source.height;
    target.getContext('2d')?.drawImage(source, 0, 0);
  }, [source]);
  return <canvas ref={ref} aria-hidden="true" className={className} />;
}

/**
 * Before/after comparison. A native range input covers the image, so mouse, touch and
 * keyboard (arrow keys, Home, End, PageUp, PageDown) all work without extra handlers.
 */
export default function CompareSlider({ before, after, beforeLabel, afterLabel, description, initial = 50 }: Props) {
  const [position, setPosition] = useState(initial);
  const ratio = before && before.width > 0 ? before.height / before.width : 0.625;

  return (
    <div>
      <div
        className="relative w-full overflow-hidden rounded-2xl border border-line bg-card shadow-soft focus-within:outline focus-within:outline-[3px] focus-within:outline-offset-2 focus-within:outline-indigo"
        style={{ aspectRatio: `${1 / ratio}` }}
      >
        <Layer source={after} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}>
          <Layer source={before} className="absolute inset-0 h-full w-full object-cover" />
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-0.5 bg-ivory shadow-[0_0_0_1px_rgb(23_59_48/0.5)]" style={{ left: `${position}%` }}>
          <span className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-ivory bg-forest text-xs font-bold text-ivory shadow-lift">
            ⇄
          </span>
        </div>
        <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-deep/85 px-2.5 py-1 text-xs font-semibold text-ivory">{beforeLabel}</span>
        <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-deep/85 px-2.5 py-1 text-xs font-semibold text-ivory">{afterLabel}</span>
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={position}
          onChange={(event) => setPosition(Number(event.target.value))}
          aria-label={`Comparison position. ${description} Left shows ${beforeLabel}, right shows ${afterLabel}.`}
          aria-valuetext={`${position}% ${beforeLabel}, ${100 - position}% ${afterLabel}`}
          className="absolute inset-0 z-10 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>
    </div>
  );
}
