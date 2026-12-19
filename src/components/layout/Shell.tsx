import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { usePassport } from '../../hooks/usePassport';
import { updatePassport } from '../../lib/passport';
import { cx } from '../../utils/cx';
import EyeMark from '../ui/EyeMark';
import Icon from '../ui/Icon';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import ThemeToggle from './ThemeToggle';
import { BRAND } from '../../data/nav';

export default function Shell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const hidden = usePassport().preferences.sidebarHidden;
  const home = pathname === '/';
  const setHidden = (value: boolean) => updatePassport((p) => ({ ...p, preferences: { ...p.preferences, sidebarHidden: value } }));
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const drawer = useRef<HTMLDivElement>(null);

  // Close the drawer whenever the page changes.
  useEffect(() => setOpen(false), [pathname]);

  // Escape closes the drawer; focus moves into it on open and back to the button on close.
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    drawer.current?.querySelector<HTMLElement>('a,button')?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      (previous ?? menuButton.current)?.focus();
    };
  }, [open]);

  return (
    <div className="min-h-screen">
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      {!hidden && (
        <aside aria-label="Site" className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">
          <Sidebar onHide={() => setHidden(true)} />
        </aside>
      )}

      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-parchment px-4 py-2.5 text-brand lg:hidden">
        <Link to="/" className="flex items-center gap-2.5">
          <EyeMark size={30} />
          <span className="font-display text-xl font-semibold">{BRAND.name}</span>
        </Link>
        <div className="flex items-center gap-1.5">
        <ThemeToggle />
        <button
          ref={menuButton}
          type="button"
          aria-expanded={open}
          aria-controls="mobile-drawer"
          onClick={() => setOpen(true)}
          className="flex min-h-11 min-w-11 items-center justify-center rounded-xl hover:bg-sage"
        >
          <Icon name="menu" size={24} label="Open menu" />
        </button>
        </div>
      </header>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button type="button" aria-label="Close menu" onClick={() => setOpen(false)} className="absolute inset-0 bg-deep/60" />
          <div id="mobile-drawer" ref={drawer} role="dialog" aria-modal="true" aria-label="Menu" className="absolute inset-y-0 left-0 w-[19rem] max-w-[88vw] shadow-lift">
            <Sidebar onNavigate={() => setOpen(false)} />
            <button type="button" onClick={() => setOpen(false)} className="absolute right-2 top-3 flex min-h-11 min-w-11 items-center justify-center rounded-xl text-brand hover:bg-sage">
              <Icon name="close" size={22} label="Close menu" />
            </button>
          </div>
        </div>
      )}

      <div className={cx('relative', !hidden && 'lg:pl-64')}>
        {home ? (
          <div className="pointer-events-none absolute inset-x-0 top-0 z-20 hidden lg:block">
            <div className="pointer-events-auto relative mx-auto max-w-6xl px-8 pt-10">
              <TopBar overlay onShowSidebar={hidden ? () => setHidden(false) : undefined} />
            </div>
          </div>
        ) : (
          <TopBar onShowSidebar={hidden ? () => setHidden(false) : undefined} />
        )}
        <main id="main" tabIndex={-1} className={cx('mx-auto min-h-[70vh] max-w-6xl px-4 outline-none sm:px-8', home ? 'py-6 sm:py-6' : 'py-8 sm:py-10')}>
          {children}
        </main>
        <footer className="border-t border-line bg-sage/50 px-4 py-8 text-sm text-muted sm:px-8">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p>
              <span className="font-display text-base font-semibold text-brand">{BRAND.name}</span> · {BRAND.line}. {BRAND.tagline}
            </p>
            <p className="max-w-xl">
              An educational tool, not a medical device or a diagnosis. Images and camera frames are processed in your browser and are never uploaded.
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
