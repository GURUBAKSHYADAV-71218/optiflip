import { describe, expect, it } from 'vitest';
import { CURATED_PALETTES, isValidHex, paletteToCssVariables, paletteToJson } from './palettes';

describe('palettes', () => {
  it('every curated color is a valid hex', () => {
    for (const p of CURATED_PALETTES) for (const c of p.colors) expect(isValidHex(c.hex)).toBe(true);
  });
  it('exports parseable JSON with the simulation settings', () => {
    const json = paletteToJson('Test', 'Deuteranopia', 'Blend with original', 100, [{ original: '#FF0000', simulated: '#A89200' }]);
    const parsed = JSON.parse(json);
    expect(parsed.palette).toBe('Test');
    expect(parsed.colors[0].simulated).toBe('#A89200');
    expect(parsed.simulation.blend_with_original).toBe('100%');
  });
});


describe('paletteToCssVariables', () => {
  it('writes one numbered custom property per colour', () => {
    const css = paletteToCssVariables('Brand', [{ name: 'Dark red', hex: '#B3261E' }, { name: 'Dark red', hex: '#1E5BB3' }]);
    expect(css).toContain(':root {');
    expect(css).toContain('--palette-1-dark-red: #b3261e;');
    expect(css).toContain('--palette-2-dark-red: #1e5bb3;'.toLowerCase());
  });
  it('cannot be broken out of the comment by the palette name', () => {
    const css = paletteToCssVariables('x */ body{display:none} /*', [{ name: 'A', hex: '#000000' }]);
    expect(css.split('\n')[0].match(/\*\//g)?.length).toBe(1);
    expect(css).not.toContain('\nbody');
  });
  it('falls back for empty names', () => {
    expect(paletteToCssVariables('', [{ name: '!!!', hex: '#ffffff' }])).toContain('--palette-1-colour: #ffffff;');
  });
});
