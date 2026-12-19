import { ANIMALS } from '../data/animals';
import { getModeInfo, type SimulationMode } from '../types/simulation';
import { wcagChecks } from './colorMath';

/** Curated content for Vision Quest. Round generation and grading live in quest.ts; correctness is re-verified by tests. */

export interface DisappearEntry {
  mode: SimulationMode;
  /** Becomes hard to tell apart under `mode`. */
  hidden: readonly [string, string];
  /** Stay clearly distinguishable under `mode`. */
  clear: readonly [readonly [string, string], readonly [string, string]];
}

export const DISAPPEAR_BANK: readonly DisappearEntry[] = [
  { mode: 'deuteranopia', hidden: ['#d62728', '#2ca02c'], clear: [['#0072b2', '#e69f00'], ['#111111', '#f0e442']] },
  { mode: 'protanopia', hidden: ['#d62728', '#1b6e3a'], clear: [['#0072b2', '#f0e442'], ['#7b3fa0', '#ffd23f']] },
  { mode: 'tritanopia', hidden: ['#2ca02c', '#009e9e'], clear: [['#d62728', '#009e9e'], ['#111111', '#f0e442']] },
  { mode: 'deuteranopia', hidden: ['#f58231', '#9acd32'], clear: [['#000080', '#ffffff'], ['#7b3fa0', '#f0e442']] },
  { mode: 'protanopia', hidden: ['#ff7f0e', '#2ca02c'], clear: [['#1f4eb4', '#f4c542'], ['#0b1f5e', '#a6e3a1']] },
  { mode: 'deuteranopia', hidden: ['#e377c2', '#17becf'], clear: [['#0072b2', '#d55e00'], ['#111111', '#d2b48c']] },
  { mode: 'protanopia', hidden: ['#d55e00', '#808000'], clear: [['#111111', '#ffffff'], ['#0072b2', '#f0e442']] },
  { mode: 'tritanopia', hidden: ['#4a90d9', '#3cb371'], clear: [['#d55e00', '#56b4e9'], ['#cc3399', '#2ca02c']] },
];

export interface PaletteEntry {
  /** Every color stays distinguishable under deuteranopia. */
  safe: readonly string[];
  /** At least one pair of colors becomes hard to tell apart under deuteranopia. */
  unsafe: readonly string[];
}

export const PALETTE_BANK: readonly PaletteEntry[] = [
  { safe: ['#0072b2', '#e69f00', '#111111', '#f0e442'], unsafe: ['#d62728', '#2ca02c', '#ff7f0e', '#8b5a2b'] },
  { safe: ['#1f4eb4', '#f0e442', '#7a1f1f', '#f5f5f5'], unsafe: ['#e6194b', '#3cb44b', '#ffe119', '#808000'] },
  { safe: ['#0b1f5e', '#ffd23f', '#56b4e9', '#d55e00'], unsafe: ['#cc3399', '#009e9e', '#9a9a9a', '#1f4eb4'] },
  { safe: ['#0072b2', '#d55e00', '#f5f5f5', '#111111'], unsafe: ['#f4a0a0', '#a6e3a1', '#d2b48c', '#1f4eb4'] },
  { safe: ['#332288', '#ddcc77', '#88ccee', '#aa4499'], unsafe: ['#d55e00', '#009e73', '#cc79a7', '#999999'] },
];

export interface ContrastEntry {
  fg: string;
  bg: string;
}

/** None of these is within 0.3 of the AA threshold (4.5:1); a test enforces it. */
export const CONTRAST_BANK: readonly ContrastEntry[] = [
  { fg: '#949494', bg: '#ffffff' },
  { fg: '#595959', bg: '#ffffff' },
  { fg: '#1b6e3a', bg: '#faf6ec' },
  { fg: '#c9a227', bg: '#ffffff' },
  { fg: '#e6b800', bg: '#111111' },
  { fg: '#ff7f0e', bg: '#ffffff' },
  { fg: '#2e7d32', bg: '#ffffff' },
  { fg: '#9a9a9a', bg: '#f5f5f5' },
  { fg: '#1f4eb4', bg: '#e8e8e8' },
  { fg: '#808080', bg: '#ffffff' },
];

export interface KnowledgeOption {
  id: string;
  label: string;
}

export interface KnowledgeEntry {
  id: string;
  prompt: string;
  options: readonly KnowledgeOption[];
  correct: string;
  explanation: string;
  /** Evaluates the claim against the app's own data. Tests require it to return true for every entry. */
  check: () => boolean;
}

const CONES: readonly KnowledgeOption[] = [
  { id: 'l', label: 'L cones (long wavelength)' },
  { id: 'm', label: 'M cones (medium wavelength)' },
  { id: 's', label: 'S cones (short wavelength)' },
  { id: 'rods', label: 'Rods only' },
];

