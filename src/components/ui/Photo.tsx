import { useEffect, useState, type ReactNode } from 'react';
import { cx } from '../../utils/cx';

interface Props {
  src: string;
  alt: string;
  className?: string;
  /** Shown while the photograph is missing (before `npm run images`), so the layout never breaks. */
  fallback?: ReactNode;
  position?: string;
  eager?: boolean;
  /** Draw nothing when missing (for photographs laid over other artwork). */
  bare?: boolean;
  /** Called once when neither the photograph nor its preview could be loaded. */
  onMissing?: () => void;
}

/** A photograph from this site's own /images folder, with a graceful placeholder when the file is not there. */
/** Reference preview used until a credited photograph has been downloaded. */
export const previewOf = (src: string) => (src.startsWith('/images/') && !src.startsWith('/images/preview/') ? src.replace('/images/', '/images/preview/') : null);

export default function Photo({ src, alt, className, fallback, position = 'center', eager, bare, onMissing }: Props) {
  const [stage, setStage] = useState(0); // 0 = credited photograph, 1 = preview image, 2 = placeholder
  useEffect(() => setStage(0), [src]);
  useEffect(() => {
    if (stage >= 2) onMissing?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage]);
  const preview = previewOf(src);
  const failed = stage >= 2 || (stage === 1 && !preview);
  const shown = stage === 1 && preview ? preview : src;
  if (failed && bare) return null;
  if (failed) {
    return (
      <div role="img" aria-label={alt} className={cx('flex items-center justify-center bg-sage text-brand', className)}>
        {fallback}
      </div>
    );
  }
  return (
    <img
      src={shown}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      draggable={false}
      onError={() => setStage((s) => (s === 0 && preview ? 1 : 2))}
      className={cx('object-cover', className)}
      style={{ objectPosition: position }}
    />
  );
}
