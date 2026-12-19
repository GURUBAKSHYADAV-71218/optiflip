import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/ui/PageHeader';
import Notice from '../components/ui/Notice';
import Slider from '../components/ui/Slider';
import ColorField from '../components/ui/ColorField';
import Icon from '../components/ui/Icon';
import CopyButton from '../components/color/CopyButton';
import FixSuggestion from '../components/color/FixSuggestion';
import PassFail from '../components/color/PassFail';
import Swatch from '../components/color/Swatch';
import WcagTable from '../components/color/WcagTable';
import { analyzePair } from '../utils/accessibility';
import { contrastMatrix } from '../utils/contrast';
import { contrastRatio, deltaE76, hexToRgb, rgbToHex } from '../utils/colorMath';
import { hslToRgb, rgbToHsl } from '../utils/colorSpaces';
import { contrastLevel, formatRatio, parseHexList } from '../utils/colorTools';
import { buildPairReportText, NON_NORMAL_MODES } from '../utils/pairReport';
import { getModeInfo } from '../types/simulation';
import StudyPanel from '../components/study/StudyPanel';
import { STUDY } from '../data/study';

const MATRIX_MAX = 8;
const MATRIX_DEFAULT = ['#244E3B', '#173B30', '#D5A65A', '#E87952', '#363B73', '#F7F0DF'];

function ratioOf(a: string, b: string): number {
  const x = hexToRgb(a);
  const y = hexToRgb(b);
  return x && y ? contrastRatio(x, y) : 1;
}

