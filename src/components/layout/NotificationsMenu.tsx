import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../ui/Icon';
import { MODEL_CHANGELOG } from '../../data/modelVersion';
import { cx } from '../../utils/cx';

/** "What's new": the real model changelog. There are no accounts, so there are no personal notifications. */
export default function NotificationsMenu({ glass }: { glass?: boolean }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const latest = MODEL_CHANGELOG[0];

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        aria-label="What's new"
        title="What's new"
        onClick={() => setOpen((v) => !v)}
        className={cx('flex min-h-10 min-w-10 items-center justify-center rounded-full border text-brand', glass ? 'border-transparent bg-card/90 hover:bg-card' : 'border-line bg-card hover:border-forest')}
      >
        <Icon name="bell" size={19} />
      </button>
      {open && latest && (
        <div role="region" aria-label="What's new" className="absolute right-0 z-40 mt-2 w-80 rounded-2xl border border-line bg-card p-4 text-ink shadow-lift">
          <p className="font-display text-lg font-semibold text-brand">What's new in {latest.version}</p>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-muted">
            {latest.changes.slice(0, 3).map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          <Link to="/learn/evidence-and-science" onClick={() => setOpen(false)} className="mt-3 inline-block text-sm font-semibold text-brand underline underline-offset-2">
            Read the evidence behind the models
          </Link>
        </div>
      )}
    </div>
  );
}
