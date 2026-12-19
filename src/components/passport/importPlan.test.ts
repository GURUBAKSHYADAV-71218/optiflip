import { describe, it, expect } from 'vitest';
import { emptyPassport, type Passport } from '../../lib/passport';
import { planImport } from './importPlan';

function make(partial: Partial<Passport>): Passport {
  return { ...emptyPassport(new Date('2026-01-01T00:00:00Z')), ...partial };
}

const pal = (id: string, name: string, colors: string[]) => ({ id, name, colors, savedAt: '2026-01-01T00:00:00.000Z' });

describe('planImport merge', () => {
  it('adds new items, skips duplicates and keeps the better quest score', () => {
    const current = make({
      favouriteAnimals: ['dog'],
      savedPalettes: [pal('a', 'One', ['#112233'])],
      quest: { 'contrast-check': { score: 3, total: 5, completedAt: 'x' } },
    });
    const incoming = make({
      favouriteAnimals: ['dog', 'cat'],
      savedPalettes: [pal('a', 'One', ['#112233']), pal('b', 'Two', ['#445566']), pal('c', 'One', ['#112233'])],
      quest: { 'contrast-check': { score: 2, total: 5, completedAt: 'y' }, 'safer-palette': { score: 4, total: 5, completedAt: 'y' } },
      preferences: { ...emptyPassport().preferences, mode: 'tritanopia', severity: 10 },
    });
    const plan = planImport(current, incoming, 'merge');
    expect(plan.next.favouriteAnimals).toEqual(['dog', 'cat']);
    expect(plan.next.savedPalettes).toHaveLength(2);
    expect(plan.next.quest['contrast-check'].score).toBe(3);
    expect(plan.next.quest['safer-palette'].score).toBe(4);
    expect(plan.next.preferences.mode).toBe('deuteranopia');
    expect(plan.changes).toBe(true);
    expect(plan.lines.join(' ')).toMatch(/2 duplicates skipped/);
  });

  it('reports no changes when the file adds nothing', () => {
    const current = make({ favouriteAnimals: ['dog'] });
    const plan = planImport(current, make({ favouriteAnimals: ['dog'] }), 'merge');
    expect(plan.changes).toBe(false);
  });

  it('respects the palette limit', () => {
    const many = Array.from({ length: 30 }, (_, i) => pal(`p${i}`, `P${i}`, ['#000000']));
    const plan = planImport(make({ savedPalettes: many }), make({ savedPalettes: [pal('z', 'Z', ['#ffffff'])] }), 'merge');
    expect(plan.next.savedPalettes).toHaveLength(30);
    expect(plan.lines.join(' ')).toMatch(/limit is 30/);
  });
});

describe('planImport replace', () => {
  it('uses the incoming passport as is and describes the loss', () => {
    const current = make({ favouriteAnimals: ['dog', 'cat'] });
    const incoming = make({ favouriteAnimals: ['owl'], preferences: { ...emptyPassport().preferences, mode: 'protanopia', severity: 80 } });
    const plan = planImport(current, incoming, 'replace');
    expect(plan.next.favouriteAnimals).toEqual(['owl']);
    expect(plan.next.preferences.mode).toBe('protanopia');
    expect(plan.lines[0]).toMatch(/2 favourite animals/);
    expect(plan.changes).toBe(true);
  });
});