export const KNOWLEDGE_BANK: readonly KnowledgeEntry[] = [
  {
    id: 'protan-cone',
    prompt: 'Protanopia is modelled as the absence of which cone type?',
    options: CONES,
    correct: 'l',
    explanation: 'Protan types involve the L (long-wavelength) cones. Reds lose brightness and are easily confused with greens and browns.',
    check: () => /\bL\b/.test(getModeInfo('protanopia').cone) && getModeInfo('protanopia').family === 'protan',
  },
  {
    id: 'deutan-cone',
    prompt: 'Deuteranopia is modelled as the absence of which cone type?',
    options: CONES,
    correct: 'm',
    explanation: 'Deutan types involve the M (medium-wavelength) cones. Greens and reds move closer together.',
    check: () => /\bM\b/.test(getModeInfo('deuteranopia').cone) && getModeInfo('deuteranopia').family === 'deutan',
  },
  {
    id: 'tritan-cone',
    prompt: 'Tritanopia is modelled as the absence of which cone type?',
    options: CONES,
    correct: 's',
    explanation: 'Tritan types involve the S (short-wavelength) cones, so blues and greens, or yellows and pinks, can look alike. It is much rarer than the red-green types.',
    check: () => /\bS\b/.test(getModeInfo('tritanopia').cone) && getModeInfo('tritanopia').family === 'tritan',
  },
  {
    id: 'severity-meaning',
    prompt: 'In OptiFlip, what does the strength control mean for Deuteranomaly?',
    options: [
      { id: 'severity', label: 'Severity: a model parameter, not a clinical grade' },
      { id: 'blend', label: 'A blend between the original image and the simulation' },
      { id: 'brightness', label: 'Brightness of the camera image' },
      { id: 'speed', label: 'How many frames per second are processed' },
    ],
    correct: 'severity',
    explanation: 'For the anomalous modes the value is the Machado et al. (2009) severity. 0% is normal color vision and 100% equals the dichromacy simulation. It is not a medical measurement.',
    check: () => getModeInfo('deuteranomaly').kind === 'anomalous' && getModeInfo('deuteranomaly').controlLabel === 'Severity',
  },
  {
    id: 'blend-mode',
    prompt: 'Which of these modes uses a blend with the original image, not a severity value?',
    options: [
      { id: 'protanomaly', label: 'Protanomaly' },
      { id: 'deuteranomaly', label: 'Deuteranomaly' },
      { id: 'tritanomaly', label: 'Tritanomaly' },
      { id: 'tritanopia', label: 'Tritanopia' },
    ],
    correct: 'tritanopia',
    explanation: 'The dichromacy modes (protanopia, deuteranopia, tritanopia) and achromatopsia blend 0 to 100% with the original. Only the three "-anomaly" modes use severity.',
    check: () =>
      getModeInfo('tritanopia').kind === 'dichromacy' &&
      (['protanomaly', 'deuteranomaly', 'tritanomaly'] as const).every((id) => getModeInfo(id).kind === 'anomalous'),
  },
  {
    id: 'tier-c',
    prompt: 'What does a Tier C entry in the animal catalogue mean?',
    options: [
      { id: 'profile', label: 'A text profile only: no verified spectral data here, so no image transform is offered' },
      { id: 'measured', label: 'Every receptor peak was measured and a full model is computed' },
      { id: 'live', label: 'The animal can be simulated on the live camera' },
      { id: 'extinct', label: 'The species is extinct' },
    ],
    correct: 'profile',
    explanation: 'Tier A entries have sourced receptor peaks for a receptor-catch model, Tier B entries are conceptual illustrations, and Tier C entries are profile only. In this catalogue no Tier C entry has an image preview.',
    check: () => ANIMALS.some((a) => a.tier === 'C') && ANIMALS.filter((a) => a.tier === 'C').every((a) => a.preview === null),
  },
  {
    id: 'aa-threshold',
    prompt: 'What is the minimum WCAG AA contrast ratio for normal-size text?',
    options: [
      { id: '3', label: '3:1' },
      { id: '4.5', label: '4.5:1' },
      { id: '7', label: '7:1' },
      { id: '10', label: '10:1' },
    ],
    correct: '4.5',
    explanation: 'AA needs 4.5:1 for normal text and 3:1 for large text and UI components. AAA needs 7:1 for normal text.',
    check: () => {
      const row = (ratio: number) => wcagChecks(ratio).find((c) => c.id === 'aa-normal');
      return row(4.5)?.pass === true && row(4.49)?.pass === false && row(4.5)?.required === 4.5;
    },
  },
  {
    id: 'achromatopsia-limit',
    prompt: 'What does OptiFlip\'s Achromatopsia mode reproduce?',
    options: [
      { id: 'colour-only', label: 'Only the loss of color (a luminance approximation)' },
      { id: 'everything', label: 'Color loss, glare sensitivity and reduced sharpness' },
      { id: 'night', label: 'Rod-based night vision' },
      { id: 'tint', label: 'A blue tint' },
    ],
    correct: 'colour-only',
    explanation: 'The mode removes color using a luminance approximation. It does not reproduce glare sensitivity, reduced acuity or the different brightness response of rod vision.',
    check: () => getModeInfo('achromatopsia').kind === 'monochromacy' && /glare/.test(getModeInfo('achromatopsia').limitations),
  },
  {
    id: 'catalogue-size',
    prompt: `How many species does the animal catalogue contain?`,
    options: [
      { id: String(ANIMALS.length - 6), label: String(ANIMALS.length - 6) },
      { id: String(ANIMALS.length), label: String(ANIMALS.length) },
      { id: String(ANIMALS.length + 8), label: String(ANIMALS.length + 8) },
      { id: String(ANIMALS.length + 26), label: String(ANIMALS.length + 26) },
    ],
    correct: String(ANIMALS.length),
    explanation: `The catalogue in this app lists ${ANIMALS.length} entries, each with an evidence tier and sources.`,
    check: () => ANIMALS.length > 0,
  },
];
