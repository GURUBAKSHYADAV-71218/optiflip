import { getModeInfo, type SimulationMode } from '../types/simulation';
import { deltaE76, hexToRgb } from './colorMath';
import { SIMILARITY_DELTA_E, KEPT_FRACTION, type SimilarPair } from './accessibility';
import { PAIR_REPORT_NOTE } from './pairReport';

export interface ReportColor {
  hex: string;
  share: number;
}
export interface ModePairs {
  mode: SimulationMode;
  pairs: SimilarPair[];
}

const pct = (share: number) => `${(share * 100).toFixed(1)}%`;
const round1 = (n: number) => Math.round(n * 10) / 10;

function originalDelta(a: string, b: string): number {
  const x = hexToRgb(a);
  const y = hexToRgb(b);
  return x && y ? deltaE76(x, y) : 0;
}

/** Plain-text report for the image tab. Only values already shown on the page. */
export function buildImageReportText(imageLabel: string, palette: readonly ReportColor[], byMode: readonly ModePairs[]): string {
  const lines: string[] = ['OptiFlip image colour check', `Source: ${imageLabel}`, '', 'Extracted colours:'];
  for (const c of palette) lines.push(`  ${c.hex}  ${pct(c.share)}`);
  lines.push('', `Pairs flagged (simulated ΔE76 under ${SIMILARITY_DELTA_E}, or a distinguishable pair keeping ${KEPT_FRACTION * 100}% or less of its original ΔE):`);
  if (byMode.length === 0) lines.push('  No simulation selected.');
  for (const m of byMode) {
    lines.push(`  ${getModeInfo(m.mode).label}:`);
    if (m.pairs.length === 0) lines.push('    none flagged');
    for (const p of m.pairs) {
      const a = palette[p.a]?.hex ?? '?';
      const b = palette[p.b]?.hex ?? '?';
      lines.push(`    ${a} and ${b}: simulated ΔE ${round1(p.deltaE)}, original ΔE ${round1(originalDelta(a, b))}, ${p.newlyConfusable ? 'newly confusable' : 'already close'}`);
    }
  }
  lines.push('', PAIR_REPORT_NOTE);
  return lines.join('\n');
}

export function buildImageReportJson(imageLabel: string, palette: readonly ReportColor[], byMode: readonly ModePairs[], generatedAt = new Date()): string {
  return JSON.stringify(
    {
      app: 'OptiFlip',
      kind: 'image-color-check',
      generatedAt: generatedAt.toISOString(),
      source: imageLabel,
      thresholds: { similarDeltaE76Below: SIMILARITY_DELTA_E, keptFractionAtMost: KEPT_FRACTION },
      colors: palette.map((c) => ({ hex: c.hex, sharePercent: round1(c.share * 100) })),
      flaggedPairs: byMode.map((m) => ({
        mode: m.mode,
        label: getModeInfo(m.mode).label,
        pairs: m.pairs.map((p) => ({
          a: palette[p.a]?.hex ?? null,
          b: palette[p.b]?.hex ?? null,
          simulatedDeltaE76: round1(p.deltaE),
          originalDeltaE76: round1(originalDelta(palette[p.a]?.hex ?? '', palette[p.b]?.hex ?? '')),
          newlyConfusable: p.newlyConfusable,
        })),
      })),
      note: PAIR_REPORT_NOTE,
    },
    null,
    2,
  );
}
