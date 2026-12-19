import { getModeInfo, type SimulationMode } from '../types/simulation';
import type { QuestResult } from '../lib/passport';
import { analyzePair, defaultStrength, findSimilarPairs, simulateHex } from './accessibility';
import { contrastRatio, deltaE76, hexToRgb } from './colorMath';
import { CONTRAST_BANK, DISAPPEAR_BANK, KNOWLEDGE_BANK, PALETTE_BANK } from './questBank';

export const ROUNDS_PER_QUEST = 5;
export const AA_NORMAL = 4.5;

export type QuestId = 'which-pair-disappears' | 'safer-palette' | 'contrast-check' | 'science-quiz';
export const QUEST_IDS: readonly QuestId[] = ['which-pair-disappears', 'safer-palette', 'contrast-check', 'science-quiz'];

export function isQuestId(id: string): id is QuestId {
  return (QUEST_IDS as readonly string[]).includes(id);
}

export interface RoundOption {
  id: string;
  label: string;
  /** Colors as shown in normal vision. */
  colors?: string[];
  /** The same colors after simulation (revealed after answering). */
  simulated?: string[];
  /** One line revealed after answering, computed from the engines. */
  note?: string;
  /** Whether this option is the correct answer (also revealed only after answering). */
  correct: boolean;
}

export interface QuestRound {
  index: number;
  prompt: string;
  mode?: SimulationMode;
  /** For the contrast quest: a text sample to judge. */
  sample?: { fg: string; bg: string };
  options: RoundOption[];
  correctId: string;
  explanation: string;
}

