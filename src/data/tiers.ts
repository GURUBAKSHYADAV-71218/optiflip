export type Tier = 'A' | 'B' | 'C';

export const TIER_INFO: Record<Tier, { name: string; blurb: string; classes: string }> = {
  A: {
    name: 'Tier A · Model-based',
    blurb: 'Every cone peak used is backed by a cited source, so a receptor-catch model can be computed from it.',
    classes: 'border-forest/50 bg-forest text-ivory',
  },
  B: {
    name: 'Tier B · Conceptual',
    blurb: 'Only some values are sourced, or they are behavioural or category-level. Shown as an indicative illustration, not a measured model.',
    classes: 'border-marigold bg-saffron/30 text-ink',
  },
  C: {
    name: 'Tier C · Profile only',
    blurb: 'No verified spectral data in this catalogue yet. A text profile only; no image transform is offered.',
    classes: 'border-line bg-sage text-ink',
  },
};
