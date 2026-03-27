import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SURFACE_OPACITY,
  clampSurfaceOpacity,
  getSurfaceBackgroundStyle,
  parseStoredSurfaceOpacity,
  shouldUseSurfaceOpacity,
  toSurfaceOpacityCssValue,
} from '@/lib/surface-opacity';

describe('surface opacity helpers', () => {
  it('clamps values into the supported range', () => {
    expect(clampSurfaceOpacity(10)).toBe(35);
    expect(clampSurfaceOpacity(65)).toBe(65);
    expect(clampSurfaceOpacity(100)).toBe(90);
  });

  it('falls back to the default for invalid values', () => {
    expect(clampSurfaceOpacity(Number.NaN)).toBe(DEFAULT_SURFACE_OPACITY);
  });

  it('normalizes persisted storage values', () => {
    expect(parseStoredSurfaceOpacity('80')).toBe(80);
    expect(parseStoredSurfaceOpacity('bad')).toBe(DEFAULT_SURFACE_OPACITY);
  });

  it('only enables custom surface opacity when a background image exists', () => {
    expect(shouldUseSurfaceOpacity('data:image/png;base64,abc')).toBe(true);
    expect(shouldUseSurfaceOpacity(null)).toBe(false);
  });

  it('converts the stored opacity percent into a css decimal value', () => {
    expect(toSurfaceOpacityCssValue(80)).toBe('0.8');
    expect(toSurfaceOpacityCssValue(65)).toBe('0.65');
  });

  it('builds a surface background style only when custom backgrounds are enabled', () => {
    expect(getSurfaceBackgroundStyle('background', false)).toBeUndefined();
    expect(getSurfaceBackgroundStyle('card', true)).toEqual({
      backgroundColor: 'color-mix(in oklab, var(--card) calc(var(--surface-opacity) * 100%), transparent)',
    });
  });
});
