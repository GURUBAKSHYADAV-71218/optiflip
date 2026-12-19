export type SimulationMode =
  | 'normal'
  | 'protanopia'
  | 'protanomaly'
  | 'deuteranopia'
  | 'deuteranomaly'
  | 'tritanopia'
  | 'tritanomaly'
  | 'achromatopsia';

export type CvdFamily = 'protan' | 'deutan' | 'tritan';
export type ModeKind = 'reference' | 'dichromacy' | 'anomalous' | 'monochromacy';
export type ModeCategory = 'Reference' | 'Red-green' | 'Blue-yellow' | 'Monochromacy';

export type ViewLayout = 'simulated' | 'split';

export type CameraStatus =
  | 'idle'
  | 'requesting'
  | 'active'
  | 'denied'
  | 'no-device'
  | 'unavailable'
  | 'unsupported';

export interface ModeInfo {
  id: SimulationMode;
  label: string;
  category: ModeCategory;
  kind: ModeKind;
  family?: CvdFamily;
  summary: string;
  cone: string;
  detail: string;
  affects: string;
  /** How well supported this particular simulation is, in plain words. */
  evidence: string;
  limitations: string;
  /** Label for the strength control. Anomalous modes use severity; the others blend with the original. */
  controlLabel: string;
  controlHelp: string;
  /** Initial value of the strength control, 0-100. */
  defaultValue: number;
  rare?: boolean;
}

const BLEND_HELP = '0% shows the original image; 100% shows the full simulation.';
const SEVERITY_HELP =
  '0% is normal color vision; 100% equals the dichromacy simulation. Severity is a model parameter, not a clinical measurement.';
const GENERAL_LIMIT =
  'An approximation for a typical case. Individuals differ, and camera, display and lighting also affect what you see.';

