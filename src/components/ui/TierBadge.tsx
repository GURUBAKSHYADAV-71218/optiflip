import { cx } from '../../utils/cx';

import { TIER_INFO, type Tier } from '../../data/tiers';

export { TIER_INFO };
export type { Tier };

export default function TierBadge({ tier, short = false }: { tier: Tier; short?: boolean }) {
  const info = TIER_INFO[tier];
  return (
    <span className={cx('inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold', info.classes)} title={info.blurb}>
      {short ? `Tier ${tier}` : info.name}
    </span>
  );
}
