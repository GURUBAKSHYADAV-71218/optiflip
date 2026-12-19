import { useRef, type KeyboardEvent } from 'react';
import { cx } from '../../utils/cx';

export interface TabItem<T extends string> {
  id: T;
  label: string;
}

interface Props<T extends string> {
  label: string;
  tabs: ReadonlyArray<TabItem<T>>;
  value: T;
  onChange: (id: T) => void;
  idPrefix: string;
}

/** Accessible tab list with roving focus. Pair each panel with role="tabpanel" and aria-labelledby={`${idPrefix}-tab-${id}`}. */
export default function Tabs<T extends string>({ label, tabs, value, onChange, idPrefix }: Props<T>) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);

  const onKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const index = tabs.findIndex((tab) => tab.id === value);
    let next = -1;
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
    else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = tabs.length - 1;
    if (next < 0) return;
    event.preventDefault();
    onChange(tabs[next].id);
    refs.current[next]?.focus();
  };

  return (
    <div role="tablist" aria-label={label} onKeyDown={onKey} className="flex flex-wrap gap-1 rounded-full border border-line bg-card p-1">
      {tabs.map((tab, index) => {
        const selected = tab.id === value;
        return (
          <button
            key={tab.id}
            ref={(el) => {
              refs.current[index] = el;
            }}
            id={`${idPrefix}-tab-${tab.id}`}
            role="tab"
            type="button"
            aria-selected={selected}
            aria-controls={`${idPrefix}-panel-${tab.id}`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(tab.id)}
            className={cx('min-h-10 rounded-full px-4 text-sm font-semibold transition-colors', selected ? 'bg-forest text-ivory' : 'text-brand hover:bg-sage')}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
