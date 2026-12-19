import { useState } from 'react';
import Icon from '../ui/Icon';
import { copyToClipboard } from '../../utils/clipboard';
import { cx } from '../../utils/cx';

interface Props {
  text: string;
  label: string;
  /** Visible text; defaults to the label. */
  children?: string;
  small?: boolean;
  className?: string;
}

/** Copies on click only. If the browser blocks the clipboard, the text is shown for manual copying. */
export default function CopyButton({ text, label, children, small, className }: Props) {
  const [state, setState] = useState<'idle' | 'copied' | 'blocked'>('idle');

  const onClick = async () => {
    const ok = await copyToClipboard(text);
    setState(ok ? 'copied' : 'blocked');
    if (ok) window.setTimeout(() => setState('idle'), 2000);
  };

  return (
    <span className={cx('inline-flex min-w-0 flex-col gap-1', className)}>
      <button type="button" className={cx('btn-secondary', small && 'btn-sm')} aria-label={label} onClick={onClick}>
        <Icon name={state === 'copied' ? 'check' : 'copy'} size={16} />
        {children ?? label}
      </button>
      <span role="status" aria-live="polite" className="text-xs text-muted">
        {state === 'copied' && 'Copied.'}
        {state === 'blocked' && 'Your browser blocked clipboard access. Select the text below and copy it yourself.'}
      </span>
      {state === 'blocked' && (
        <textarea readOnly rows={3} value={text} aria-label={`${label}, text to copy manually`} onFocus={(event) => event.currentTarget.select()} className="field w-full font-mono text-xs" />
      )}
    </span>
  );
}
