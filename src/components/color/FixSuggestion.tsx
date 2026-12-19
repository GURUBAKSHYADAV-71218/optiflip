import { contrastRatio, hexToRgb } from '../../utils/colorMath';
import { formatRatio } from '../../utils/colorTools';
import { suggestContrastFix } from '../../utils/contrast';
import Swatch from './Swatch';
import CopyButton from './CopyButton';

interface Props {
  fg: string;
  bg: string;
  target: number;
  /** When given, shows an "Apply" button. */
  onApply?: (change: { changed: 'foreground' | 'background'; hex: string }) => void;
}

/** One concrete "try this color" for a target ratio, using only a lightness change. */
export default function FixSuggestion({ fg, bg, target, onApply }: Props) {
  const a = hexToRgb(fg);
  const b = hexToRgb(bg);
  if (!a || !b) return null;
  if (contrastRatio(a, b) >= target) {
    return <p className="text-sm text-ink">Target {target} : 1. Already met, no change needed.</p>;
  }
  const fix = suggestContrastFix(fg, bg, target);
  if (!fix) {
    return <p className="text-sm text-ink">Target {target} : 1. Cannot be reached by changing lightness alone. Try a different base color.</p>;
  }
  const pair = fix.changed === 'foreground' ? { fg: fix.hex, bg } : { fg, bg: fix.hex };
  return (
    <div className="flex flex-wrap items-center gap-3 text-sm">
      <Swatch hex={fix.hex} />
      <div className="min-w-0">
        <p className="font-semibold text-ink">
          Target {target} : 1. Try {fix.changed} <span className="tabular font-mono">{fix.hex}</span>
        </p>
        <p className="text-muted">
          Result: {formatRatio(fix.ratio)} : 1 ({pair.fg} on {pair.bg}). Only the lightness was changed.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <CopyButton text={fix.hex} label={`Copy suggested ${fix.changed} color ${fix.hex}`} small>
          Copy
        </CopyButton>
        {onApply && (
          <button type="button" className="btn-secondary btn-sm" onClick={() => onApply({ changed: fix.changed, hex: fix.hex })}>
            Apply
          </button>
        )}
      </div>
    </div>
  );
}
