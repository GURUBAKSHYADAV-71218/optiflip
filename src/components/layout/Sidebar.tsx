import { useNavigate, NavLink, Link } from 'react-router-dom';
import EyeMark from '../ui/EyeMark';
import Icon from '../ui/Icon';
import ScenicArt from './ScenicArt';
import Photo from '../ui/Photo';
import { scenePhotoUrl } from '../../data/images';
import { BRAND, NAV_ITEMS } from '../../data/nav';
import { useCameraStatus } from '../../hooks/useCameraStatus';
import { useQuickActions } from '../../hooks/useQuickActions';
import { cx } from '../../utils/cx';

interface Props {
  /** Called after any navigation, so the mobile drawer can close. */
  onNavigate?: () => void;
  /** Desktop only: hides the whole sidebar. */
  onHide?: () => void;
}

const CAMERA_LABEL: Record<string, string> = {
  idle: 'Camera is off',
  requesting: 'Waiting for permission',
  active: 'Camera is on',
  denied: 'Camera blocked',
  'no-device': 'No camera found',
  unavailable: 'Camera unavailable',
  unsupported: 'Camera not supported',
};

export default function Sidebar({ onNavigate, onHide }: Props) {
  const navigate = useNavigate();
  const { takeSnapshot } = useQuickActions();
  const { status } = useCameraStatus();

  const go = (to: string) => {
    navigate(to);
    onNavigate?.();
  };

  const snapshot = () => {
    if (takeSnapshot()) {
      onNavigate?.();
      return;
    }
    go('/live?snapshot=1');
  };

  return (
    <div className="flex h-full flex-col border-r border-line bg-parchment text-ink">
      <div className="flex items-center gap-3 px-5 pb-3 pt-5">
        <Link to="/" onClick={onNavigate} className="flex items-center gap-3" aria-label="OptiFlip home">
          <EyeMark size={52} />
          <div className="leading-tight">
            <p className="font-display text-[1.7rem] font-semibold text-brand">{BRAND.name}</p>
            <p className="text-xs font-semibold text-muted">{BRAND.line}</p>
          </div>
        </Link>
        {onHide && (
          <button type="button" onClick={onHide} aria-label="Hide sidebar" title="Hide sidebar" className="ml-auto flex min-h-9 min-w-9 items-center justify-center rounded-xl text-muted hover:bg-sage hover:text-brand">
            <Icon name="panel-left" size={20} />
          </button>
        )}
      </div>

      <nav aria-label="Main" className="min-h-0 flex-1 overflow-y-auto px-3 py-2">
        <ul className="space-y-0">
          {NAV_ITEMS.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                end={item.path === '/'}
                onClick={onNavigate}
                className={({ isActive }: { isActive: boolean }) =>
                  cx(
                    'sb-item flex min-h-9 items-center gap-3 rounded-full px-3.5 text-[0.92rem] font-medium transition-colors',
                    isActive ? 'bg-gradient-to-r from-forest to-[#2f7152] text-ivory shadow-soft' : 'text-ink hover:bg-sage',
                  )
                }
              >
                {({ isActive }: { isActive: boolean }) => (
                  <>
                    <Icon name={item.icon} size={19} />
                    <span>{item.label}</span>
                    {item.badge && <span className="rounded-full bg-saffron/40 px-2 py-0.5 text-[10px] font-bold text-ink">{item.badge}</span>}
                    {isActive && <Icon name="arrow-right" size={16} className="ml-auto" />}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <section aria-label="Quick actions" className="border-t border-line px-3 pb-3 pt-2">
        <div className="relative mb-2 overflow-hidden rounded-2xl bg-deep sb-promo px-3.5 py-3 text-ivory">
          <ScenicArt className="pointer-events-none absolute inset-0 h-full w-full opacity-80" />
          <Photo src={scenePhotoUrl('valley-forest')} alt="" bare className="absolute inset-0 h-full w-full" />
          <div className="absolute inset-0 bg-gradient-to-t from-deep/70 to-deep/10" aria-hidden="true" />
          <div className="relative pt-6">
            <p className="font-hand text-[1.7rem] leading-[1.05]">Different eyes. Same world.</p>
            <Link to="/animal-vision" onClick={onNavigate} className="mt-2 inline-flex min-h-8 items-center gap-1.5 rounded-full border border-ivory/70 px-3.5 text-xs font-bold text-ivory hover:bg-ivory/20">
              Explore <Icon name="arrow-right" size={13} />
            </Link>
          </div>
        </div>
        <p className="eyebrow mb-1.5">Quick actions</p>
        <div className="grid gap-1.5">
          <button type="button" onClick={() => go('/live?start=1')} className="flex min-h-9 items-center gap-2.5 rounded-xl border border-line bg-card px-3 text-sm font-semibold text-brand hover:border-forest">
            <Icon name="camera" size={18} />
            Open Camera
          </button>
          <button type="button" onClick={() => go('/studio')} className="flex min-h-9 items-center gap-2.5 rounded-xl border border-line bg-card px-3 text-sm font-semibold text-brand hover:border-forest">
            <Icon name="upload" size={18} />
            Upload Image / Video
          </button>
          <button type="button" onClick={snapshot} className="flex min-h-9 items-center gap-2.5 rounded-xl border border-line bg-card px-3 text-sm font-semibold text-brand hover:border-forest">
            <Icon name="scan" size={18} />
            Take a Snapshot
          </button>
        </div>
        <p role="status" className="mt-2 flex items-center gap-2 text-xs text-muted">
          <span aria-hidden="true" className={cx('h-2 w-2 rounded-full', status === 'active' ? 'bg-forest' : 'bg-line')} />
          {CAMERA_LABEL[status] ?? 'Camera is off'}
        </p>
      </section>
    </div>
  );
}
