export const DEFAULT_SURFACE_OPACITY = 65;
export const MIN_SURFACE_OPACITY = 35;
export const MAX_SURFACE_OPACITY = 90;

export function clampSurfaceOpacity(value: number) {
  if (!Number.isFinite(value)) {
    return DEFAULT_SURFACE_OPACITY;
  }

  return Math.min(MAX_SURFACE_OPACITY, Math.max(MIN_SURFACE_OPACITY, Math.round(value)));
}

export function shouldUseSurfaceOpacity(backgroundImage: string | null) {
  return Boolean(backgroundImage);
}

export function parseStoredSurfaceOpacity(value: string | null) {
  if (!value) {
    return DEFAULT_SURFACE_OPACITY;
  }

  return clampSurfaceOpacity(Number.parseInt(value, 10));
}

export function toSurfaceOpacityCssValue(opacity: number) {
  return String(clampSurfaceOpacity(opacity) / 100);
}
