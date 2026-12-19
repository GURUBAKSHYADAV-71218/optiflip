import { describe, it, expect } from 'vitest';
import { analyzePair, isConfusable } from './accessibility';
import { contrastRatio, deltaE76, hexToRgb, normalizeHex } from './colorMath';
import { buildRounds, contrastOf, countSimilarPairs, isCorrect, isNewBest, isQuestId, makeRng, QUEST_IDS, resultMessage, ROUNDS_PER_QUEST, scoreRounds, shuffled } from './quest';
import { CONTRAST_BANK, DISAPPEAR_BANK, KNOWLEDGE_BANK, PALETTE_BANK } from './questBank';
import { QUESTS } from '../data/quests';

const SEEDS = Array.from({ length: 40 }, (_, i) => i * 7919 + 3);

function rgb(hex: string) {
  const v = hexToRgb(hex);
  if (!v) throw new Error(`bad hex ${hex}`);
  return v;
}

describe('quest metadata', () => {
  it('matches the contract and the generator ids', () => {
    expect(QUESTS.length).toBeGreaterThanOrEqual(4);
    for (const q of QUESTS) {
      expect(q.id).toMatch(/^[a-z0-9-]{1,40}$/);
      expect(q.title.length).toBeGreaterThan(0);
      expect(q.blurb.length).toBeGreaterThan(0);
      expect(q.keywords.length).toBeGreaterThan(0);
      expect(isQuestId(q.id)).toBe(true);
    }
    expect(QUESTS.map((q) => q.id)).toEqual([...QUEST_IDS]);
  });
});

describe('which pair disappears', () => {
  it('every curated entry has exactly one confusable pair, verified with the engine', () => {
    for (const entry of DISAPPEAR_BANK) {
      const hidden = analyzePair(entry.hidden[0], entry.hidden[1], [entry.mode])[0];
      const original = deltaE76(rgb(entry.hidden[0]), rgb(entry.hidden[1]));
      expect(hidden.newlyConfusable).toBe(true);
      expect(original).toBeGreaterThanOrEqual(40);
      expect(hidden.deltaE).toBeLessThanOrEqual(20);
      for (const pair of entry.clear) {
        const r = analyzePair(pair[0], pair[1], [entry.mode])[0];
        const o = deltaE76(rgb(pair[0]), rgb(pair[1]));
        expect(isConfusable(o, r.deltaE)).toBe(false);
        expect(r.deltaE).toBeGreaterThanOrEqual(40);
      }
    }
  });

  it('every generated round has exactly one confusable option and it is the marked answer', () => {
    for (const seed of SEEDS) {
      const rounds = buildRounds('which-pair-disappears', seed);
      expect(rounds).toHaveLength(ROUNDS_PER_QUEST);
      for (const round of rounds) {
        expect(round.options).toHaveLength(3);
        const mode = round.mode;
        expect(mode).toBeDefined();
        if (!mode) continue;
        const confusable = round.options.filter((o) => {
          const c = o.colors ?? [];
          const r = analyzePair(c[0], c[1], [mode])[0];
          return isConfusable(deltaE76(rgb(c[0]), rgb(c[1])), r.deltaE);
        });
        expect(confusable).toHaveLength(1);
        expect(confusable[0].id).toBe(round.correctId);
        expect(round.options.filter((o) => o.correct)).toHaveLength(1);
      }
    }
  });
});

describe('safer palette', () => {
  it('safe palettes have no similar pair and unsafe ones have at least one (deuteranopia)', () => {
    for (const entry of PALETTE_BANK) {
      expect(countSimilarPairs(entry.safe)).toBe(0);
      expect(countSimilarPairs(entry.unsafe)).toBeGreaterThanOrEqual(1);
    }
  });

  it('every generated round marks the palette with zero similar pairs as correct', () => {
    for (const seed of SEEDS) {
      for (const round of buildRounds('safer-palette', seed)) {
        expect(round.options).toHaveLength(2);
        const counts = round.options.map((o) => countSimilarPairs(o.colors ?? []));
        const correct = round.options.findIndex((o) => o.id === round.correctId);
        expect(counts[correct]).toBe(0);
        expect(counts[1 - correct]).toBeGreaterThanOrEqual(1);
      }
    }
  });
});

