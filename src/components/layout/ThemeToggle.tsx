import Icon from '../ui/Icon';
import { cx } from '../../utils/cx';
import { usePassport } from '../../hooks/usePassport';
import { setThemeChoice } from '../../lib/theme';

/** Sun / moon button. The first press switches away from whatever is showing now; the choice is kept locally. */
export default function ThemeToggle({ glass }: { glass?: boolean }) {
  const { theme } = usePassport().preferences;
  const showingDark =
    theme === 'dark' || (theme === 'system' && typeof document !== 'undefined' && document.documentElement.dataset.theme === 'dark');
  return (
    <button
      type="button"
      onClick={() => setThemeChoice(showingDark ? 'light' : 'dark')}
      aria-pressed={showingDark}
      aria-label={showingDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={showingDark ? 'Light theme' : 'Dark theme'}
      className={cx('flex min-h-10 min-w-10 items-center justify-center rounded-full border text-brand', glass ? 'border-transparent bg-card/90 hover:bg-card' : 'border-line bg-card hover:border-forest')}
    >
      <Icon name={showingDark ? 'sun' : 'moon'} size={19} />
    </button>
  );
}
