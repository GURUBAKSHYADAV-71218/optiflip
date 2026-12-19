import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/ui/PageHeader';
import Notice from '../components/ui/Notice';
import Icon from '../components/ui/Icon';
import { formatBytes, inspectKeys, PERMISSION_TEXT, permissionReadout, type PermissionReadout, type StoredKey } from '../components/privacy/privacyLogic';
import { clearPassport } from '../lib/passport';
import { readStorage, STORAGE_KEYS } from '../lib/storage';

const KEYS: readonly string[] = Object.values(STORAGE_KEYS);

function usePermission(): { state: PermissionReadout; supported: boolean } {
  const [state, setState] = useState<PermissionReadout>('unknown');
  const [supported, setSupported] = useState(true);
  useEffect(() => {
    let status: PermissionStatus | null = null;
    let cancelled = false;
    const update = () => {
      if (status && !cancelled) setState(permissionReadout(status.state));
    };
    const perms = typeof navigator !== 'undefined' ? navigator.permissions : undefined;
    if (!perms || typeof perms.query !== 'function') {
      setSupported(false);
      return;
    }
    perms
      .query({ name: 'camera' as PermissionName })
      .then((s) => {
        if (cancelled) return;
        status = s;
        update();
        s.addEventListener('change', update);
      })
      .catch(() => {
        if (!cancelled) setSupported(false);
      });
    return () => {
      cancelled = true;
      status?.removeEventListener('change', update);
    };
  }, []);
  return { state, supported };
}

const CLAIMS: Array<{ title: string; body: string }> = [
  { title: 'No data leaves your device', body: 'The code contains no network calls that send your data (no fetch, XMLHttpRequest, WebSocket or beacon). Pages and scripts are loaded from the site itself.' },
  { title: 'No analytics or tracking', body: 'There is no analytics, advertising or tracking code, and the app sets no cookies.' },
  { title: 'The camera starts only after you click', body: 'Live Lab asks for the camera only when you press the start button. It requests video only (audio is switched off).' },
  { title: 'Frames stay in memory', body: 'Each frame is drawn into a canvas in your browser, transformed there and shown. Frames are not recorded or stored by the app.' },
  { title: 'The camera is released when you stop or leave', body: 'The camera tracks are stopped when you press Stop and when you leave the Live Lab page. When you close the tab, the browser itself ends the capture.' },
  { title: 'Snapshots and downloads are made locally', body: 'Snapshots, exported images, reports and Passport files are created in your browser and saved by your browser. They are not sent anywhere.' },
  { title: 'Uploads are read locally', body: 'Images and videos you choose in the Studio are read by your browser on this device. They are not uploaded.' },
  { title: 'Only the Vision Passport is stored', body: 'The app writes to localStorage only for the Vision Passport, under the key listed below.' },
];

