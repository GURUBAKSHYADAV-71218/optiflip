import { useState } from 'react';
import { catchForLinearRgb } from '../../utils/visionModel';
import { channelToLinear } from '../../utils/colorMath';
import type { Receptor } from '../../data/animals';

function parse(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Relative response of each sourced receptor to a display colour, using the same model as the preview. */
export default function CatchExplorer({ receptors }: { receptors: Receptor[] }) {
  const [hex, setHex] = useState('#d9482b');
  const drawn = receptors.filter((r) => r.peakNm !== null);
  const [r, g, b] = parse(hex);
  const values = catchForLinearRgb(drawn.map((x) => x.peakNm as number), [channelToLinear(r), channelToLinear(g), channelToLinear(b)]);
  return (
    <div>
      <label className="flex items-center gap-3 text-sm font-semibold text-ink">
        Pick a screen colour
        <input type="color" value={hex} onChange={(e) => setHex(e.target.value)} className="h-10 w-14 cursor-pointer rounded border border-line bg-card" />
        <span className="font-mono text-muted">{hex.toUpperCase()}</span>
      </label>
      <ul className="mt-3 space-y-2">
        {drawn.map((rec, i) => (
          <li key={rec.label}>
            <div className="flex justify-between text-sm"><span>{rec.label} ({rec.peakNm} nm)</span><span className="font-mono">{values[i].toFixed(2)}</span></div>
            <div className="h-2.5 overflow-hidden rounded-full bg-sage" role="img" aria-label={`${rec.label} response ${values[i].toFixed(2)} of 1`}>
              <div className="h-full rounded-full bg-forest" style={{ width: `${Math.min(100, values[i] * 100)}%` }} />
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-muted">Values are relative to a white screen (white gives 1 for every receptor). They describe the model's receptor catch for a screen colour, not what the animal experiences.</p>
    </div>
  );
}
