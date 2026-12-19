import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/ui/PageHeader';
import Notice from '../components/ui/Notice';
import Icon from '../components/ui/Icon';
import { BENCH_ITERATIONS, buildResultsJson, collectDeviceFacts, FRAME_SIZES, guidanceFor, makeResult, type BenchResult, type EnvLike } from '../components/perf/perfLogic';
import { benchmarkProcessing } from '../utils/imageProcessor';
import { copyToClipboard } from '../utils/clipboard';
import { downloadBlob } from '../utils/canvas';
import StudyPanel from '../components/study/StudyPanel';
import { STUDY } from '../data/study';

/** Resolves after the next painted frame (or after 150 ms if the tab is hidden and frames are paused). */
function nextFrame(): Promise<void> {
  return new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (!done) {
        done = true;
        resolve();
      }
    };
    requestAnimationFrame(() => finish());
    window.setTimeout(finish, 150);
  });
}

function readEnv(): EnvLike {
  return {
    navigator: { hardwareConcurrency: navigator.hardwareConcurrency, userAgent: navigator.userAgent },
    devicePixelRatio: window.devicePixelRatio,
    screen: { width: window.screen.width, height: window.screen.height },
    reducedMotion: typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : null,
    has: (name) => {
      switch (name) {
        case 'OffscreenCanvas':
          return typeof OffscreenCanvas !== 'undefined';
        case 'MediaRecorder':
          return typeof MediaRecorder !== 'undefined';
        case 'HTMLCanvasElement.captureStream':
          return typeof HTMLCanvasElement !== 'undefined' && 'captureStream' in HTMLCanvasElement.prototype;
        case 'createImageBitmap':
          return typeof window.createImageBitmap === 'function';
        default:
          return false;
      }
    },
  };
}

type Phase = 'idle' | 'running' | 'done';

