/**
 * Version of the scientific model data (matrices, receptor peaks, thresholds).
 * Bump it, and add a changelog entry, whenever a value that changes a result changes.
 * Semantic versioning: major = method change, minor = data added or corrected, patch = wording only.
 */
export const MODEL_VERSION = '2.0.0';

export interface ModelChange {
  version: string;
  date: string;
  changes: string[];
}

/** Newest first. */
export const MODEL_CHANGELOG: readonly ModelChange[] = [
  {
    version: '2.0.0',
    date: '2026-12',
    changes: [
      'Human vision: Machado, Oliveira & Fernandes (2009) severity tables with linear interpolation; Rec. 709 luminance approximation for achromatopsia.',
      'Animal vision: Govardovskii et al. (2000) A1 template at cited peaks; dichromat projection for dog and horse, indicative previews for cat and honeybee.',
      'Catalogue of 24 animals with evidence tiers A, B and C.',
      'Accessibility rule of thumb: simulated ΔE76 below 10, or a difference shrinking to 30% or less of the original.',
    ],
  },
];
