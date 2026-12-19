import { describe, expect, it } from 'vitest';
import { MAX_FILE_BYTES, fitWithin, validateImageFile } from './imageFile';

describe('validateImageFile', () => {
  it('accepts png and jpeg', () => {
    expect(validateImageFile({ type: 'image/png', size: 1000, name: 'a.png' })).toBeNull();
    expect(validateImageFile({ type: 'image/jpeg', size: 1000, name: 'a.jpg' })).toBeNull();
  });
  it('rejects other types, empty and oversized files', () => {
    expect(validateImageFile({ type: 'image/gif', size: 1000, name: 'a.gif' })).not.toBeNull();
    expect(validateImageFile({ type: 'application/pdf', size: 1000, name: 'a.pdf' })).not.toBeNull();
    expect(validateImageFile({ type: 'image/png', size: 0, name: 'a.png' })).not.toBeNull();
    expect(validateImageFile({ type: 'image/png', size: MAX_FILE_BYTES + 1, name: 'a.png' })).not.toBeNull();
  });
  it('falls back to the extension when the type is empty', () => {
    expect(validateImageFile({ type: '', size: 10, name: 'photo.JPEG' })).toBeNull();
    expect(validateImageFile({ type: '', size: 10, name: 'photo.bmp' })).not.toBeNull();
  });
});

describe('fitWithin', () => {
  it('never upscales', () => {
    expect(fitWithin(800, 600, 2048)).toEqual({ width: 800, height: 600 });
  });
  it('preserves aspect ratio when shrinking', () => {
    expect(fitWithin(4096, 2048, 2048)).toEqual({ width: 2048, height: 1024 });
    expect(fitWithin(1000, 4000, 2000)).toEqual({ width: 500, height: 2000 });
  });
});
