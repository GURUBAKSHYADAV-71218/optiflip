import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../ui/Icon';
import NameChip from './NameChip';
import NotificationsMenu from './NotificationsMenu';
import ThemeToggle from './ThemeToggle';
import { cx } from '../../utils/cx';

interface Props {
  /** On the home page the bar floats over the hero photograph. */
  overlay?: boolean;
  /** Shown when the sidebar is hidden, so it can be brought back. */
  onShowSidebar?: () => void;
}

/** Desktop top bar: search (opens Explore), theme toggle, what's new and the optional local name. */
export default function TopBar({ overlay, onShowSidebar }: Props) {
  const [q, setQ] = useState('');
  const navigate = useNavigate();
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const term = q.trim();
    navigate(term ? `/explore?q=${encodeURIComponent(term)}` : '/explore');
    setQ('');
  };
  return (
    <div className={cx('hidden items-center gap-3 lg:flex', overlay ? 'relative z-20' : 'sticky top-0 z-20 border-b border-line bg-parchment/95 px-8 py-2.5 backdrop-blur')}>
      {onShowSidebar && (
        <button type="button" onClick={onShowSidebar} aria-label="Show sidebar" title="Show sidebar" className={cx('flex min-h-10 min-w-10 items-center justify-center rounded-full border text-brand', overlay ? 'border-transparent bg-card/90 hover:bg-card' : 'border-line bg-card hover:border-forest')}>
          <Icon name="panel-left" size={19} />
        </button>
      )}
      <form role="search" onSubmit={submit} className="relative ml-auto w-full max-w-sm">
        <label htmlFor="topbar-q" className="sr-only">
          Site search
        </label>
        <span aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted">
          <Icon name="search" size={17} />
        </span>
        <input
          id="topbar-q"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search animals, tools, or experiments…"
          autoComplete="off"
          className={cx('field min-h-10 w-full rounded-full py-1.5 pl-10 text-sm', overlay && 'border-transparent bg-card/90')}
        />
      </form>
      <div className="flex items-center gap-2">
        <ThemeToggle glass={overlay} />
        <NotificationsMenu glass={overlay} />
        <NameChip avatarOnly glass={overlay} />
      </div>
    </div>
  );
}