export default function Performance() {
  const [phase, setPhase] = useState<Phase>('idle');
  const [current, setCurrent] = useState('');
  const [results, setResults] = useState<BenchResult[]>([]);
  const [status, setStatus] = useState('');
  const runId = useRef(0);
  const facts = useMemo(() => collectDeviceFacts(readEnv()), []);
  const guidance = useMemo(() => guidanceFor(results), [results]);

  const run = async () => {
    const id = ++runId.current;
    setPhase('running');
    setResults([]);
    setStatus('Benchmark started.');
    const collected: BenchResult[] = [];
    for (const size of FRAME_SIZES) {
      setCurrent(`Measuring ${size.label} (${size.width}x${size.height})`);
      await nextFrame();
      if (id !== runId.current) return;
      const { msPerFrame } = benchmarkProcessing(size.width, size.height, BENCH_ITERATIONS);
      collected.push(makeResult(size, BENCH_ITERATIONS, msPerFrame));
      setResults(collected.slice());
    }
    setCurrent('');
    setPhase('done');
    setStatus('Benchmark finished.');
  };

  const exportText = () => buildResultsJson(results, facts, new Date().toISOString(), navigator.userAgent);

  const copy = async () => {
    const ok = await copyToClipboard(exportText());
    setStatus(ok ? 'Results copied to the clipboard.' : 'Could not copy. Use Download instead.');
  };
  const download = () => {
    downloadBlob(new Blob([exportText()], { type: 'application/json' }), 'optiflip-performance.json');
    setStatus('Results file downloaded.');
  };

  const yesNo = (v: boolean) => (v ? 'Available' : 'Not available');

  return (
    <div>
      <PageHeader
        eyebrow="Performance Lab"
        title="Measure how fast simulations run on your device"
        intro="Nothing here is estimated or pre-filled. Press the button and your browser times the real pixel-processing code on this device."
      />
      <div className="mb-6">
        <StudyPanel topic={STUDY.performance} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <section className="card min-w-0 p-5 sm:p-6" aria-labelledby="bench-title">
          <h2 id="bench-title" className="text-xl text-brand">
            Processing benchmark
          </h2>
          <p className="mt-2 text-sm text-muted">
            Applies a deuteranopia matrix to a synthetic frame of each size, {BENCH_ITERATIONS} times per size after one warm-up frame, and reports the average. The page yields to the browser between sizes. Results vary between runs.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button type="button" className="btn-primary" onClick={run} disabled={phase === 'running'}>
              <Icon name="gauge" className="h-4 w-4" /> {phase === 'running' ? 'Running...' : results.length > 0 ? 'Run again' : 'Run benchmark'}
            </button>
            {phase === 'running' && <span className="text-sm text-muted">{current}</span>}
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[420px] text-left text-sm">
              <caption className="sr-only">Measured processing time per frame size</caption>
              <thead>
                <tr className="border-b border-line text-muted">
                  <th scope="col" className="py-2 pr-3 font-semibold">Frame size</th>
                  <th scope="col" className="py-2 pr-3 font-semibold">ms per frame</th>
                  <th scope="col" className="py-2 font-semibold">Upper bound fps</th>
                </tr>
              </thead>
              <tbody>
                {FRAME_SIZES.map((size) => {
                  const r = results.find((x) => x.id === size.id);
                  return (
                    <tr key={size.id} className="border-b border-line/60">
                      <th scope="row" className="py-2 pr-3 font-semibold text-ink">
                        {size.label} <span className="font-normal text-muted">({size.width}x{size.height})</span>
                      </th>
                      <td className="tabular py-2 pr-3 text-ink">{r ? r.msPerFrame.toFixed(2) : 'Not measured yet'}</td>
                      <td className="tabular py-2 text-ink">{r ? r.fpsUpperBound.toFixed(0) : 'Not measured yet'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs text-muted">Processing only, excludes camera, drawing and display. Upper bound fps = 1000 / ms per frame.</p>

          {guidance.length > 0 && (
            <div className="mt-5">
              <h3 className="text-lg text-brand">What this run suggests</h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink/90">
                {guidance.map((g, i) => (
                  <li key={i}>{g}</li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap gap-3">
                <button type="button" className="btn-secondary" onClick={copy}>
                  <Icon name="copy" className="h-4 w-4" /> Copy results JSON
                </button>
                <button type="button" className="btn-secondary" onClick={download}>
                  <Icon name="download" className="h-4 w-4" /> Download results JSON
                </button>
              </div>
              <p className="mt-2 text-xs text-muted">The file includes the date and your browser&apos;s user agent string. It is created only when you click, and it stays on this device unless you share it.</p>
            </div>
          )}
          <p role="status" aria-live="polite" className="mt-3 text-sm font-semibold text-ink">
            {status}
          </p>
        </section>

        <div className="min-w-0 space-y-6">
          <section className="card p-5 sm:p-6" aria-labelledby="dev-title">
            <h2 id="dev-title" className="text-xl text-brand">
              This device, as reported by the browser
            </h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="text-muted">Logical processors (hardwareConcurrency)</dt>
                <dd className="tabular font-semibold text-ink">{facts.hardwareConcurrency ?? 'Not reported'}</dd>
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="text-muted">Device pixel ratio</dt>
                <dd className="tabular font-semibold text-ink">{facts.devicePixelRatio ?? 'Not reported'}</dd>
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="text-muted">Screen size</dt>
                <dd className="tabular font-semibold text-ink">{facts.screen ?? 'Not reported'}</dd>
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="text-muted">Reduced motion preference</dt>
                <dd className="font-semibold text-ink">{facts.reducedMotion === null ? 'Not reported' : facts.reducedMotion ? 'Reduce' : 'No preference'}</dd>
              </div>
              {facts.features.map((f) => (
                <div key={f.name} className="flex flex-wrap justify-between gap-2">
                  <dt className="text-muted">{f.name}</dt>
                  <dd className="font-semibold text-ink">{yesNo(f.available)}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-xs text-muted">Feature rows are checks for whether the API exists. They do not measure how well it performs. Browsers may round or hide some values.</p>
          </section>

          <section className="card p-5 sm:p-6" aria-labelledby="fps-title">
            <h2 id="fps-title" className="text-xl text-brand">
              How the fps in Live Lab is measured
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink/90">
              On the{' '}
              <Link to="/live" className="text-brand underline underline-offset-4">
                Live Lab
              </Link>{' '}
              page, the simulation loop counts the camera frames it actually processed and, about once per second, divides that count by the elapsed time. If the camera has not produced a new frame, nothing is processed or counted. So it reports the rate of processed camera frames, which is often lower than the benchmark upper bounds here.
            </p>
          </section>
          <Notice tone="info" title="Not a ranking">
            These numbers describe this browser on this device at this moment. They are not compared with any other device and nothing is uploaded.
          </Notice>
        </div>
      </div>
    </div>
  );
}