// ---- deterministic random numbers, so rounds can be reproduced in tests ----
export function makeRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffled<T>(items: readonly T[], rng: () => number): T[] {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const LETTERS = ['A', 'B', 'C', 'D'];

function toRgb(hex: string): readonly [number, number, number] {
  return hexToRgb(hex) ?? [0, 0, 0];
}

export function pairDeltaSummary(mode: SimulationMode, a: string, b: string) {
  const r = analyzePair(a, b, [mode])[0];
  return { simulated: [r.fg, r.bg] as [string, string], deltaE: r.deltaE, confusable: r.newlyConfusable };
}

function modeLabel(mode: SimulationMode): string {
  return getModeInfo(mode).label.toLowerCase();
}

function buildDisappear(rng: () => number): QuestRound[] {
  return shuffled(DISAPPEAR_BANK, rng)
    .slice(0, ROUNDS_PER_QUEST)
    .map((entry, index) => {
      const pairs = [entry.hidden, ...entry.clear].map((pair, i) => ({ pair, hidden: i === 0 }));
      const order = shuffled(pairs, rng);
      const options: RoundOption[] = order.map(({ pair, hidden }, i) => {
        const s = pairDeltaSummary(entry.mode, pair[0], pair[1]);
        return {
          id: `pair-${i}`,
          label: `Pair ${LETTERS[i]}`,
          colors: [pair[0], pair[1]],
          simulated: s.simulated,
          note: hidden
            ? `Becomes hard to tell apart: color difference (CIE76 ΔE) falls from ${deltaOf(pair[0], pair[1])} to ${s.deltaE.toFixed(0)}.`
            : `Stays distinguishable: ΔE ${s.deltaE.toFixed(0)} after simulation.`,
          correct: hidden,
        };
      });
      const correct = options.find((o) => o.correct) as RoundOption;
      return {
        index,
        prompt: `Under ${modeLabel(entry.mode)}, which pair becomes hard to tell apart?`,
        mode: entry.mode,
        options,
        correctId: correct.id,
        explanation: `${getModeInfo(entry.mode).label}: ${getModeInfo(entry.mode).detail} The pair that is easy to tell apart in normal vision but flagged as confusable after simulation is ${correct.label}.`,
      };
    });
}

function deltaOf(a: string, b: string): string {
  return String(Math.round(deltaE76(toRgb(a), toRgb(b))));
}

export const PALETTE_MODE: SimulationMode = 'deuteranopia';

export function countSimilarPairs(colors: readonly string[], mode: SimulationMode = PALETTE_MODE): number {
  const originals = colors.map(toRgb);
  const simulated = colors.map((c) => toRgb(simulateHex(c, mode, defaultStrength(mode))));
  return findSimilarPairs(originals, simulated).length;
}

function buildPalettes(rng: () => number): QuestRound[] {
  return shuffled(PALETTE_BANK, rng)
    .slice(0, ROUNDS_PER_QUEST)
    .map((entry, index) => {
      const order = shuffled([{ colors: entry.safe, safe: true }, { colors: entry.unsafe, safe: false }], rng);
      const options: RoundOption[] = order.map(({ colors, safe }, i) => {
        const count = countSimilarPairs(colors);
        return {
          id: `palette-${i}`,
          label: `Palette ${LETTERS[i]}`,
          colors: [...colors],
          simulated: colors.map((c) => simulateHex(c, PALETTE_MODE)),
          note: count === 0 ? 'No pair of colors is flagged as hard to tell apart.' : `${count} pair${count === 1 ? '' : 's'} of colors flagged as hard to tell apart.`,
          correct: safe,
        };
      });
      const correct = options.find((o) => o.correct) as RoundOption;
      return {
        index,
        prompt: 'Which palette keeps every color distinguishable under deuteranopia?',
        mode: PALETTE_MODE,
        options,
        correctId: correct.id,
        explanation: `${correct.label} keeps all of its colors apart after simulation. The other palette has colors that land close together. A palette check is a heuristic: it does not replace testing with real users.`,
      };
    });
}

export function contrastOf(fg: string, bg: string): number {
  return contrastRatio(toRgb(fg), toRgb(bg));
}

function buildContrast(rng: () => number): QuestRound[] {
  return shuffled(CONTRAST_BANK, rng)
    .slice(0, ROUNDS_PER_QUEST)
    .map((entry, index) => {
      const ratio = contrastOf(entry.fg, entry.bg);
      const passes = ratio >= AA_NORMAL;
      const options: RoundOption[] = [
        { id: 'pass', label: 'Passes AA (4.5:1 or more)', correct: passes },
        { id: 'fail', label: 'Fails AA (below 4.5:1)', correct: !passes },
      ];
      return {
        index,
        prompt: 'Does this normal-size text meet WCAG AA contrast against its background?',
        sample: { fg: entry.fg, bg: entry.bg },
        options,
        correctId: passes ? 'pass' : 'fail',
        explanation: `Measured contrast ratio is ${ratio.toFixed(2)}:1 (${entry.fg} on ${entry.bg}). Normal-size text needs at least 4.5:1 for AA, so this pair ${passes ? 'passes' : 'fails'}.`,
      };
    });
}

function buildKnowledge(rng: () => number): QuestRound[] {
  return shuffled(KNOWLEDGE_BANK, rng)
    .slice(0, ROUNDS_PER_QUEST)
    .map((entry, index) => {
      // Answer options that are an ordered scale (numbers) keep their order; others are shuffled.
      const numeric = entry.options.every((o) => /^[\d.:]+$/.test(o.label));
      const order = numeric ? entry.options.slice() : shuffled(entry.options, rng);
      const options: RoundOption[] = order.map((o) => ({ id: o.id, label: o.label, correct: o.id === entry.correct }));
      return { index, prompt: entry.prompt, options, correctId: entry.correct, explanation: entry.explanation };
    });
}

/** Builds the rounds of a quest. The same id and seed always give the same rounds. */
export function buildRounds(id: QuestId, seed: number): QuestRound[] {
  const rng = makeRng(seed);
  switch (id) {
    case 'which-pair-disappears':
      return buildDisappear(rng);
    case 'safer-palette':
      return buildPalettes(rng);
    case 'contrast-check':
      return buildContrast(rng);
    case 'science-quiz':
      return buildKnowledge(rng);
  }
}

export function isCorrect(round: QuestRound, optionId: string | null): boolean {
  return optionId !== null && optionId === round.correctId;
}

export function scoreRounds(rounds: readonly QuestRound[], answers: ReadonlyArray<string | null>): { score: number; total: number } {
  let score = 0;
  rounds.forEach((round, i) => {
    if (isCorrect(round, answers[i] ?? null)) score += 1;
  });
  return { score, total: rounds.length };
}

/** A new result replaces the saved one only when it is strictly better, so the Passport keeps the best run. */
export function isNewBest(previous: QuestResult | undefined, score: number, total: number): boolean {
  if (!previous || previous.total <= 0) return true;
  return score / total > previous.score / previous.total;
}

export function resultMessage(score: number, total: number): string {
  const ratio = total > 0 ? score / total : 0;
  if (ratio === 1) return 'Every round correct.';
  if (ratio >= 0.6) return 'A solid result. Read the explanations for the rounds you missed, then try again.';
  return 'The explanations show how each answer was decided. Retry with a fresh set of rounds.';
}
