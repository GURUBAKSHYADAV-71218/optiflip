import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/ui/PageHeader';
import Notice from '../components/ui/Notice';
import Tabs from '../components/ui/Tabs';
import ColorField from '../components/ui/ColorField';
import CanvasView from '../components/ui/CanvasView';
import UploadDropzone from '../components/ui/UploadDropzone';
import Icon from '../components/ui/Icon';
import CopyButton from '../components/color/CopyButton';
import FixSuggestion from '../components/color/FixSuggestion';
import PairSample from '../components/color/PairSample';
import Swatch from '../components/color/Swatch';
import WcagTable from '../components/color/WcagTable';
import { analyzePair, buildSuggestions, defaultStrength, findSimilarPairs, KEPT_FRACTION, SIMILARITY_DELTA_E, simulateHex } from '../utils/accessibility';
import { contrastRatio, deltaE76, hexToRgb } from '../utils/colorMath';
import { describeColor } from '../utils/colorSpaces';
import { formatRatio } from '../utils/colorTools';
import { extractPalette } from '../utils/extractPalette';
import { simulateCanvas } from '../utils/imageProcessor';
import { downloadBlob, downscaleCanvas } from '../utils/canvas';
import { loadImageToCanvas, validateImageFile } from '../utils/imageFile';
import { SCENES } from '../utils/scenes';
import { useSceneCanvas } from '../hooks/useSceneCanvas';
import { buildPairReportJson, buildPairReportText, NON_NORMAL_MODES } from '../utils/pairReport';
import { buildImageReportJson, buildImageReportText } from '../utils/imageReport';
import { getModeInfo, type SimulationMode } from '../types/simulation';
import StudyPanel from '../components/study/StudyPanel';
import { STUDY } from '../data/study';

type TabId = 'pair' | 'image';
const TABS = [
  { id: 'pair' as const, label: 'Color pair' },
  { id: 'image' as const, label: 'Image' },
];
const RGB_FALLBACK: readonly [number, number, number] = [0, 0, 0];

export default function Accessibility() {
  const [tab, setTab] = useState<TabId>('pair');
  return (
    <div>
      <PageHeader
        eyebrow="Accessibility analyzer"
        title="Can these colors be told apart?"
        intro="Check a foreground and background pair, or the colors of an image, under approximate simulations of seven color vision types."
      >
        <div className="mt-5">
          <Notice tone="info" title="What this checks, and what it does not">
            This tool checks how distinguishable colors may be. That is separate from WCAG contrast compliance, which the <Link to="/contrast" className="text-brand underline underline-offset-4">Colour &amp; Contrast</Link> page covers in detail. Simulations are approximations, and the results are not a certification of accessibility. Everything runs in your browser; nothing is uploaded.
          </Notice>
        </div>
      </PageHeader>
      <div className="mb-6">
        <StudyPanel topic={STUDY.accessibility} />
      </div>
      <div className="mb-5">
        <Tabs label="Analyzer mode" tabs={TABS} value={tab} onChange={setTab} idPrefix="acc" />
      </div>
      <div role="tabpanel" id="acc-panel-pair" aria-labelledby="acc-tab-pair" hidden={tab !== 'pair'}>
        {tab === 'pair' && <PairCheck />}
      </div>
      <div role="tabpanel" id="acc-panel-image" aria-labelledby="acc-tab-image" hidden={tab !== 'image'}>
        {tab === 'image' && <ImageCheck />}
      </div>
    </div>
  );
}

