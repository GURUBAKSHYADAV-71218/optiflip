import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/ui/Icon';
import Notice from '../components/ui/Notice';
import PageHeader from '../components/ui/PageHeader';
import { matchesQuery } from '../components/learn/filter';
import { HELP_FAQ, SHORTCUTS } from '../data/help';

/** Related page for a question, by FAQ id. */
const RELATED: Record<string, { to: string; label: string }> = {
  'camera-denied': { to: '/live', label: 'Open the Live Lab' },
  'no-camera': { to: '/studio', label: 'Use the Image & Video Studio instead' },
  'camera-in-use': { to: '/live', label: 'Open the Live Lab' },
  https: { to: '/privacy', label: 'Privacy & Camera' },
  'looks-different': { to: '/learn/how-the-simulation-works', label: 'How the simulation works' },
  diagnosis: { to: '/about', label: 'What OptiFlip is not' },
  severity: { to: '/learn/how-the-simulation-works', label: 'How the simulation works' },
  tiers: { to: '/learn/evidence-and-science', label: 'Evidence & Science' },
  'animal-uv': { to: '/learn/how-animals-see', label: 'How animals see' },
  'video-export': { to: '/studio', label: 'Image & Video Studio' },
  'upload-limits': { to: '/studio', label: 'Image & Video Studio' },
  performance: { to: '/performance', label: 'Performance Lab' },
  privacy: { to: '/privacy', label: 'Privacy & Camera' },
  'clear-data': { to: '/passport', label: 'Vision Passport' },
  screening: { to: '/screening', label: 'Screening (coming soon)' },
  'which-mode': { to: '/human-vision', label: 'Human Vision Lab' },
  'contrast-vs-cvd': { to: '/accessibility', label: 'Accessibility checker' },
};

const TOOLS = [
  { to: '/live', label: 'Live Lab', note: 'Run a simulation on your camera.' },
  { to: '/studio', label: 'Image & Video Studio', note: 'Simulate your own files.' },
  { to: '/human-vision', label: 'Human Vision Lab', note: 'Compare types of color vision.' },
  { to: '/animal-vision', label: 'Animal Vision Lab', note: 'Species, tiers and sources.' },
  { to: '/accessibility', label: 'Accessibility', note: 'Check colors and images.' },
  { to: '/learn', label: 'Learn', note: 'Guides and glossary.' },
  { to: '/privacy', label: 'Privacy & Camera', note: 'What stays on your device.' },
  { to: '/passport', label: 'Vision Passport', note: 'Your saved items.' },
] as const;

