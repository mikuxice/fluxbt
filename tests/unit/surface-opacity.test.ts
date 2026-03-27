import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SURFACE_OPACITY,
  clampSurfaceOpacity,
  shouldUseSurfaceOpacity,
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

  it('only enables custom surface opacity when a background image exists', () => {
    expect(shouldUseSurfaceOpacity('data:image/png;base64,abc')).toBe(true);
    expect(shouldUseSurfaceOpacity(null)).toBe(false);
  });
});