function PairCheck() {
  const [fg, setFg] = useState('#E87952');
  const [bg, setBg] = useState('#F7F0DF');
  const [downloadMsg, setDownloadMsg] = useState('');

  const a = hexToRgb(fg) ?? RGB_FALLBACK;
  const b = hexToRgb(bg) ?? RGB_FALLBACK;
  const ratio = contrastRatio(a, b);
  const delta = deltaE76(a, b);
  const results = useMemo(() => analyzePair(fg, bg, NON_NORMAL_MODES), [fg, bg]);
  const suggestions = useMemo(() => buildSuggestions(ratio, results), [ratio, results]);

  const download = () => {
    downloadBlob(new Blob([buildPairReportJson(fg, bg)], { type: 'application/json' }), 'optiflip-color-pair.json');
    setDownloadMsg('Report downloaded as optiflip-color-pair.json.');
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
      <div className="min-w-0 space-y-6">
        <section className="card p-5 sm:p-6" aria-labelledby="pc-colors">
          <h2 id="pc-colors" className="text-xl text-brand">Colors</h2>
          <div className="mt-4 space-y-4">
            <ColorField label="Foreground" value={fg} onChange={setFg} />
            <ColorField label="Background" value={bg} onChange={setBg} />
          </div>
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
            <PairSample fg={fg} bg={bg} caption="Original" large />
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-muted">WCAG contrast</dt>
              <dd className="tabular text-lg font-semibold text-brand">{formatRatio(ratio)} : 1</dd>
            </div>
            <div>
              <dt className="text-muted">Color difference ΔE</dt>
              <dd className="tabular text-lg font-semibold text-brand">{delta.toFixed(1)}</dd>
            </div>
          </dl>
        </section>

        <section className="card p-5 sm:p-6" aria-labelledby="pc-report">
          <h2 id="pc-report" className="text-xl text-brand">Report</h2>
          <p className="mt-2 text-sm text-muted">Copies or saves the values shown on this page. Nothing leaves your device.</p>
          <div className="mt-3 flex flex-wrap items-start gap-3">
            <CopyButton text={buildPairReportText(fg, bg)} label="Copy report" />
            <button type="button" className="btn-secondary" onClick={download}>
              <Icon name="download" size={16} />
              Download JSON
            </button>
          </div>
          <p role="status" className="mt-2 text-xs text-muted">{downloadMsg}</p>
        </section>
      </div>

      <div className="min-w-0 space-y-6">
        <section className="card p-5 sm:p-6" aria-labelledby="pc-wcag">
          <h2 id="pc-wcag" className="text-xl text-brand">WCAG contrast of the original pair</h2>
          <p className="mt-2 text-sm text-muted">Thresholds come from WCAG 2.x: 4.5 : 1 (AA) and 7 : 1 (AAA) for normal text, 3 : 1 and 4.5 : 1 for large text, 3 : 1 for UI components.</p>
          <div className="mt-3"><WcagTable ratio={ratio} /></div>
        </section>

        <section className="card p-5 sm:p-6" aria-labelledby="pc-modes">
          <h2 id="pc-modes" className="text-xl text-brand">Under each simulation</h2>
          <p className="mt-2 text-sm text-muted">
            Each mode is simulated at its default strength. The flag below is a rule of thumb, not a standard: a pair is flagged when its simulated ΔE is under {SIMILARITY_DELTA_E}, or when a pair that was distinguishable keeps {KEPT_FRACTION * 100}% or less of its original ΔE.
          </p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {results.map((r) => (
              <li key={r.mode} className="min-w-0 rounded-xl border border-line p-3">
                <PairSample fg={r.fg} bg={r.bg} caption={`${getModeInfo(r.mode).label} (${Math.round(defaultStrength(r.mode) * 100)}%)`} />
                <p className="tabular mt-2 text-sm text-ink">
                  Contrast {formatRatio(r.ratio)} : 1 (original {formatRatio(ratio)} : 1)
                </p>
                <p className="tabular text-sm text-ink">ΔE {r.deltaE.toFixed(1)} (original {delta.toFixed(1)})</p>
                <p className={`mt-1 inline-flex items-center gap-1 text-sm font-semibold ${r.newlyConfusable ? 'text-coral-dark' : 'text-brand'}`}>
                  <Icon name={r.newlyConfusable ? 'info' : 'check'} size={16} />
                  {r.newlyConfusable ? 'May be hard to tell apart (rule of thumb)' : 'Not flagged by the rule of thumb'}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section className="card p-5 sm:p-6" aria-labelledby="pc-fix">
          <h2 id="pc-fix" className="text-xl text-brand">Suggestions</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-ink">
            {suggestions.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
          <h3 className="mt-5 text-lg text-brand">Try this color</h3>
          <p className="mt-1 text-sm text-muted">A lightness-only change that reaches 4.5 : 1 (AA for normal text). It improves WCAG contrast; it does not by itself make the pair easier to tell apart for every viewer.</p>
          <div className="mt-3"><FixSuggestion fg={fg} bg={bg} target={4.5} onApply={(c) => (c.changed === 'foreground' ? setFg(c.hex) : setBg(c.hex))} /></div>
        </section>
      </div>
    </div>
  );
}

const IMAGE_MODES = NON_NORMAL_MODES;

function ImageCheck() {
  const [source, setSource] = useState<HTMLCanvasElement | null>(null);
  const [label, setLabel] = useState('');
  const [sceneId, setSceneId] = useState('hues');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [count, setCount] = useState(7);
  const [selected, setSelected] = useState<SimulationMode[]>(['protanopia', 'deuteranopia', 'tritanopia']);
  const [viewMode, setViewMode] = useState<SimulationMode>('deuteranopia');

  const sceneCanvas = useSceneCanvas(sceneId).canvas;
  useEffect(() => {
    const scene = SCENES.find((s) => s.id === sceneId);
    setSource(sceneCanvas);
    setLabel(scene ? `Sample scene: ${scene.title}` : 'Sample scene');
  }, [sceneId, sceneCanvas]);

  const onFile = async (file: File) => {
    const problem = validateImageFile(file);
    if (problem) {
      setError(problem);
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const loaded = await loadImageToCanvas(file);
      setSource(loaded.canvas);
      setLabel(`Your image: ${loaded.name}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'This image could not be read.');
    } finally {
      setBusy(false);
    }
  };

  const palette = useMemo(() => {
    if (!source) return [];
    const small = downscaleCanvas(source, 240);
    const ctx = small.getContext('2d');
    if (!ctx) return [];
    return extractPalette(ctx.getImageData(0, 0, small.width, small.height).data, count);
  }, [source, count]);

  const simulatedImage = useMemo(() => (source ? simulateCanvas(source, viewMode, defaultStrength(viewMode)) : null), [source, viewMode]);

  const pairsByMode = useMemo(() => {
    const originals = palette.map((p) => hexToRgb(p.hex) ?? RGB_FALLBACK);
    return selected.map((mode) => {
      const simulated = palette.map((p) => hexToRgb(simulateHex(p.hex, mode)) ?? RGB_FALLBACK);
      return { mode, pairs: findSimilarPairs(originals, simulated) };
    });
  }, [palette, selected]);

  const [reportMsg, setReportMsg] = useState('');
  const downloadImageReport = () => {
    downloadBlob(new Blob([buildImageReportJson(label, palette, pairsByMode)], { type: 'application/json' }), 'optiflip-image-check.json');
    setReportMsg('Report downloaded as optiflip-image-check.json.');
  };

  const toggle = (mode: SimulationMode) => {
    const next = selected.includes(mode) ? selected.filter((m) => m !== mode) : [...selected, mode];
    setSelected(next);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
      <div className="min-w-0 space-y-6">
        <section className="card p-5 sm:p-6" aria-labelledby="im-source">
          <h2 id="im-source" className="text-xl text-brand">Image</h2>
          <div className="mt-3">
            <label htmlFor="im-scene" className="text-sm font-semibold">Sample scene</label>
            <select id="im-scene" className="field mt-1.5 w-full" value={sceneId} onChange={(event) => setSceneId(event.target.value)}>
              {SCENES.map((scene) => (
                <option key={scene.id} value={scene.id}>{scene.title}</option>
              ))}
            </select>
          </div>
          <p className="my-3 text-center text-sm text-muted">or</p>
          <UploadDropzone id="im-upload" accept="image/png,image/jpeg" title="Upload a PNG or JPEG" hint="A screenshot works well. It is read in this browser and never uploaded." onFile={onFile} busy={busy} error={error} />
        </section>

        <section className="card p-5 sm:p-6" aria-labelledby="im-opts">
          <h2 id="im-opts" className="text-xl text-brand">Options</h2>
          <div className="mt-3">
            <label htmlFor="im-count" className="text-sm font-semibold">Colors to extract</label>
            <select id="im-count" className="field mt-1.5 w-full" value={count} onChange={(event) => setCount(Number(event.target.value))}>
              {[6, 7, 8].map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </div>
          <fieldset className="mt-4">
            <legend className="text-sm font-semibold">Check confusable pairs under</legend>
            <div className="mt-2 space-y-1">
              {IMAGE_MODES.map((mode) => (
                <label key={mode} className="flex min-h-11 items-center gap-2 text-sm">
                  <input type="checkbox" className="h-4 w-4 accent-forest" checked={selected.includes(mode)} onChange={() => toggle(mode)} />
                  {getModeInfo(mode).label}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="mt-4">
            <label htmlFor="im-view" className="text-sm font-semibold">Show the image as</label>
            <select id="im-view" className="field mt-1.5 w-full" value={viewMode} onChange={(event) => setViewMode(event.target.value as SimulationMode)}>
              {IMAGE_MODES.map((mode) => (
                <option key={mode} value={mode}>{getModeInfo(mode).label}</option>
              ))}
            </select>
          </div>
        </section>
      </div>

      <div className="min-w-0 space-y-6">
        <section className="card p-5 sm:p-6" aria-labelledby="im-view-h">
          <h2 id="im-view-h" className="text-xl text-brand">Original and simulated</h2>
          <p className="mt-1 text-sm text-muted">{label}</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <CanvasView source={source} label={`Original image. ${label}`} caption="Original" />
            <CanvasView source={simulatedImage} label={`The image simulated as ${getModeInfo(viewMode).label} at ${Math.round(defaultStrength(viewMode) * 100)} percent`} caption={`${getModeInfo(viewMode).label} (approximate)`} />
          </div>
        </section>

        <section className="card p-5 sm:p-6" aria-labelledby="im-pal">
          <h2 id="im-pal" className="text-xl text-brand">Extracted colors</h2>
          <p className="mt-1 text-sm text-muted">Median-cut extraction from a downscaled copy. Share is the percentage of sampled pixels in each group.</p>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {palette.map((p) => (
              <li key={p.hex} className="flex items-center gap-3 rounded-xl border border-line p-2.5">
                <Swatch hex={p.hex} className="h-10 w-10" />
                <span className="min-w-0 text-sm">
                  <span className="tabular block font-mono font-semibold">{p.hex}</span>
                  <span className="block text-muted">{describeColor(p.hex)} · {(p.share * 100).toFixed(1)}%</span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="card p-5 sm:p-6" aria-labelledby="im-pairs" aria-live="polite">
          <h2 id="im-pairs" className="text-xl text-brand">Pairs that may become confusable</h2>
          <p className="mt-1 text-sm text-muted">Listed when the simulated ΔE is under {SIMILARITY_DELTA_E}, or a distinguishable pair keeps {KEPT_FRACTION * 100}% or less of its original ΔE. This is a rule of thumb, not a standard.</p>
          {selected.length === 0 && <p className="mt-3 text-sm text-ink">Select at least one simulation to list pairs.</p>}
          <div className="mt-3 space-y-4">
            {pairsByMode.map(({ mode, pairs }) => (
              <div key={mode}>
                <h3 className="text-lg text-brand">{getModeInfo(mode).label}</h3>
                {pairs.length === 0 ? (
                  <p className="text-sm text-ink">No pairs flagged among the extracted colors.</p>
                ) : (
                  <ul className="mt-1 space-y-2">
                    {pairs.map((pair) => {
                      const x = palette[pair.a];
                      const y = palette[pair.b];
                      return (
                        <li key={`${pair.a}-${pair.b}`} className="flex flex-wrap items-center gap-2 text-sm">
                          <Swatch hex={x.hex} className="h-6 w-6" />
                          <span className="tabular font-mono">{x.hex}</span>
                          <span>and</span>
                          <Swatch hex={y.hex} className="h-6 w-6" />
                          <span className="tabular font-mono">{y.hex}</span>
                          <span className="text-muted">
                            simulated ΔE {pair.deltaE.toFixed(1)}, original ΔE {deltaE76(hexToRgb(x.hex) ?? RGB_FALLBACK, hexToRgb(y.hex) ?? RGB_FALLBACK).toFixed(1)}
                            {pair.newlyConfusable ? ' (newly confusable)' : ' (already close)'}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-start gap-3 border-t border-line pt-4">
            <CopyButton text={buildImageReportText(label, palette, pairsByMode)} label="Copy report" />
            <button type="button" className="btn-secondary" disabled={palette.length === 0} onClick={downloadImageReport}>
              <Icon name="download" size={16} />
              Download JSON
            </button>
          </div>
          <p role="status" className="mt-2 text-xs text-muted">{reportMsg}</p>
        </section>
      </div>
    </div>
  );
}