export default function Privacy() {
  const { state, supported } = usePermission();
  const [rows, setRows] = useState<StoredKey[]>([]);
  const [status, setStatus] = useState('');

  const refresh = useCallback(() => setRows(inspectKeys(KEYS, readStorage)), []);
  useEffect(() => {
    refresh();
    window.addEventListener('storage', refresh);
    return () => window.removeEventListener('storage', refresh);
  }, [refresh]);

  const hasStored = rows.some((r) => r.bytes !== null);
  const clear = () => {
    clearPassport();
    refresh();
    setStatus('Stored OptiFlip data was deleted from this browser.');
  };

  return (
    <div>
      <PageHeader
        eyebrow="Privacy & Camera"
        title="What stays on your device, and how the camera is used"
        intro="Every statement below describes what the code in this app does. It also says plainly what the app cannot guarantee."
      />

      <div className="grid gap-6">
        <section className="card p-5 sm:p-6" aria-labelledby="claims-title">
          <h2 id="claims-title" className="text-xl text-brand">
            What the app does
          </h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {CLAIMS.map((c) => (
              <li key={c.title} className="min-w-0 rounded-2xl border border-line bg-card p-4">
                <p className="flex items-start gap-2 font-semibold text-ink">
                  <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                  {c.title}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-ink/90">{c.body}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="card p-5 sm:p-6" aria-labelledby="store-title">
          <h2 id="store-title" className="text-xl text-brand">
            What is stored on this device
          </h2>
          <p className="mt-2 text-sm text-muted">
            These are all the localStorage keys OptiFlip uses, read live from this browser. Sizes are key plus value in UTF-8 bytes. The contents are shown on the{' '}
            <Link to="/passport" className="text-brand underline underline-offset-4">
              Vision Passport
            </Link>{' '}
            page.
          </p>
          <ul className="mt-3 divide-y divide-line rounded-2xl border border-line bg-card">
            {rows.map((r) => (
              <li key={r.key} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
                <code className="break-all font-semibold text-ink">{r.key}</code>
                <span className="tabular text-muted">{r.bytes === null ? 'Nothing stored' : formatBytes(r.bytes)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button type="button" className="btn-secondary" onClick={clear} disabled={!hasStored}>
              <Icon name="trash" className="h-4 w-4" /> Clear stored data
            </button>
            <button type="button" className="btn-ghost" onClick={refresh}>
              <Icon name="rotate" className="h-4 w-4" /> Refresh
            </button>
          </div>
          <p role="status" aria-live="polite" className="mt-2 text-sm font-semibold text-ink">
            {status}
          </p>
        </section>

        <section className="card p-5 sm:p-6" aria-labelledby="cam-title">
          <h2 id="cam-title" className="text-xl text-brand">
            Camera permission
          </h2>
          <p className="mt-2 text-ink" aria-live="polite">
            <span className="font-semibold">Current status:</span> {supported ? PERMISSION_TEXT[state] : PERMISSION_TEXT.unknown}
          </p>
          <p className="mt-1 text-xs text-muted">Read from the browser&apos;s Permissions API where it supports the camera permission. It updates if you change the setting while this page is open.</p>

          <h3 className="mt-5 text-lg text-brand">Turning the permission off</h3>
          <p className="mt-1 text-sm text-muted">Menu names change between versions, so treat these as general directions.</p>
          <ul className="mt-2 space-y-2 text-sm text-ink/90">
            <li>
              <span className="font-semibold">Chrome:</span> open the site information icon in the address bar, choose Site settings, and set Camera to Block or Ask.
            </li>
            <li>
              <span className="font-semibold">Edge:</span> open the lock icon in the address bar, choose Permissions for this site, and change Camera.
            </li>
            <li>
              <span className="font-semibold">Firefox:</span> open the permissions icon in the address bar, find Use the camera, and remove the permission or block it.
            </li>
            <li>
              <span className="font-semibold">Safari:</span> open Safari settings, then Websites, then Camera, and set this site to Ask or Deny.
            </li>
          </ul>
          <p className="mt-3 text-sm text-ink/90">Browsers only allow camera access on secure pages (HTTPS, or localhost for development). Without a secure connection the camera cannot be used at all.</p>
        </section>

        <section className="card p-5 sm:p-6" aria-labelledby="host-title">
          <h2 id="host-title" className="text-xl text-brand">
            How the site is served, and what is not guaranteed
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink/90">
            OptiFlip is served as static files. There is no server-side code and no account system. The deployment sends response headers set in <code>vercel.json</code>, including a Content-Security-Policy that only allows the site&apos;s own files, inline styles, data and blob images, and media, and does not allow connections to other origins. It also restricts camera permission to this site.
          </p>
          <Notice tone="warn" title="What this does not promise" className="mt-4">
            <ul className="list-disc space-y-1 pl-5">
              <li>This is not a claim of perfect security. Browser extensions, malware, shared computers and screen recording are outside the app&apos;s control.</li>
              <li>Anyone with access to this browser profile can read what is in localStorage, including the Vision Passport.</li>
              <li>Links to sources and other websites open those sites in your browser only when you click them; their own privacy practices apply.</li>
              <li>Your hosting provider may keep ordinary server logs of page requests (such as IP address). The app itself sends nothing beyond loading its files.</li>
            </ul>
          </Notice>
        </section>
      </div>
    </div>
  );
}
