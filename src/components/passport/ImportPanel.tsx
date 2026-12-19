import { useId, useMemo, useState, type ChangeEvent } from 'react';
import Notice from '../ui/Notice';
import Icon from '../ui/Icon';
import { parsePassportText, setPassport, type Passport } from '../../lib/passport';
import { planImport, type ImportMode } from './importPlan';

const MAX_FILE_BYTES = 1_000_000;

interface Parsed {
  fileName: string;
  passport: Passport;
}

interface Props {
  current: Passport;
  onStorageFailed: () => void;
}

export default function ImportPanel({ current, onStorageFailed }: Props) {
  const inputId = useId();
  const [parsed, setParsed] = useState<Parsed | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [mode, setMode] = useState<ImportMode>('merge');
  const [status, setStatus] = useState('');

  const plan = useMemo(() => (parsed ? planImport(current, parsed.passport, mode) : null), [current, parsed, mode]);

  const onFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const file = input.files?.[0];
    setStatus('');
    setParsed(null);
    setErrors([]);
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) {
      setErrors(['That file is larger than 1 MB, which is far more than a Vision Passport needs. Choose the .json file you exported from OptiFlip.']);
      input.value = '';
      return;
    }
    try {
      const text = await file.text();
      const result = parsePassportText(text);
      if (result.ok) setParsed({ fileName: file.name, passport: result.passport });
      else setErrors(result.errors);
    } catch {
      setErrors(['The file could not be read.']);
    }
    input.value = '';
  };

  const apply = () => {
    if (!plan) return;
    const ok = setPassport(plan.next);
    if (!ok) onStorageFailed();
    setStatus(ok ? 'Import applied. Your Vision Passport on this device has been updated.' : 'Import applied for this session only: this browser is blocking local storage.');
    setParsed(null);
  };

  return (
    <div>
      <label htmlFor={inputId} className="block text-sm font-semibold text-ink">
        Choose a Vision Passport file (.json)
      </label>
      <input id={inputId} type="file" accept=".json,application/json" onChange={onFile} className="field mt-2 block w-full max-w-md" />
      <p className="mt-2 text-sm text-muted">The file is read by your browser on this device. Nothing is sent anywhere, and nothing changes until you confirm.</p>

      {errors.length > 0 && (
        <Notice tone="error" title="This file cannot be imported" className="mt-4">
          <ul className="list-disc space-y-1 pl-5">
            {errors.map((e, i) => (
              <li key={i}>{e}</li>
            ))}
          </ul>
        </Notice>
      )}

      {parsed && plan && (
        <div className="mt-4 rounded-2xl border border-line bg-card p-4">
          <h3 className="text-lg text-brand">Ready to import: {parsed.fileName}</h3>
          <fieldset className="mt-3">
            <legend className="text-sm font-semibold text-ink">How should it be applied?</legend>
            <div className="mt-2 space-y-2 text-sm">
              <label className="flex min-h-[2.75rem] items-center gap-3">
                <input type="radio" name="import-mode" checked={mode === 'merge'} onChange={() => setMode('merge')} className="h-4 w-4 accent-forest" />
                <span>
                  <span className="font-semibold text-ink">Merge</span> into what is stored now
                </span>
              </label>
              <label className="flex min-h-[2.75rem] items-center gap-3">
                <input type="radio" name="import-mode" checked={mode === 'replace'} onChange={() => setMode('replace')} className="h-4 w-4 accent-forest" />
                <span>
                  <span className="font-semibold text-ink">Replace</span> everything stored now
                </span>
              </label>
            </div>
          </fieldset>
          <h4 className="mt-4 text-sm font-semibold text-ink">What will change</h4>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-ink/90">
            {plan.lines.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ul>
          <p className="mt-2 text-sm text-muted">Entries in the file that do not pass validation are left out.</p>
          {!plan.changes && <p className="mt-2 text-sm font-semibold text-ink">Applying this would not change anything.</p>}
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" className="btn-primary" onClick={apply} disabled={!plan.changes}>
              <Icon name="check" className="h-4 w-4" /> Apply import
            </button>
            <button type="button" className="btn-secondary" onClick={() => setParsed(null)}>
              Cancel
            </button>
          </div>
        </div>
      )}

      <p role="status" aria-live="polite" className="mt-3 text-sm font-semibold text-ink">
        {status}
      </p>
    </div>
  );
}
