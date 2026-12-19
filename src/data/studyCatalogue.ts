import { MODES, type ModeInfo } from '../types/simulation';
import { ANIMALS, ANIMAL_GROUPS, type Animal, type AnimalGroup } from './animals';
import { TIER_INFO } from './tiers';
import { STUDY, animalStudy, modeStudy, type StudyTopic } from './study';

export type StudyGroup = 'modes' | 'animals' | 'tools';

export interface SelfCheck {
  q: string;
  a: string;
}

export interface StudyEntry {
  group: StudyGroup;
  id: string;
  path: string;
  /** Short line for cards and search. */
  blurb: string;
  /** Where the feature itself lives. */
  tryIt: { to: string; label: string };
  selfCheck: SelfCheck[];
  topic: StudyTopic;
}

export const STUDY_GROUPS: { id: StudyGroup; title: string; intro: string }[] = [
  { id: 'modes', title: 'Human vision types', intro: 'How each simulated type of colour vision works, what it changes and where it falls short.' },
  { id: 'animals', title: 'Animal vision', intro: 'Receptors, evidence and uncertainty for every species in the catalogue.' },
  { id: 'tools', title: 'Tools and methods', intro: 'The maths and method behind each tool, with its limits.' },
];

const pathFor = (group: StudyGroup, id: string) => `/learn/study/${group}/${id}`;

function modeEntry(info: ModeInfo): StudyEntry {
  const topic = modeStudy(info);
  const slider = info.kind === 'anomalous' ? 'Severity: it moves between the published matrices from typical vision to the extreme case.' : 'Blend: it mixes the simulated result with the original image.';
  return {
    group: 'modes',
    id: info.id,
    path: pathFor('modes', info.id),
    blurb: info.summary,
    tryIt: { to: '/human-vision?tab=simulate', label: 'Open the Human Vision Lab' },
    selfCheck: [
      { q: `Which cone function is affected in ${info.label}?`, a: info.cone },
      { q: `What does the slider do for ${info.label}?`, a: slider },
      { q: 'Name one practical consequence.', a: topic.examples[0] },
    ],
    topic,
  };
}

function animalEntry(animal: Animal): StudyEntry {
  const topic = animalStudy(animal);
  const numeric = animal.receptors.filter((r) => r.peakNm !== null);
  return {
    group: 'animals',
    id: animal.id,
    path: pathFor('animals', animal.id),
    blurb: `${animal.group} · ${TIER_INFO[animal.tier].name}`,
    tryIt: { to: `/animal-vision/${animal.id}`, label: `Open the ${animal.name} profile` },
    selfCheck: [
      { q: `What evidence tier is ${animal.name}, and what does it mean?`, a: `${TIER_INFO[animal.tier].name}. ${TIER_INFO[animal.tier].blurb}` },
      { q: 'Which receptor peaks are listed in the sources?', a: numeric.length > 0 ? numeric.map((r) => `${r.label} ${r.peakNm} nm`).join(', ') : 'No numeric peaks are listed in the sources used.' },
      { q: 'Does the app offer an image preview, and why?', a: animal.preview ? 'Yes. Two cited visible-range peaks allow a two-receptor model.' : 'No. The data do not support a faithful preview on a three-primary screen.' },
    ],
    topic,
  };
}

