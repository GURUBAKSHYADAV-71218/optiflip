import { WAVELENGTHS, sensitivityCurve } from '../../utils/visionModel';
import type { Receptor } from '../../data/animals';

const COLORS = ['#363B73', '#244E3B', '#B8441F', '#8a6a1f', '#6b3f8a'];
const W = 560;
const H = 220;
const PAD = { l: 38, r: 12, t: 12, b: 34 };

/** Govardovskii A1 template curves drawn for every receptor that has a numeric peak. Dashed = indicative peak. */
export default function SensitivityChart({ receptors, name }: { receptors: Receptor[]; name: string }) {
  const drawn = receptors.filter((r) => r.peakNm !== null);
  const x = (nm: number) => PAD.l + ((nm - 380) / 400) * (W - PAD.l - PAD.r);
  const y = (v: number) => PAD.t + (1 - Math.min(v, 1.05) / 1.05) * (H - PAD.t - PAD.b);
  const ticks = [400, 450, 500, 550, 600, 650, 700, 750];
  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Modelled spectral sensitivity of ${name} receptors: ${drawn.map((r) => `${r.label} peak ${r.peakNm} nanometres`).join(', ')}.`} className="h-auto w-full">
        <rect x={PAD.l} y={PAD.t} width={W - PAD.l - PAD.r} height={H - PAD.t - PAD.b} fill="#FFFBF2" stroke="#E2D4B8" />
        {ticks.map((t) => (
          <g key={t}>
            <line x1={x(t)} x2={x(t)} y1={PAD.t} y2={H - PAD.b} stroke="#E2D4B8" strokeWidth="0.6" />
            <text x={x(t)} y={H - PAD.b + 14} textAnchor="middle" fontSize="11" fill="#5C5646">{t}</text>
          </g>
        ))}
        <text x={(W + PAD.l) / 2} y={H - 4} textAnchor="middle" fontSize="11" fill="#5C5646">Wavelength (nm)</text>
        <text x="12" y={H / 2} fontSize="11" fill="#5C5646" transform={`rotate(-90 12 ${H / 2})`} textAnchor="middle">Relative sensitivity</text>
        {drawn.map((r, i) => {
          const d = sensitivityCurve(r.peakNm as number).map((v, k) => `${k === 0 ? 'M' : 'L'}${x(WAVELENGTHS[k]).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
          return <path key={r.label} d={d} fill="none" stroke={COLORS[i % COLORS.length]} strokeWidth="2.2" strokeDasharray={r.indicative ? '6 4' : undefined} />;
        })}
      </svg>
      <figcaption className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {drawn.map((r, i) => (
          <span key={r.label} className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="inline-block h-0.5 w-5" style={{ background: COLORS[i % COLORS.length] }} />
            {r.label}, {r.peakNm} nm{r.indicative ? ' (indicative)' : ''}
          </span>
        ))}
      </figcaption>
      <p className="mt-1 text-xs text-muted">Curves are the Govardovskii et al. (2000) A1 template drawn at each sourced peak. Templates describe pigment sensitivity, not whole-eye vision (lens, oil droplets and neural processing are not included). Dashed lines mark values that are not pigment peaks.</p>
    </figure>
  );
}
