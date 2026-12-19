import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/ui/PageHeader';
import Notice from '../components/ui/Notice';
import Slider from '../components/ui/Slider';
import ColorField from '../components/ui/ColorField';
import UploadDropzone from '../components/ui/UploadDropzone';
import Icon from '../components/ui/Icon';
import CopyButton from '../components/color/CopyButton';
import Swatch from '../components/color/Swatch';
import { useModeState } from '../hooks/useModeState';
import { usePassport } from '../hooks/usePassport';
import { MAX_COLORS_PER_PALETTE, MAX_SAVED_PALETTES, updatePassport } from '../lib/passport';
import { findSimilarPairs, simulateHex } from '../utils/accessibility';
import { withBrandPalette } from '../utils/brandPalette';
import { canvasToBlob, createCanvas, downloadBlob, downscaleCanvas } from '../utils/canvas';
import { hexToRgb } from '../utils/colorMath';
import { describeColor } from '../utils/colorSpaces';
import { makePaletteId, mergeColors, paletteVariations } from '../utils/colorTools';
import { extractPalette, type ExtractedColor } from '../utils/extractPalette';
import { loadImageToCanvas, validateImageFile } from '../utils/imageFile';
import { CURATED_PALETTES, MAX_PALETTE_COLORS, paletteToCssVariables, paletteToJson } from '../utils/palettes';
import { MODES, type SimulationMode } from '../types/simulation';
import StudyPanel from '../components/study/StudyPanel';
import { STUDY } from '../data/study';

const PALETTES = withBrandPalette(CURATED_PALETTES);
const RGB_FALLBACK: readonly [number, number, number] = [0, 0, 0];

function rgbText(hex: string): string {
  const rgb = hexToRgb(hex) ?? RGB_FALLBACK;
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
}