export default function Help() {
  const [query, setQuery] = useState('');
  const shown = useMemo(() => HELP_FAQ.filter((f) => matchesQuery(query, [f.question, f.answer, ...f.keywords])), [query]);

  return (
    <div>
      <PageHeader eyebrow="Help" title="Answers and troubleshooting" intro="Questions about the camera, files, the simulations and your saved data, plus keyboard shortcuts. Everything on OptiFlip runs in your browser." />

      <div className="grid min-w-0 gap-6">
        <section aria-labelledby="faq-heading" className="card min-w-0 p-5 sm:p-6">
          <h2 id="faq-heading" className="text-2xl text-brand">Frequently asked questions</h2>
          <div className="mt-4 max-w-md">
            <label htmlFor="faq-filter" className="text-sm font-semibold text-ink">Filter questions</label>
            <input id="faq-filter" type="search" className="field mt-1.5" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="For example: camera, export, tiers" autoComplete="off" />
          </div>
          <p role="status" aria-live="polite" className="mt-3 text-sm text-muted">
            {shown.length === HELP_FAQ.length ? `${HELP_FAQ.length} questions` : `${shown.length} of ${HELP_FAQ.length} questions match`}
          </p>
          {shown.length === 0 ? (
            <p className="mt-3 text-ink">No question matches. Try a shorter word, or browse the <Link to="/learn" className="text-brand underline underline-offset-4">Learn</Link> guides.</p>
          ) : (
            <div className="mt-3 divide-y divide-line rounded-xl border border-line">
              {shown.map((f) => {
                const rel = RELATED[f.id];
                return (
                  <details key={f.id} id={f.id} className="group p-4">
                    <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 font-semibold text-ink">
                      <span className="min-w-0 break-words">{f.question}</span>
                      <Icon name="chevron-down" className="shrink-0 text-brand transition-transform group-open:rotate-180" />
                    </summary>
                    <p className="mt-2 max-w-3xl break-words leading-relaxed text-ink">{f.answer}</p>
                    {rel && (
                      <p className="mt-2 text-sm">
                        <Link to={rel.to} className="text-brand underline underline-offset-4">{rel.label}</Link>
                      </p>
                    )}
                  </details>
                );
              })}
            </div>
          )}
        </section>

        <section aria-labelledby="camera-heading" className="card min-w-0 p-5 sm:p-6">
          <h2 id="camera-heading" className="text-2xl text-brand">Camera troubleshooting checklist</h2>
          <p className="mt-1 text-muted">Work down the list; stop when the camera starts. Browser menu names vary between versions, so these steps are general.</p>
          <ol className="mt-4 max-w-3xl list-decimal space-y-3 pl-5 text-ink marker:font-semibold marker:text-brand">
            <li>Press <strong>Start camera</strong>. The camera never starts by itself, and the browser asks for permission the first time.</li>
            <li>Check that the address starts with <strong>https</strong> (or is localhost). Browsers refuse camera access on insecure pages.</li>
            <li>If you chose Block earlier, open the site settings from the icon beside the address bar, set Camera to Allow, and reload.</li>
            <li>Chrome and Edge: the site settings are behind the icon at the left of the address bar. Firefox: use the permissions icon in the address bar and remove the blocked camera entry. Safari: open Safari settings, go to Websites, and choose Camera for this site.</li>
            <li>On phones and tablets, also check the system privacy settings, because the browser itself may not have camera access.</li>
            <li>Close other apps and tabs that may be using the camera, such as video-call software.</li>
            <li>Unplug and reconnect an external webcam, then press Check again. If there are several cameras, try the switch camera control.</li>
            <li>Restart the browser. If it still fails, use the <Link to="/studio" className="text-brand underline underline-offset-4">Image & Video Studio</Link> with files from your device.</li>
          </ol>
          <Notice tone="info" className="mt-4" title="Privacy">Camera frames are processed in your browser and are never uploaded. See <Link to="/privacy" className="text-brand underline underline-offset-4">Privacy & Camera</Link>.</Notice>
        </section>

        <section aria-labelledby="keys-heading" className="card min-w-0 p-5 sm:p-6">
          <h2 id="keys-heading" className="text-2xl text-brand">Keyboard shortcuts</h2>
          <p className="mt-1 text-muted">Everything can be used without a mouse. These are the keys that work today.</p>
          <div className="mt-4 overflow-x-auto rounded-xl border border-line">
            <table className="w-full min-w-[560px] border-collapse text-left text-sm">
              <caption className="sr-only">Keyboard shortcuts, what they do and where</caption>
              <thead className="bg-sage text-ink">
                <tr>
                  <th scope="col" className="p-3 font-semibold">Keys</th>
                  <th scope="col" className="p-3 font-semibold">Action</th>
                  <th scope="col" className="p-3 font-semibold">Where</th>
                </tr>
              </thead>
              <tbody>
                {SHORTCUTS.map((s, i) => (
                  <tr key={`${s.keys}-${i}`} className="border-t border-line align-top">
                    <th scope="row" className="p-3 font-semibold text-ink"><kbd className="rounded-md border border-line bg-parchment px-1.5 py-0.5 font-sans">{s.keys}</kbd></th>
                    <td className="p-3 text-ink">{s.action}</td>
                    <td className="p-3 text-ink">{s.where}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="tools-heading" className="card min-w-0 p-5 sm:p-6">
          <h2 id="tools-heading" className="text-2xl text-brand">Go to a tool</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {TOOLS.map((t) => (
              <li key={t.to} className="min-w-0">
                <Link to={t.to} className="flex h-full min-h-11 flex-col rounded-xl border border-line bg-parchment p-3 hover:bg-sage">
                  <span className="font-semibold text-brand">{t.label}</span>
                  <span className="text-sm text-ink">{t.note}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
