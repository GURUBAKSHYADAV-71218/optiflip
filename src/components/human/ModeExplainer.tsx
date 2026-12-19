import { useEffect, useRef } from 'react';
import type { ModeInfo, SimulationMode } from '../../types/simulation';
import { drawSpectrum } from '../../utils/imageProcessor';
import Notice from '../ui/Notice';

export function SpectrumStrip({ mode, strength }: { mode: SimulationMode; strength: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (canvas) drawSpectrum(canvas, mode, strength);
  }, [mode, strength]);
  return (
    <figure>
      <canvas
        ref={ref}
        width={600}
        height={36}
        role="img"
        aria-label="Hue strip from red to violet, drawn through the selected simulation"
        className="block h-9 w-full rounded-lg border border-line"
      />
      <figcaption className="mt-1.5 text-xs text-muted">
        Red-to-violet hue strip passed through the same transform as the image. Hues that merge here are hard to tell apart under this model.
      </figcaption>
    </figure>
  );
}

/** Explanation of the chosen mode. The evidence and limitation notices are always visible. */
export default function ModeExplainer({ info, strength }: { info: ModeInfo; strength: number }) {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-xl text-brand">{info.label}</h3>
        <p className="mt-1 text-sm font-semibold text-ink">{info.cone}</p>
        <p className="mt-2 text-sm leading-relaxed text-muted">{info.detail}</p>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          <span className="font-semibold text-ink">What it affects: </span>
          {info.affects}
        </p>
      </div>
      <SpectrumStrip mode={info.id} strength={strength} />
      <Notice tone="info" title="Evidence">
        {info.evidence}
      </Notice>
      <Notice tone="warn" title="Limitations">
        {info.limitations}
      </Notice>
    </div>
  );
}