describe('contrast check', () => {
  it('keeps every curated pair at least 0.3 away from the 4.5 threshold, with both outcomes present', () => {
    let passes = 0;
    let fails = 0;
    for (const entry of CONTRAST_BANK) {
      const ratio = contrastRatio(rgb(entry.fg), rgb(entry.bg));
      expect(Math.abs(ratio - 4.5)).toBeGreaterThanOrEqual(0.3);
      if (ratio >= 4.5) passes += 1;
      else fails += 1;
    }
    expect(passes).toBeGreaterThanOrEqual(3);
    expect(fails).toBeGreaterThanOrEqual(3);
  });

  it('marks the answer from the measured ratio', () => {
    for (const seed of SEEDS) {
      for (const round of buildRounds('contrast-check', seed)) {
        const sample = round.sample;
        expect(sample).toBeDefined();
        if (!sample) continue;
        const ratio = contrastOf(sample.fg, sample.bg);
        expect(round.correctId).toBe(ratio >= 4.5 ? 'pass' : 'fail');
        expect(round.explanation).toContain(ratio.toFixed(2));
      }
    }
  });
});

describe('science quiz', () => {
  it('every answer is verified against the app data', () => {
    expect(KNOWLEDGE_BANK.length).toBeGreaterThanOrEqual(ROUNDS_PER_QUEST);
    const ids = new Set<string>();
    for (const q of KNOWLEDGE_BANK) {
      expect(q.check()).toBe(true);
      expect(ids.has(q.id)).toBe(false);
      ids.add(q.id);
      expect(q.options.some((o) => o.id === q.correct)).toBe(true);
      expect(new Set(q.options.map((o) => o.id)).size).toBe(q.options.length);
      expect(new Set(q.options.map((o) => o.label)).size).toBe(q.options.length);
    }
  });

  it('builds five distinct questions with one correct option each', () => {
    for (const seed of SEEDS) {
      const rounds = buildRounds('science-quiz', seed);
      expect(rounds).toHaveLength(ROUNDS_PER_QUEST);
      expect(new Set(rounds.map((r) => r.prompt)).size).toBe(ROUNDS_PER_QUEST);
      for (const round of rounds) expect(round.options.filter((o) => o.correct)).toHaveLength(1);
    }
  });
});

describe('generation, scoring and saving', () => {
  it('is deterministic for a seed and varies between seeds', () => {
    const a = JSON.stringify(buildRounds('science-quiz', 5));
    expect(JSON.stringify(buildRounds('science-quiz', 5))).toBe(a);
    const variants = new Set(SEEDS.map((s) => JSON.stringify(buildRounds('science-quiz', s))));
    expect(variants.size).toBeGreaterThan(5);
  });

  it('uses valid hex colors only', () => {
    for (const id of QUEST_IDS) {
      for (const round of buildRounds(id, 11)) {
        for (const o of round.options) for (const c of o.colors ?? []) expect(normalizeHex(c)).not.toBeNull();
        if (round.sample) {
          expect(normalizeHex(round.sample.fg)).not.toBeNull();
          expect(normalizeHex(round.sample.bg)).not.toBeNull();
        }
      }
    }
  });

  it('scores answers, treating unanswered as wrong', () => {
    const rounds = buildRounds('contrast-check', 9);
    const perfect = rounds.map((r) => r.correctId);
    expect(scoreRounds(rounds, perfect)).toEqual({ score: 5, total: 5 });
    expect(scoreRounds(rounds, [perfect[0], null, 'nope', perfect[3]])).toEqual({ score: 2, total: 5 });
    expect(isCorrect(rounds[0], null)).toBe(false);
    expect(isCorrect(rounds[0], rounds[0].correctId)).toBe(true);
  });

  it('only replaces a saved result when the new one is strictly better', () => {
    const prev = { score: 3, total: 5, completedAt: '2026-01-01T00:00:00.000Z' };
    expect(isNewBest(undefined, 0, 5)).toBe(true);
    expect(isNewBest(prev, 4, 5)).toBe(true);
    expect(isNewBest(prev, 3, 5)).toBe(false);
    expect(isNewBest(prev, 2, 5)).toBe(false);
  });

  it('shuffle keeps all items and rng is in [0,1)', () => {
    const rng = makeRng(1);
    const out = shuffled([1, 2, 3, 4, 5, 6], rng);
    expect([...out].sort()).toEqual([1, 2, 3, 4, 5, 6]);
    for (let i = 0; i < 100; i++) {
      const v = rng();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
    expect(resultMessage(5, 5)).toMatch(/correct/);
  });
});