export default function Palette() {
  const { mode, value, setMode, setValue, info } = useModeState('deuteranopia');
  const strength = value / 100;
  const passport = usePassport();

  const [colors, setColors] = useState<string[]>(() => PALETTES[0].colors.map((c) => c.hex));
  const [name, setName] = useState('My palette');
  const [status, setStatus] = useState('');
  const [extracted, setExtracted] = useState<{ label: string; colors: ExtractedColor[] } | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [baseIndex, setBaseIndex] = useState(0);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [extractCount, setExtractCount] = useState(6);

  const simulated = useMemo(() => colors.map((hex) => simulateHex(hex, mode, strength)), [colors, mode, strength]);
  const pairs = useMemo(
    () => findSimilarPairs(colors.map((c) => hexToRgb(c) ?? RGB_FALLBACK), simulated.map((c) => hexToRgb(c) ?? RGB_FALLBACK)),
    [colors, simulated],
  );
  const base = colors[Math.min(baseIndex, colors.length - 1)] ?? '#244E3B';
  const variations = useMemo(() => paletteVariations(base), [base]);

  const addColors = (incoming: readonly string[], source: string) => {
    const result = mergeColors(colors, incoming, MAX_PALETTE_COLORS);
    setColors(result.colors);
    const parts = [`Added ${result.added} color${result.added === 1 ? '' : 's'} from ${source}.`];
    if (result.skipped > 0) parts.push(`${result.skipped} not added: the working palette holds at most ${MAX_PALETTE_COLORS} colors.`);
    setStatus(parts.join(' '));
  };

  const onFile = async (file: File) => {
    const problem = validateImageFile(file);
    if (problem) {
      setUploadError(problem);
      return;
    }
    setUploadError(null);
    setBusy(true);
    try {
      const loaded = await loadImageToCanvas(file);
      const small = downscaleCanvas(loaded.canvas, 240);
      const ctx = small.getContext('2d');
      if (!ctx) throw new Error('Canvas is not available in this browser.');
      const found = extractPalette(ctx.getImageData(0, 0, small.width, small.height).data, extractCount);
      setExtracted({ label: loaded.name, colors: found });
      const result = mergeColors(colors, found.map((f) => f.hex), MAX_PALETTE_COLORS);
      setColors(result.colors);
      setStatus(
        `Extracted ${found.length} colors from ${loaded.name} and added ${result.added} to the working palette.` +
          (result.skipped > 0 ? ` ${result.skipped} did not fit (limit ${MAX_PALETTE_COLORS}).` : ''),
      );
    } catch (e) {
      setUploadError(e instanceof Error ? e.message : 'This image could not be read.');
    } finally {
      setBusy(false);
    }
  };

  const exportRows = () => colors.map((hex, i) => ({ name: describeColor(hex), original: hex, simulated: simulated[i] }));

  const downloadJson = () => {
    const json = paletteToJson(name || 'Palette', info.label, info.controlLabel, value, exportRows());
    downloadBlob(new Blob([json], { type: 'application/json' }), 'optiflip-palette.json');
    setStatus('Palette downloaded as optiflip-palette.json.');
  };

  const cssText = () => paletteToCssVariables(name || 'Palette', colors.map((hex) => ({ name: describeColor(hex), hex })));
  const downloadCss = () => {
    downloadBlob(new Blob([cssText()], { type: 'text/css' }), 'optiflip-palette.css');
    setStatus('Palette downloaded as optiflip-palette.css.');
  };

  const downloadPng = async () => {
    try {
      const cell = 120;
      const cols = Math.min(colors.length, 6);
      const rows = Math.ceil(colors.length / cols);
      const rowH = 2 * 70 + 50;
      const canvas = createCanvas(cols * cell + 20, rows * rowH + 56);
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas is not available in this browser.');
      ctx.fillStyle = '#F7F0DF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#173B30';
      ctx.font = '600 16px sans-serif';
      ctx.fillText(`${name || 'Palette'} · top: original, bottom: ${info.label} (${value}%), approximate`, 10, 28);
      ctx.font = '12px monospace';
      colors.forEach((hex, i) => {
        const x = 10 + (i % cols) * cell;
        const y = 44 + Math.floor(i / cols) * rowH;
        ctx.fillStyle = hex;
        ctx.fillRect(x, y, cell - 10, 70);
        ctx.fillStyle = simulated[i];
        ctx.fillRect(x, y + 70, cell - 10, 70);
        ctx.strokeStyle = '#173B30';
        ctx.strokeRect(x + 0.5, y + 0.5, cell - 11, 139);
        ctx.fillStyle = '#1B2A24';
        ctx.fillText(hex, x, y + 156);
        ctx.fillText(simulated[i], x, y + 170);
      });
      downloadBlob(await canvasToBlob(canvas), 'optiflip-palette.png');
      setStatus('Swatch sheet downloaded as optiflip-palette.png.');
    } catch (e) {
      setStatus(e instanceof Error ? e.message : 'The PNG could not be created.');
    }
  };

  const save = () => {
    const trimmed = name.trim() || 'Untitled palette';
    if (passport.savedPalettes.length >= MAX_SAVED_PALETTES) {
      setStatus(`The Vision Passport holds at most ${MAX_SAVED_PALETTES} palettes. Delete one first.`);
      return;
    }
    const kept = colors.slice(0, MAX_COLORS_PER_PALETTE);
    const ok = updatePassport((draft) => ({
      ...draft,
      savedPalettes: [...draft.savedPalettes, { id: makePaletteId(), name: trimmed.slice(0, 60), colors: kept, savedAt: new Date().toISOString() }],
    }));
    setStatus(ok ? `Saved "${trimmed}" to your Vision Passport on this device.` : 'Your browser refused to store the palette. It is kept for this visit only.');
  };

  const remove = (id: string) => {
    updatePassport((draft) => ({ ...draft, savedPalettes: draft.savedPalettes.filter((p) => p.id !== id) }));
    setConfirmId(null);
    setStatus('Saved palette deleted.');
  };

  const setColorAt = (index: number, hex: string) => setColors(colors.map((c, i) => (i === index ? hex : c)));

  return (
    <div>
      <PageHeader
        eyebrow="Palette explorer"
        title="Test a palette under different color vision"
        intro="Build or load a palette, see each color next to its approximate simulation, spot pairs that may merge, and save the result to your Vision Passport."
      />
      <div className="mb-6">
        <StudyPanel topic={STUDY.palette} />
      </div>
      <p role="status" aria-live="polite" className="mb-4 min-h-6 text-sm font-medium text-brand">{status}</p>

      <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
        <div className="min-w-0 space-y-6">
          <section className="card p-5 sm:p-6" aria-labelledby="pl-sim">
            <h2 id="pl-sim" className="text-xl text-brand">Simulation</h2>
            <div className="mt-3">
              <label htmlFor="pl-mode" className="text-sm font-semibold">Color vision type</label>
              <select id="pl-mode" className="field mt-1.5 w-full" value={mode} onChange={(event) => setMode(event.target.value as SimulationMode)}>
                {MODES.map((m) => (
                  <option key={m.id} value={m.id}>{m.label}</option>
                ))}
              </select>
            </div>
            <div className="mt-4">
              <Slider label={info.controlLabel} value={value} onChange={setValue} disabled={info.kind === 'reference'} help={info.controlHelp} />
            </div>
          </section>

          <section className="card p-5 sm:p-6" aria-labelledby="pl-start">
            <h2 id="pl-start" className="text-xl text-brand">Start from a palette</h2>
            <ul className="mt-3 space-y-3">
              {PALETTES.map((palette) => (
                <li key={palette.id} className="rounded-xl border border-line p-3">
                  <p className="font-semibold text-ink">{palette.name}</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted">{palette.note}</p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {palette.colors.map((c) => (
                      <Swatch key={c.hex} hex={c.hex} label={c.name} className="h-5 w-5" />
                    ))}
                  </div>
                  <button
                    type="button"
                    className="btn-secondary btn-sm mt-2"
                    onClick={() => {
                      setColors(palette.colors.map((c) => c.hex).slice(0, MAX_PALETTE_COLORS));
                      setName(palette.name);
                      setStatus(`Loaded "${palette.name}" as the working palette.`);
                    }}
                  >
                    Use {palette.name}
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section className="card p-5 sm:p-6" aria-labelledby="pl-extract">
            <h2 id="pl-extract" className="text-xl text-brand">Extract from an image</h2>
            <div className="mt-3">
              <label htmlFor="pl-count" className="text-sm font-semibold">Colors to extract</label>
              <select id="pl-count" className="field mt-1.5 w-full" value={extractCount} onChange={(event) => setExtractCount(Number(event.target.value))}>
                {[4, 5, 6, 7, 8].map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </div>
            <div className="mt-3">
              <UploadDropzone id="pl-upload" accept="image/png,image/jpeg" title="Upload a PNG or JPEG" hint="Colors are extracted in this browser and added to the working palette. Nothing is uploaded." onFile={onFile} busy={busy} error={uploadError} />
            </div>
            {extracted && (
              <div className="mt-3 text-sm">
                <p className="font-semibold text-ink">Last extraction: {extracted.label}</p>
                <ul className="mt-1 space-y-1">
                  {extracted.colors.map((c) => (
                    <li key={c.hex} className="flex items-center gap-2">
                      <Swatch hex={c.hex} className="h-5 w-5" />
                      <span className="tabular font-mono">{c.hex}</span>
                      <span className="text-muted">{(c.share * 100).toFixed(1)}% of sampled pixels</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        </div>

        <div className="min-w-0 space-y-6">
          <section className="card p-5 sm:p-6" aria-labelledby="pl-work">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="pl-work" className="text-xl text-brand">Working palette ({colors.length} of {MAX_PALETTE_COLORS})</h2>
              <div className="flex flex-wrap gap-2">
                <button type="button" className="btn-secondary btn-sm" disabled={colors.length >= MAX_PALETTE_COLORS} onClick={() => addColors(['#808080'], 'the add button')}>
                  <Icon name="plus" size={16} />
                  Add color
                </button>
                <button type="button" className="btn-secondary btn-sm" disabled={colors.length === 0} onClick={() => { setColors([]); setStatus('Working palette cleared.'); }}>
                  Clear
                </button>
              </div>
            </div>
            {colors.length === 0 ? (
              <p className="mt-4 text-sm text-ink">The working palette is empty. Pick a palette on the left, upload an image to extract colors, or add a color.</p>
            ) : (
              <>
                <ul className="mt-4 grid gap-4 sm:grid-cols-2">
                  {colors.map((hex, i) => (
                    <li key={`${i}-${hex}`} className="min-w-0 rounded-xl border border-line p-3">
                      <ColorField label={`Color ${i + 1}`} value={hex} onChange={(next) => setColorAt(i, next)} />
                      <div className="mt-3 grid grid-cols-2 gap-2">
                        <div>
                          <div aria-hidden="true" style={{ backgroundColor: hex }} className="h-14 rounded-lg border border-ink/20" />
                          <p className="mt-1 text-xs font-semibold text-ink">Original</p>
                          <p className="tabular font-mono text-xs">{hex}</p>
                          <p className="text-xs text-muted">{rgbText(hex)}</p>
                          <p className="text-xs text-muted">{describeColor(hex)}</p>
                        </div>
                        <div>
                          <div aria-hidden="true" style={{ backgroundColor: simulated[i] }} className="h-14 rounded-lg border border-ink/20" />
                          <p className="mt-1 text-xs font-semibold text-ink">{info.label}</p>
                          <p className="tabular font-mono text-xs">{simulated[i]}</p>
                          <p className="text-xs text-muted">{rgbText(simulated[i])}</p>
                          <p className="text-xs text-muted">{describeColor(simulated[i])}</p>
                        </div>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <CopyButton text={hex} label={`Copy ${hex}`} small>Copy hex</CopyButton>
                        <button type="button" className="btn-ghost btn-sm" aria-label={`Remove color ${i + 1}, ${hex}`} onClick={() => setColors(colors.filter((_, k) => k !== i))}>
                          <Icon name="trash" size={16} />
                          Remove
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="mt-4" aria-live="polite">
                  <h3 className="text-lg text-brand">Pairs that may merge under {info.label}</h3>
                  {info.kind === 'reference' ? (
                    <p className="text-sm text-muted">Normal vision applies no change. Choose another type to check pairs.</p>
                  ) : pairs.length === 0 ? (
                    <p className="text-sm text-ink">No pairs flagged by the rule of thumb (simulated ΔE under 10, or 30% or less of a distinguishable pair's original ΔE). This is not a standard and not a guarantee.</p>
                  ) : (
                    <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-ink">
                      {pairs.map((p) => (
                        <li key={`${p.a}-${p.b}`}>
                          Color {p.a + 1} ({colors[p.a]}) and color {p.b + 1} ({colors[p.b]}): simulated ΔE {p.deltaE.toFixed(1)}
                          {p.newlyConfusable ? ', newly close' : ', already close'}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </>
            )}
          </section>

          <section className="card p-5 sm:p-6" aria-labelledby="pl-var">
            <h2 id="pl-var" className="text-xl text-brand">Variations</h2>
            <p className="mt-1 text-sm text-muted">Generated by rotating or stepping the HSL values of a base color. These are computed from the rule shown, not extracted from any image.</p>
            {colors.length === 0 ? (
              <p className="mt-3 text-sm text-ink">Add a color to the working palette to generate variations.</p>
            ) : (
              <>
                <div className="mt-3 max-w-xs">
                  <label htmlFor="pl-base" className="text-sm font-semibold">Base color</label>
                  <select id="pl-base" className="field mt-1.5 w-full" value={Math.min(baseIndex, colors.length - 1)} onChange={(event) => setBaseIndex(Number(event.target.value))}>
                    {colors.map((hex, i) => (
                      <option key={`${i}-${hex}`} value={i}>Color {i + 1}: {hex}</option>
                    ))}
                  </select>
                </div>
                <ul className="mt-4 space-y-4">
                  {variations.map((v) => (
                    <li key={v.id} className="rounded-xl border border-line p-3">
                      <h3 className="text-lg text-brand">{v.label}</h3>
                      <p className="text-xs text-muted">{v.rule}</p>
                      <ul className="mt-2 flex flex-wrap gap-3">
                        {v.colors.map((hex, i) => (
                          <li key={`${i}-${hex}`} className="flex items-center gap-2 text-sm">
                            <Swatch hex={hex} className="h-8 w-8" />
                            <span className="tabular font-mono">{hex}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button type="button" className="btn-secondary btn-sm" onClick={() => addColors(v.colors, `the ${v.label.toLowerCase()} variation`)}>
                          Add to working palette
                        </button>
                        <button type="button" className="btn-ghost btn-sm" onClick={() => { setColors(v.colors); setName(`${v.label} of ${base}`); setStatus(`Working palette replaced with the ${v.label.toLowerCase()} variation.`); }}>
                          Replace working palette
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>

          <section className="card p-5 sm:p-6" aria-labelledby="pl-out">
            <h2 id="pl-out" className="text-xl text-brand">Export and save</h2>
            <div className="mt-3 max-w-sm">
              <label htmlFor="pl-name" className="text-sm font-semibold">Palette name</label>
              <input id="pl-name" className="field mt-1.5 w-full" value={name} maxLength={60} onChange={(event) => setName(event.target.value)} />
            </div>
            <div className="mt-4 flex flex-wrap items-start gap-3">
              <CopyButton text={colors.join(', ')} label="Copy hex list">Copy hex list</CopyButton>
              <button type="button" className="btn-secondary" disabled={colors.length === 0} onClick={downloadJson}>
                <Icon name="download" size={16} />
                Export JSON
              </button>
              <button type="button" className="btn-secondary" disabled={colors.length === 0} onClick={downloadCss}>
                <Icon name="download" size={16} />
                Export CSS variables
              </button>
              <button type="button" className="btn-secondary" disabled={colors.length === 0} onClick={downloadPng}>
                <Icon name="image" size={16} />
                Export PNG sheet
              </button>
              <button type="button" className="btn-primary" disabled={colors.length === 0} onClick={save}>
                <Icon name="bookmark" size={16} />
                Save to Vision Passport
              </button>
            </div>
            <Notice tone="info" className="mt-4">
              Saved palettes are stored only in this browser on this device. Nothing is sent anywhere. See <Link to="/privacy" className="text-brand underline underline-offset-4">Privacy &amp; Camera</Link>, or manage them in your <Link to="/passport" className="text-brand underline underline-offset-4">Vision Passport</Link>.
            </Notice>
          </section>

          <section className="card p-5 sm:p-6" aria-labelledby="pl-saved">
            <h2 id="pl-saved" className="text-xl text-brand">Saved palettes ({passport.savedPalettes.length} of {MAX_SAVED_PALETTES})</h2>
            {passport.savedPalettes.length === 0 ? (
              <p className="mt-3 text-sm text-ink">Nothing saved yet. Use "Save to Vision Passport" above.</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {passport.savedPalettes.map((p) => (
                  <li key={p.id} className="rounded-xl border border-line p-3">
                    <p className="font-semibold text-ink">{p.name}</p>
                    <p className="text-xs text-muted">Saved {new Date(p.savedAt).toLocaleString()}</p>
                    <ul className="mt-2 flex flex-wrap gap-2">
                      {p.colors.map((hex, i) => (
                        <li key={`${i}-${hex}`} className="flex items-center gap-1 text-xs">
                          <Swatch hex={hex} className="h-5 w-5" />
                          <span className="tabular font-mono">{hex}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <button type="button" className="btn-secondary btn-sm" onClick={() => { setColors(p.colors.slice(0, MAX_PALETTE_COLORS)); setName(p.name); setStatus(`Loaded "${p.name}" into the working palette.`); }}>
                        Load
                      </button>
                      {confirmId === p.id ? (
                        <span role="group" aria-label={`Confirm deleting ${p.name}`} className="flex flex-wrap items-center gap-2 text-sm">
                          <span className="font-semibold text-ink">Delete "{p.name}"?</span>
                          <button type="button" className="btn-coral btn-sm" onClick={() => remove(p.id)}>Yes, delete</button>
                          <button type="button" className="btn-secondary btn-sm" onClick={() => setConfirmId(null)}>Cancel</button>
                        </span>
                      ) : (
                        <button type="button" className="btn-ghost btn-sm" aria-label={`Delete saved palette ${p.name}`} onClick={() => setConfirmId(p.id)}>
                          <Icon name="trash" size={16} />
                          Delete
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