export const MODES: readonly ModeInfo[] = [
  {
    id: 'normal',
    label: 'Normal vision',
    category: 'Reference',
    kind: 'reference',
    summary: 'Original camera view',
    cone: 'L, M and S cones all contribute',
    detail:
      'Typical trichromatic vision, shown exactly as the camera captured it. Use it as the reference when comparing.',
    affects: 'Nothing is changed.',
    evidence: 'No transform applied.',
    limitations: 'Your own display and the camera still shape what you see.',
    controlLabel: 'Intensity',
    controlHelp: 'Choose a simulation mode to adjust its strength.',
    defaultValue: 100,
  },
  {
    id: 'protanopia',
    label: 'Protanopia',
    category: 'Red-green',
    kind: 'dichromacy',
    family: 'protan',
    summary: 'Red-green · L-cones',
    cone: 'No working L (long-wavelength) cones',
    detail:
      'Without working L-cones, reds lose brightness and are easily confused with greens, browns and oranges.',
    affects: 'Typical confusions: red vs. green, red vs. dark brown, orange vs. yellow-green.',
    evidence: 'Machado et al. (2009) matrix at severity 1.0.',
    limitations: GENERAL_LIMIT,
    controlLabel: 'Blend with original',
    controlHelp: BLEND_HELP,
    defaultValue: 100,
  },
  {
    id: 'protanomaly',
    label: 'Protanomaly',
    category: 'Red-green',
    kind: 'anomalous',
    family: 'protan',
    summary: 'Red-green · reduced L-cone response',
    cone: 'L-cone sensitivity shifted toward the M-cones',
    detail:
      'All three cone types are present, but the L-cones respond more like M-cones. Red-green discrimination is reduced, from mild to close to protanopia.',
    affects: 'Reds look duller and similar hues are easier to confuse as severity rises.',
    evidence: 'Machado et al. (2009) severity table (0.1 steps, interpolated).',
    limitations:
      'Severity is a model parameter (spectral shift), not a clinical grade. It does not map to a diagnosis.',
    controlLabel: 'Severity',
    controlHelp: SEVERITY_HELP,
    defaultValue: 50,
  },
  {
    id: 'deuteranopia',
    label: 'Deuteranopia',
    category: 'Red-green',
    kind: 'dichromacy',
    family: 'deutan',
    summary: 'Red-green · M-cones',
    cone: 'No working M (medium-wavelength) cones',
    detail:
      'Without working M-cones, greens and reds move closer together. Reds do not darken as much as they do in protanopia.',
    affects: 'Typical confusions: green vs. red, green vs. beige, pink vs. gray.',
    evidence: 'Machado et al. (2009) matrix at severity 1.0.',
    limitations: GENERAL_LIMIT,
    controlLabel: 'Blend with original',
    controlHelp: BLEND_HELP,
    defaultValue: 100,
  },
  {
    id: 'deuteranomaly',
    label: 'Deuteranomaly',
    category: 'Red-green',
    kind: 'anomalous',
    family: 'deutan',
    summary: 'Red-green · reduced M-cone response',
    cone: 'M-cone sensitivity shifted toward the L-cones',
    detail:
      'All three cone types are present, but the M-cones respond more like L-cones. It is one of the most common forms of color vision deficiency, and its severity varies widely.',
    affects: 'Greens, yellows and reds can look closer together; muted colors are easy to mix up.',
    evidence: 'Machado et al. (2009) severity table (0.1 steps, interpolated).',
    limitations:
      'Severity is a model parameter (spectral shift), not a clinical grade. It does not map to a diagnosis.',
    controlLabel: 'Severity',
    controlHelp: SEVERITY_HELP,
    defaultValue: 50,
  },
  {
    id: 'tritanopia',
    label: 'Tritanopia',
    category: 'Blue-yellow',
    kind: 'dichromacy',
    family: 'tritan',
    summary: 'Blue-yellow · S-cones',
    cone: 'No working S (short-wavelength) cones',
    detail:
      'Blue light is hard to detect, so blues and greens can look alike and yellows can blend into pinks or light grays. It is much rarer than the red-green types.',
    affects: 'Typical confusions: blue vs. green, yellow vs. violet, pink vs. gray.',
    evidence: 'Machado et al. (2009) matrix at severity 1.0. Tritan simulation has less supporting validation than red-green.',
    limitations: GENERAL_LIMIT,
    controlLabel: 'Blend with original',
    controlHelp: BLEND_HELP,
    defaultValue: 100,
    rare: true,
  },
  {
    id: 'tritanomaly',
    label: 'Tritanomaly',
    category: 'Blue-yellow',
    kind: 'anomalous',
    family: 'tritan',
    summary: 'Blue-yellow · reduced S-cone response',
    cone: 'S-cone response differs from typical',
    detail:
      'All three cone types are present but blue-yellow discrimination is reduced. It is rare, and descriptions of its appearance vary more than for the red-green types.',
    affects: 'Blues and greens, and yellows and pinks, become harder to separate.',
    evidence: 'Machado et al. (2009) severity table. Tritan simulation has less supporting validation than red-green.',
    limitations:
      'Treat as especially approximate. Severity is a model parameter, not a clinical grade.',
    controlLabel: 'Severity',
    controlHelp: SEVERITY_HELP,
    defaultValue: 50,
    rare: true,
  },
  {
    id: 'achromatopsia',
    label: 'Achromatopsia',
    category: 'Monochromacy',
    kind: 'monochromacy',
    summary: 'No color · grayscale approximation',
    cone: 'Little or no cone function',
    detail:
      'People with complete achromatopsia see mainly by lightness, and are often very sensitive to bright light with reduced sharpness. This mode only removes color.',
    affects: 'Everything is judged by brightness alone.',
    evidence: 'Luminance approximation (Rec. 709 weights in linear light). Not a validated model of the condition.',
    limitations:
      'Does not reproduce glare sensitivity, reduced acuity, or the different brightness response of rod vision.',
    controlLabel: 'Blend with original',
    controlHelp: BLEND_HELP,
    defaultValue: 100,
    rare: true,
  },
];

export const MODE_CATEGORIES: readonly ModeCategory[] = ['Reference', 'Red-green', 'Blue-yellow', 'Monochromacy'];

export function getModeInfo(id: SimulationMode): ModeInfo {
  return MODES.find((mode) => mode.id === id) ?? MODES[0];
}

/** Every simulation mode id, in display order. */
export const SIMULATION_MODE_IDS: readonly SimulationMode[] = MODES.map((mode) => mode.id);