const TOOL_META: { id: keyof typeof STUDY; blurb: string; tryIt: { to: string; label: string }; selfCheck: SelfCheck[] }[] = [
  {
    id: 'contrast',
    blurb: 'Contrast ratios, formulas and accessible choices',
    tryIt: { to: '/contrast', label: 'Open Colour & Contrast' },
    selfCheck: [
      { q: 'What ratio does normal text need for WCAG AA?', a: '4.5:1 (7:1 for AAA).' },
      { q: 'Write the contrast formula.', a: '(L lighter + 0.05) ÷ (L darker + 0.05), where L is relative luminance.' },
    ],
  },
  {
    id: 'accessibility',
    blurb: 'Why a colour pair fails and how fixes work',
    tryIt: { to: '/accessibility', label: 'Open the Accessibility analyzer' },
    selfCheck: [
      { q: 'When is a pair flagged as confusable?', a: 'When its simulated ΔE76 is below 10, or a clear original difference shrinks to 30% or less.' },
      { q: 'Does passing the check make a design WCAG compliant?', a: 'No. It estimates distinguishability only.' },
    ],
  },
  {
    id: 'palette',
    blurb: 'Colour relationships and generated variations',
    tryIt: { to: '/palette', label: 'Open the Palette Explorer' },
    selfCheck: [
      { q: 'How is a complementary colour found?', a: 'By rotating the HSL hue by 180°.' },
      { q: 'What do analogous colours use?', a: 'Hues 30° either side of the base colour.' },
    ],
  },
  {
    id: 'performance',
    blurb: 'Metrics and benchmark method',
    tryIt: { to: '/performance', label: 'Open the Performance Lab' },
    selfCheck: [
      { q: 'How is the frames-per-second upper bound calculated?', a: '1000 ÷ milliseconds per frame, for the transform only.' },
      { q: 'Why can real Live Lab rates be lower?', a: 'Camera capture, drawing and page work are not included in the benchmark.' },
    ],
  },
  {
    id: 'live',
    blurb: 'How camera frames are processed, and browser limits',
    tryIt: { to: '/live', label: 'Open the Live Lab' },
    selfCheck: [
      { q: 'When does the camera start?', a: 'Only after you press Start and allow the browser prompt.' },
      { q: 'Where are frames processed?', a: 'In your browser, on the CPU. They are never sent anywhere.' },
    ],
  },
  {
    id: 'studio',
    blurb: 'How images and videos are processed and exported',
    tryIt: { to: '/studio', label: 'Open the Studio' },
    selfCheck: [
      { q: 'How is video exported?', a: 'By recording the processed canvas in real time as WebM, where the browser supports it. There is no audio.' },
      { q: 'Is a file uploaded to a server?', a: 'No. It stays in your browser.' },
    ],
  },
  {
    id: 'quest',
    blurb: 'How Vision Quest answers are decided',
    tryIt: { to: '/vision-quest', label: 'Open Vision Quest' },
    selfCheck: [
      { q: 'How is the correct pair in "Which pair disappears?" decided?', a: 'By the same ΔE rule as the Accessibility analyzer, applied to simulated colours.' },
      { q: 'Is Vision Quest a colour vision test?', a: 'No. It is educational.' },
    ],
  },
];

export const STUDY_ENTRIES: readonly StudyEntry[] = [
  ...MODES.filter((m) => m.id !== 'normal').map(modeEntry),
  ...ANIMALS.map(animalEntry),
  ...TOOL_META.map((t) => ({ group: 'tools' as const, id: t.id, path: pathFor('tools', t.id), blurb: t.blurb, tryIt: t.tryIt, selfCheck: t.selfCheck, topic: STUDY[t.id] })),
];

export function getStudyEntry(group: string | undefined, id: string | undefined): StudyEntry | undefined {
  return STUDY_ENTRIES.find((e) => e.group === group && e.id === id);
}

export function entriesInGroup(group: StudyGroup): StudyEntry[] {
  return STUDY_ENTRIES.filter((e) => e.group === group);
}

/** Full study page for a topic id such as "mode-deuteranopia", "animal-dog" or "contrast". */
export function studyPathForTopic(topicId: string): string | null {
  const found = STUDY_ENTRIES.find((e) => e.topic.id === topicId);
  return found ? found.path : null;
}

export function animalGroupEntries(group: AnimalGroup): StudyEntry[] {
  return entriesInGroup('animals').filter((e) => ANIMALS.find((a) => a.id === e.id)?.group === group);
}
export { ANIMAL_GROUPS };
