import { useEffect, useRef } from 'react';
import { cx } from '../../utils/cx';

interface Props {
  source: HTMLCanvasElement | null;
  label: string;
  caption?: string;
  className?: string;
}

/** Draws a source canvas into a responsive canvas. The caption (optional) is shown below. */
export default function CanvasView({ source, label, caption, className }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const target = ref.current;
    if (!target || !source) return;
    target.width = source.width;
    target.height = source.height;
    target.getContext('2d')?.drawImage(source, 0, 0);
  }, [source]);

  return (
    <figure className={cx('min-w-0', className)}>
      <canvas ref={ref} role="img" aria-label={label} className="block h-auto w-full rounded-xl border border-line bg-card" />
      {(caption ?? label) && <figcaption className="mt-1.5 text-sm font-medium text-ink">{caption ?? label}</figcaption>}
    </figure>
  );
}
