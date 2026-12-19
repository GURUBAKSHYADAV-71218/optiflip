import { describe, expect, it } from 'vitest';
import { ANIMALS } from './animals';
import { resolveAnimalView, channelMatrix } from './animalViews';

describe('animal views', () => {
  it('resolves a view for every animal', () => {
    for (const a of ANIMALS) expect(resolveAnimalView(a).headline.length).toBeGreaterThan(0);
  });
  it('labels every stand-in and names its basis species', () => {
    for (const a of ANIMALS) {
      const v = resolveAnimalView(a);
      if (v.kind === 'stand-in') {
        expect(v.basisId).not.toBe(a.id);
        expect(v.note.toLowerCase()).toContain('stand-in');
        expect(v.headline).toContain(v.basisName);
      }
    }
  });
  it('uses only sourced peaks: model and channel views come from the animal own entry', () => {
    for (const a of ANIMALS) {
      const v = resolveAnimalView(a);
      if (v.kind === 'model') expect(a.preview).not.toBeNull();
      if (v.kind === 'channels') expect(v.channels.length).toBeGreaterThan(0);
    }
  });
  it('never draws a view for an animal with no usable data', () => {
    const none = ANIMALS.filter((a) => resolveAnimalView(a).kind === 'none').map((a) => a.id).sort();
    expect(none).toEqual(['butterfly', 'dragonfly', 'jumping-spider', 'shark-octopus']);
  });
  it('channel matrices keep white at white', () => {
    const m = channelMatrix(530);
    for (let r = 0; r < 3; r++) expect(m[r * 3] + m[r * 3 + 1] + m[r * 3 + 2]).toBeCloseTo(1, 6);
  });
});
