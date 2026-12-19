import { describe, it, expect } from 'vitest';
import { MAX_VIDEO_BYTES, formatDuration, pickMimeType, recordingFilename, validateVideoFile } from './videoExport';

describe('pickMimeType', () => {
  it('returns the first supported candidate', () => {
    expect(pickMimeType((t) => t === 'video/webm;codecs=vp8' || t === 'video/webm')).toBe('video/webm;codecs=vp8');
  });
  it('prefers vp9 when available', () => {
    expect(pickMimeType(() => true)).toBe('video/webm;codecs=vp9');
  });
  it('returns null when nothing is supported', () => {
    expect(pickMimeType(() => false)).toBeNull();
  });
  it('treats a throwing probe as unsupported', () => {
    expect(
      pickMimeType((t) => {
        if (t.includes('vp9')) throw new Error('boom');
        return t === 'video/webm';
      }),
    ).toBe('video/webm');
  });
});

describe('validateVideoFile', () => {
  it('accepts mp4, webm and quicktime', () => {
    expect(validateVideoFile({ type: 'video/mp4', size: 10, name: 'a.mp4' })).toBeNull();
    expect(validateVideoFile({ type: 'video/webm', size: 10, name: 'a.webm' })).toBeNull();
    expect(validateVideoFile({ type: 'video/quicktime', size: 10, name: 'a.mov' })).toBeNull();
  });
  it('accepts an empty type with a known extension', () => {
    expect(validateVideoFile({ type: '', size: 10, name: 'clip.MOV' })).toBeNull();
  });
  it('rejects other types, empty files and oversize files', () => {
    expect(validateVideoFile({ type: 'image/png', size: 10, name: 'a.png' })).toMatch(/Unsupported/);
    expect(validateVideoFile({ type: 'video/mp4', size: 0, name: 'a.mp4' })).toMatch(/empty/);
    expect(validateVideoFile({ type: 'video/mp4', size: MAX_VIDEO_BYTES + 1, name: 'a.mp4' })).toMatch(/limit/);
  });
  it('accepts a file exactly at the limit', () => {
    expect(validateVideoFile({ type: 'video/mp4', size: MAX_VIDEO_BYTES, name: 'a.mp4' })).toBeNull();
  });
});

describe('formatDuration and filename', () => {
  it('formats seconds', () => {
    expect(formatDuration(0)).toBe('0:00');
    expect(formatDuration(65.9)).toBe('1:05');
    expect(formatDuration(NaN)).toBe('0:00');
    expect(formatDuration(-3)).toBe('0:00');
  });
  it('builds a filename', () => {
    expect(recordingFilename('protanopia')).toBe('optiflip-protanopia-simulated.webm');
  });
});
