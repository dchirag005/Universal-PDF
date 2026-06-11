import { describe, expect, it } from 'vitest';
import {
  calculateFitDimensions,
  detectImageFormat,
  getContentArea,
  interpolateTemplate,
  resolveMargins,
  resolvePageDimensions,
} from './index.js';

describe('resolvePageDimensions', () => {
  it('returns landscape dimensions when requested', () => {
    const dims = resolvePageDimensions('A4', 'landscape');
    expect(dims.width).toBeGreaterThan(dims.height);
  });
});

describe('resolveMargins', () => {
  it('merges partial margins with defaults', () => {
    const margins = resolveMargins({ top: 10 });
    expect(margins.top).toBe(10);
    expect(margins.left).toBeGreaterThan(0);
  });
});

describe('getContentArea', () => {
  it('subtracts margins from page size', () => {
    const page = resolvePageDimensions('A4');
    const margins = resolveMargins();
    const content = getContentArea(page, margins);
    expect(content.width).toBeLessThan(page.width);
  });
});

describe('detectImageFormat', () => {
  it('detects PNG signature', () => {
    const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    expect(detectImageFormat(png)).toBe('png');
  });
});

describe('calculateFitDimensions', () => {
  it('centers contained image', () => {
    const result = calculateFitDimensions(100, 200, 400, 400, 'contain');
    expect(result.width).toBeLessThanOrEqual(400);
    expect(result.x).toBeGreaterThanOrEqual(0);
  });
});

describe('interpolateTemplate', () => {
  it('replaces variables in template strings', () => {
    const result = interpolateTemplate('Hello {{name}}', { name: 'World' });
    expect(result).toBe('Hello World');
  });
});
