import { describe, expect, it } from 'vitest';
import { MODEL_CHANGELOG, MODEL_VERSION } from './modelVersion';

describe('model version', () => {
  it('is a semantic version', () => {
    expect(MODEL_VERSION).toMatch(/^\d+\.\d+\.\d+$/);
  });
  it('matches the newest changelog entry', () => {
    expect(MODEL_CHANGELOG[0].version).toBe(MODEL_VERSION);
  });
  it('has unique versions, each with at least one change', () => {
    const versions = MODEL_CHANGELOG.map((c) => c.version);
    expect(new Set(versions).size).toBe(versions.length);
    for (const c of MODEL_CHANGELOG) expect(c.changes.length).toBeGreaterThan(0);
  });
});