export default function Contrast() {
  const [fg, setFg] = useState('#244E3B');
  const [bg, setBg] = useState('#F7F0DF');
  const initial = rgbToHsl(hexToRgb('#244E3B') ?? [0, 0, 0]);
  const anchor = useRef<{ h: number; s: number }>({ h: initial[0], s: initial[1] });
  const [lightness, setLightness] = useState(Math.round(initial[2] * 100));
  const [matrixColors, setMatrixColors] = useState<string[]>(MATRIX_DEFAULT);
  const [paste, setPaste] = useState('');
  const [pasteMsg, setPasteMsg] = useState('');

  const ratio = ratioOf(fg, bg);
  const a = hexToRgb(fg);
  const b = hexToRgb(bg);
  const delta = a && b ? deltaE76(a, b) : 0;

  const changeFg = (hex: string) => {
    setFg(hex);
    const rgb = hexToRgb(hex);
    if (rgb) {
      const [h, s, l] = rgbToHsl(rgb);
      anchor.current = { h, s };
      setLightness(Math.round(l * 100));
    }
  };
  const applyLightness = (value: number) => {
    const next = Math.min(100, Math.max(0, value));
    setLightness(next);
    setFg(rgbToHex(hslToRgb([anchor.current.h, anchor.current.s, next / 100])));
  };

  const swap = () => {
    const oldFg = fg;
    changeFg(bg);
    setBg(oldFg);
  };

  const eyes = useMemo(() => {
    const rows = analyzePair(fg, bg, NON_NORMAL_MODES);
    return [{ mode: 'normal' as const, fg, bg, ratio, deltaE: delta, newlyConfusable: false }, ...rows];
  }, [fg, bg, ratio, delta]);

  const cells = useMemo(() => contrastMatrix(matrixColors), [matrixColors]);

  const addPasted = () => {
    const parsed = parseHexList(paste);
    const room = MATRIX_MAX - matrixColors.length;
    const fresh = parsed.colors.filter((c) => !matrixColors.includes(c));
    const taken = fresh.slice(0, Math.max(0, room));
    if (taken.length > 0) setMatrixColors([...matrixColors, ...taken]);
    const notes: string[] = [];
    if (taken.length > 0) notes.push(`Added ${taken.length}.`);
    if (fresh.length > taken.length) notes.push(`${fresh.length - taken.length} not added: the matrix holds at most ${MATRIX_MAX} colors.`);
    if (parsed.rejected.length > 0) notes.push(`Not valid hex: ${parsed.rejected.slice(0, 4).join(', ')}.`);
    if (notes.length === 0) notes.push(parsed.colors.length === 0 ? 'Nothing to add. Type hex values such as #244E3B.' : 'Those colors are already in the matrix.');
    setPasteMsg(notes.join(' '));
    if (taken.length > 0 || parsed.rejected.length === 0) setPaste('');
  };

  const summary = buildPairReportText(fg, bg);

  return (
    <div>
      <PageHeader
        eyebrow="Colour & contrast"
        title="WCAG contrast workbench"
        intro="Pick a text color and a background, see the contrast ratio the way WCAG 2.x defines it, and find the smallest lightness change that reaches a target."
      />
      <div className="mb-6">
        <StudyPanel topic={STUDY.contrast} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
        <div className="min-w-0 space-y-6">
          <section className="card p-5 sm:p-6" aria-labelledby="ct-colors">
            <h2 id="ct-colors" className="text-xl text-brand">Colors</h2>
            <div className="mt-4 space-y-4">
              <ColorField label="Foreground (text)" value={fg} onChange={changeFg} />
              <button type="button" className="btn-secondary btn-sm" onClick={swap}>
                <Icon name="rotate" size={16} />
                Swap foreground and background
              </button>
              <ColorField label="Background" value={bg} onChange={setBg} />
            </div>
            <div className="mt-5 border-t border-line pt-5">
              <Slider
                label="Foreground lightness (HSL)"
                value={lightness}
                onChange={applyLightness}
                min={0}
                max={100}
                help="Moves only the lightness of the foreground. Hue and saturation stay as you picked them."
              />
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className="btn-secondary btn-sm" onClick={() => applyLightness(lightness - 5)}>
                  <Icon name="minus" size={16} />
                  Darker by 5
                </button>
                <button type="button" className="btn-secondary btn-sm" onClick={() => applyLightness(lightness + 5)}>
                  <Icon name="plus" size={16} />
                  Lighter by 5
                </button>
              </div>
            </div>
          </section>

          <section className="card p-5 sm:p-6" aria-labelledby="ct-ratio">
            <h2 id="ct-ratio" className="text-xl text-brand">Result</h2>
            <p className="mt-3 font-display text-4xl font-semibold text-brand tabular" aria-live="polite">
              {formatRatio(ratio)} : 1
            </p>
            <p className="mt-1 text-sm text-muted">Highest level reached for normal text: <span className="font-semibold text-ink">{contrastLevel(ratio)}</span>. Shown to two decimals, rounded down.</p>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-muted">Foreground</dt>
                <dd className="tabular font-mono font-semibold">{fg} · rgb({(a ?? [0, 0, 0]).join(', ')})</dd>
              </div>
              <div>
                <dt className="text-muted">Background</dt>
                <dd className="tabular font-mono font-semibold">{bg} · rgb({(b ?? [0, 0, 0]).join(', ')})</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-muted">Color difference (CIE76 ΔE)</dt>
                <dd className="tabular font-semibold">{delta.toFixed(1)}</dd>
              </div>
            </dl>
            <div className="mt-4">
              <CopyButton text={summary} label="Copy results">Copy results</CopyButton>
            </div>
          </section>
        </div>

        <div className="min-w-0 space-y-6">
          <section className="card p-5 sm:p-6" aria-labelledby="ct-preview">
            <h2 id="ct-preview" className="text-xl text-brand">Live preview</h2>
            <div style={{ backgroundColor: bg, color: fg }} className="mt-4 space-y-4 rounded-2xl border border-line p-5">
              <p style={{ fontSize: '16px' }}>Normal text, 16px. The quick brown fox jumps over the lazy dog.</p>
              <p style={{ fontSize: '24px' }}>Large text, 24px</p>
              <p style={{ fontSize: '18.66px', fontWeight: 700 }}>Bold text, 18.66px (14pt)</p>
              <div style={{ border: `3px solid ${fg}` }} className="inline-block rounded-lg px-4 py-2 font-semibold">
                UI component border
              </div>
            </div>
            <p className="mt-2 text-xs text-muted">The preview uses your two colors directly. Sizes follow the WCAG definition of large text: 24px regular, or about 18.66px bold, and larger.</p>
          </section>

          <section className="card p-5 sm:p-6" aria-labelledby="ct-table">
            <h2 id="ct-table" className="text-xl text-brand">WCAG 2.x thresholds</h2>
            <p className="mt-2 text-sm text-muted">AA needs 4.5 : 1 for normal text and 3 : 1 for large text and UI components. AAA needs 7 : 1 and 4.5 : 1 for text. Ratios are compared before rounding.</p>
            <div className="mt-3"><WcagTable ratio={ratio} /></div>
          </section>

          <section className="card p-5 sm:p-6" aria-labelledby="ct-fix">
            <h2 id="ct-fix" className="text-xl text-brand">Suggest a fix</h2>
            <p className="mt-2 text-sm text-muted">For each target, the smallest lightness change to the foreground (or the background if the foreground cannot get there).</p>
            <div className="mt-4 space-y-4">
              {[3, 4.5, 7].map((target) => (
                <FixSuggestion
                  key={target}
                  fg={fg}
                  bg={bg}
                  target={target}
                  onApply={(change) => (change.changed === 'foreground' ? changeFg(change.hex) : setBg(change.hex))}
                />
              ))}
            </div>
          </section>

          <section className="card p-5 sm:p-6" aria-labelledby="ct-eyes">
            <h2 id="ct-eyes" className="text-xl text-brand">How contrast looks to different eyes</h2>
            <p className="mt-2 text-sm text-muted">The pair under each simulation mode, at that mode's default strength. These are approximations for education.</p>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {eyes.map((row) => (
                <li key={row.mode} className="min-w-0 rounded-xl border border-line p-3">
                  <div style={{ backgroundColor: row.bg, color: row.fg }} className="flex h-14 items-center justify-center rounded-lg border border-line text-xl font-semibold" aria-hidden="true">Aa 123</div>
                  <p className="mt-2 text-sm font-semibold text-ink">{getModeInfo(row.mode).label}</p>
                  <p className="tabular text-xs text-muted">{row.fg} on {row.bg}</p>
                  <p className="tabular text-sm text-ink">
                    {formatRatio(row.ratio)} : 1 · ΔE {row.deltaE.toFixed(1)}
                  </p>
                  <p className="text-sm">AA normal text: <PassFail pass={row.ratio >= 4.5} /></p>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <section className="card mt-6 p-5 sm:p-6" aria-labelledby="ct-matrix">
        <h2 id="ct-matrix" className="text-xl text-brand">Contrast matrix</h2>
        <p className="mt-2 max-w-3xl text-sm text-muted">Each cell is the WCAG ratio for the row color as text on the column color as background. Every cell prints its ratio and a level in words. Ratio is symmetric, so the table mirrors across the diagonal.</p>
        <div className="mt-4 flex flex-wrap items-end gap-3">
          <div className="min-w-0 flex-1 basis-64">
            <label htmlFor="matrix-paste" className="text-sm font-semibold">Add colors (hex, separated by spaces or commas)</label>
            <input id="matrix-paste" className="field mt-1.5 w-full font-mono" value={paste} onChange={(event) => setPaste(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') addPasted(); }} placeholder="#1E88E5, #FDD835" disabled={matrixColors.length >= MATRIX_MAX} />
          </div>
          <button type="button" className="btn-secondary" onClick={addPasted} disabled={matrixColors.length >= MATRIX_MAX}>Add to matrix</button>
          <button type="button" className="btn-secondary" onClick={() => { setMatrixColors(MATRIX_DEFAULT); setPasteMsg('Reset to the sample brand colors.'); }}>Reset to sample</button>
        </div>
        <p role="status" className="mt-2 text-sm text-muted">{pasteMsg || `${matrixColors.length} of ${MATRIX_MAX} colors.`}</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {matrixColors.map((hex) => (
            <li key={hex} className="inline-flex items-center gap-2 rounded-full border border-line bg-card py-1 pl-2 pr-1 text-sm">
              <Swatch hex={hex} className="h-5 w-5" />
              <span className="tabular font-mono">{hex}</span>
              <button type="button" className="btn-ghost btn-sm" aria-label={`Remove ${hex} from the matrix`} onClick={() => setMatrixColors(matrixColors.filter((c) => c !== hex))} disabled={matrixColors.length <= 2}>
                <Icon name="close" size={14} />
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full border-collapse text-left text-sm">
            <caption className="sr-only">Contrast ratios between every pair of listed colors. Rows are text colors, columns are backgrounds.</caption>
            <thead>
              <tr>
                <th scope="col" className="p-2 text-muted">Text ↓ / Background →</th>
                {matrixColors.map((hex) => (
                  <th key={hex} scope="col" className="p-2 font-mono text-xs"><Swatch hex={hex} className="mr-1 h-3 w-3 align-middle" />{hex}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {matrixColors.map((rowHex, row) => (
                <tr key={rowHex} className="border-t border-line/60">
                  <th scope="row" className="p-2 font-mono text-xs"><Swatch hex={rowHex} className="mr-1 h-3 w-3 align-middle" />{rowHex}</th>
                  {matrixColors.map((colHex, column) => {
                    const cell = cells.find((c) => c.row === row && c.column === column);
                    const value = cell?.ratio ?? 1;
                    const pass = value >= 4.5;
                    return (
                      <td key={colHex} className="p-2 align-top">
                        <span className="tabular font-semibold">{formatRatio(value)}</span>
                        <span className="block text-xs text-muted">
                          <Icon name={pass ? 'check' : value >= 3 ? 'info' : 'close'} size={12} className="mr-1 inline" />
                          {contrastLevel(value)}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card prose-lab mt-6 p-5 sm:p-6" aria-labelledby="ct-about">
        <h2 id="ct-about" className="text-xl text-brand">What these numbers mean</h2>
        <p className="mt-3 text-sm leading-relaxed text-ink">
          WCAG 2.x contrast is based on relative luminance: each color is converted to linear light, weighted (0.2126 red, 0.7152 green, 0.0722 blue), and the ratio is (lighter + 0.05) / (darker + 0.05), from 1 to 21. This is the measure the standard requires, so it is the one used here. Other contrast models exist, for example APCA, which has been discussed for future WCAG drafts; they are not used on this page.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-ink">
          ΔE (CIE76) is the straight-line distance between two colors in CIE Lab. It is a rough guide to how different two colors are, not a measure of what any particular person sees, and newer formulas such as CIEDE2000 track perception better.
        </p>
        <Notice tone="info" title="Contrast is not the same as distinguishability" className="mt-4">
          A pair can pass every contrast threshold and still look alike to some people because only hue separates them, and the reverse is also possible. The ratio says nothing about that. To check it, use the <Link to="/accessibility" className="text-brand underline underline-offset-4">Accessibility Analyzer</Link>. Neither tool certifies that a design is accessible.
        </Notice>
      </section>
    </div>
  );
}
