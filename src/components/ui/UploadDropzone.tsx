import { useRef, useState, type DragEvent } from 'react';
import Icon from './Icon';
import { cx } from '../../utils/cx';

interface Props {
  onFile: (file: File) => void;
  busy?: boolean;
  error?: string | null;
  accept: string;
  title: string;
  hint: string;
  id?: string;
}

export default function UploadDropzone({ onFile, busy, error, accept, title, hint, id = 'file-input' }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setOver(false);
    const file = event.dataTransfer.files[0];
    if (file) onFile(file);
  };

  return (
    <div>
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={onDrop}
        className={cx('rounded-2xl border-2 border-dashed p-6 text-center transition-colors', over ? 'border-forest bg-sage' : 'border-line bg-card')}
      >
        <Icon name="upload" size={28} className="mx-auto text-brand" />
        <p className="mt-2 font-display text-lg font-semibold text-brand">{title}</p>
        <p className="mt-1 text-sm text-muted">{hint}</p>
        <button type="button" className="btn-primary mt-4" disabled={busy} onClick={() => input.current?.click()}>
          {busy ? 'Opening…' : 'Choose file'}
        </button>
        <input
          ref={input}
          id={id}
          type="file"
          accept={accept}
          className="sr-only"
          tabIndex={-1}
          aria-label={title}
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) onFile(file);
            event.target.value = '';
          }}
        />
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm text-coral-dark">
          {error}
        </p>
      )}
    </div>
  );
}
