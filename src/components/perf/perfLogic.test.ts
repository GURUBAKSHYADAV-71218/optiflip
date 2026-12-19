import { describe, it, expect } from 'vitest';
import { buildResultsJson, collectDeviceFacts, FRAME_SIZES, fpsFromMs, guidanceFor, makeResult } from './perfLogic';

describe('perfLogic', () => {
  it('derives fps from ms', () => {
    expect(fpsFromMs(10)).toBe(100);
    expect(fpsFromMs(0)).toBe(0);
    expect(fpsFromMs(Number.NaN)).toBe(0);
  });

  it('builds guidance from the measured values only', () => {
    const results = [makeResult(FRAME_SIZES[0], 8, 5), makeResult(FRAME_SIZES[1], 8, 20), makeResult(FRAME_SIZES[2], 8, 60)];
    const text = guidanceFor(results).join('\n');
    expect(text).toContain('720p (1280x720) processing took 20.0 ms per frame');
    expect(text).toContain('up to 720p');
    expect(text).toContain('16.7 ms) up to 480p');
    expect(guidanceFor([])).toEqual([]);
  });

  it('says so when nothing fits the 30 fps budget', () => {
    const text = guidanceFor([makeResult(FRAME_SIZES[0], 8, 50)]).join(' ');
    expect(text).toMatch(/did not fit/);
  });

  it('reports only what the environment provides', () => {
    const facts = collectDeviceFacts({ navigator: {}, screen: { width: 0, height: 0 }, has: (n) => n === 'MediaRecorder' });
    expect(facts.hardwareConcurrency).toBeNull();
    expect(facts.devicePixelRatio).toBeNull();
    expect(facts.screen).toBeNull();
    expect(facts.reducedMotion).toBeNull();
    expect(facts.features.find((f) => f.name === 'MediaRecorder')?.available).toBe(true);
    expect(facts.features.find((f) => f.name === 'OffscreenCanvas')?.available).toBe(false);
    const full = collectDeviceFacts({ navigator: { hardwareConcurrency: 8 }, devicePixelRatio: 2, screen: { width: 1440, height: 900 }, reducedMotion: false, has: () => true });
    expect(full.hardwareConcurrency).toBe(8);
    expect(full.screen).toBe('1440 x 900 CSS px');
    expect(full.reducedMotion).toBe(false);
  });

  it('exports JSON with the supplied date and user agent', () => {
    const facts = collectDeviceFacts({ has: () => false });
    const json = JSON.parse(buildResultsJson([makeResult(FRAME_SIZES[1], 8, 12.345)], facts, '2026-01-02T03:04:05.000Z', 'UA/1.0'));
    expect(json.measuredAt).toBe('2026-01-02T03:04:05.000Z');
    expect(json.userAgent).toBe('UA/1.0');
    expect(json.results[0].msPerFrame).toBe(12.35);
    expect(json.results[0].size).toBe('720p');
  });
});
