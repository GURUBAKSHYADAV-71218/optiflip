import { getModeInfo, SIMULATION_MODE_IDS, type SimulationMode } from '../types/simulation';
import { analyzePair } from './accessibility';
import { contrastRatio, deltaE76, hexToRgb, wcagChecks } from './colorMath';
import { formatRatio } from './colorTools';

export const PAIR_REPORT_NOTE =
  'Contrast ratio (WCAG 2.x) and color distinguishability are separate checks. The "may be hard to tell apart" flag is a rule of thumb, not a standard. Simulations are approximations for education. This is not a certification of accessibility.';

export const NON_NORMAL_MODES: readonly SimulationMode[] = SIMULATION_MODE_IDS.filter((id) => id !== 'normal');

interface PairData {
  fg: string;
  bg: string;
  ratio: number;
  deltaE: number;
  checks: ReturnType<typeof wcagChecks>;
  modes: ReturnType<typeof analyzePair>;
}

function collect(fgHex: string, bgHex: string, modes: readonly SimulationMode[]): PairData | null {
  const fg = hexToRgb(fgHex);
  const bg = hexToRgb(bgHex);
  if (!fg || !bg) return null;
  const ratio = contrastRatio(fg, bg);
  return { fg: fgHex, bg: bgHex, ratio, deltaE: deltaE76(fg, bg), checks: wcagChecks(ratio), modes: analyzePair(fgHex, bgHex, modes) };
}

export function buildPairReportText(fgHex: string, bgHex: string, modes: readonly SimulationMode[] = NON_NORMAL_MODES): string {
  const data = collect(fgHex, bgHex, modes);
  if (!data) return '';
  const lines = [
    'OptiFlip color pair check',
    `Foreground ${data.fg}, background ${data.bg}`,
    `WCAG 2.x contrast ratio: ${formatRatio(data.ratio)}:1`,
    `Color difference (CIE76 ΔE): ${data.deltaE.toFixed(1)}`,
    '',
    ...data.checks.map((c) => `${c.label} (needs ${c.required}:1): ${c.pass ? 'pass' : 'fail'}`),
    '',
    'Under simulation (approximate):',
    ...data.modes.map(
      (m) =>
        `${getModeInfo(m.mode).label}: ${m.fg} on ${m.bg}, ratio ${formatRatio(m.ratio)}:1, ΔE ${m.deltaE.toFixed(1)}, ${
          m.newlyConfusable ? 'may be hard to tell apart (rule of thumb)' : 'not flagged'
        }`,
    ),
    '',
    PAIR_REPORT_NOTE,
  ];
  return lines.join('\n');
}

export function buildPairReportJson(fgHex: string, bgHex: string, modes: readonly SimulationMode[] = NON_NORMAL_MODES, generatedAt = new Date()): string {
  const data = collect(fgHex, bgHex, modes);
  if (!data) return '{}';
  return JSON.stringify(
    {
      app: 'OptiFlip',
      kind: 'color-pair-check',
      generatedAt: generatedAt.toISOString(),
      foreground: data.fg,
      background: data.bg,
      wcagContrastRatio: Math.floor(data.ratio * 100 + 1e-9) / 100,
      deltaE76: Math.round(data.deltaE * 10) / 10,
      wcagChecks: data.checks,
      simulations: data.modes.map((m) => ({
        mode: m.mode,
        label: getModeInfo(m.mode).label,
        foreground: m.fg,
        background: m.bg,
        contrastRatio: Math.floor(m.ratio * 100 + 1e-9) / 100,
        deltaE76: Math.round(m.deltaE * 10) / 10,
        mayBeHardToTellApart: m.newlyConfusable,
      })),
      note: PAIR_REPORT_NOTE,
    },
    null,
    2,
  );
}
