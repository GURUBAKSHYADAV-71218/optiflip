import type { ReactNode } from 'react';
import Icon from './Icon';
import { cx } from '../../utils/cx';

interface Props {
  tone?: 'info' | 'warn' | 'error' | 'success';
  title?: string;
  children: ReactNode;
  className?: string;
}

const TONES = {
  info: 'border-forest/25 bg-sage',
  warn: 'border-marigold bg-saffron/20',
  error: 'border-coral-dark/50 bg-coral/15',
  success: 'border-forest/40 bg-sage',
} as const;

export default function Notice({ tone = 'info', title, children, className }: Props) {
  return (
    <div role={tone === 'error' ? 'alert' : undefined} className={cx('flex gap-3 rounded-xl border p-4 text-sm leading-relaxed', TONES[tone], className)}>
      <Icon name={tone === 'error' || tone === 'warn' ? 'info' : tone === 'success' ? 'check' : 'info'} className="mt-0.5 shrink-0 text-brand" />
      <div className="min-w-0">
        {title && <p className="font-semibold text-ink">{title}</p>}
        <div className="text-ink/90">{children}</div>
      </div>
    </div>
  );
}
