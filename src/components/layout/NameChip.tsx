import { useEffect, useRef, useState } from 'react';
import { cx } from '../../utils/cx';
import { usePassport } from '../../hooks/usePassport';
import { cleanName, MAX_NAME_LENGTH, updatePassport } from '../../lib/passport';

/** Optional display name, stored only in this browser. There are no accounts. */
export default function NameChip({ avatarOnly, glass }: { avatarOnly?: boolean; glass?: boolean }) {
  const name = usePassport().preferences.displayName;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(name);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) input.current?.focus();
  }, [editing]);

  const save = () => {
    const next = cleanName(draft);
    updatePassport((p) => ({ ...p, preferences: { ...p.preferences, displayName: next } }));
    setEditing(false);
  };

  if (editing) {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
        className={avatarOnly ? 'absolute right-0 z-40 flex items-center gap-1.5 rounded-2xl border border-line bg-card p-2 shadow-lift' : 'flex items-center gap-1.5'}
      >
        <label htmlFor="display-name" className="sr-only">
          Your name (optional, saved only in this browser)
        </label>
        <input
          ref={input}
          id="display-name"
          value={draft}
          maxLength={MAX_NAME_LENGTH}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === 'Escape' && setEditing(false)}
          placeholder="Your name"
          className="field min-h-10 w-36 py-1"
          autoComplete="off"
        />
        <button type="submit" className="btn-primary min-h-10 px-3 py-1 text-sm">
          Save
        </button>
      </form>
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        setDraft(name);
        setEditing(true);
      }}
      title="Set an optional display name. It stays in this browser."
      className={cx('flex min-h-10 items-center gap-2 rounded-full border text-sm font-semibold text-ink', avatarOnly ? 'min-w-10 justify-center p-1.5' : 'pl-1.5 pr-3', glass ? 'border-transparent bg-card/90 hover:bg-card' : 'border-line bg-card hover:border-forest')}
    >
      <span aria-hidden="true" className="flex h-7 w-7 items-center justify-center rounded-full bg-forest text-xs font-bold text-ivory">
        {name ? name.charAt(0).toUpperCase() : 'G'}
      </span>
      {!avatarOnly && <span>{name || 'Guest'}</span>}
      {avatarOnly && <span className="sr-only">{name || 'Guest'}</span>}
      <span className="sr-only">. Change your name</span>
    </button>
  );
}
