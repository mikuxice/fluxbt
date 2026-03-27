# UI Surface Opacity Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add a single persisted surface-opacity control that adjusts translucent UI layers globally when a custom background image is enabled.

**Architecture:** Extend the existing background customization context with a new `surfaceOpacity` preference and expose it through the settings menu. Use a shared CSS variable and consistent surface classes so topbar, sidebar, dropdowns, and content panels all respond to the same value without duplicating hard-coded opacity classes.

**Tech Stack:** Next.js App Router, React 19, TypeScript, Tailwind CSS 4, Vitest, ESLint

---

### Task 1: Extract Surface Opacity Defaults and Bounds

**Files:**
- Create: `C:\Users\MIKUxICE\Desktop\Projects\playgrounds\codex-playground\fluxbt\src\lib\surface-opacity.ts`
- Test: `C:\Users\MIKUxICE\Desktop\Projects\playgrounds\codex-playground\fluxbt\tests\unit\surface-opacity.test.ts`

**Step 1: Write the failing test**

```ts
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
```

**Step 2: Run test to verify it fails**

Run: `npm run test -- --run tests/unit/surface-opacity.test.ts`

Expected: FAIL because `@/lib/surface-opacity` does not exist yet.

**Step 3: Write minimal implementation**

```ts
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
```

**Step 4: Run test to verify it passes**

Run: `npm run test -- --run tests/unit/surface-opacity.test.ts`

Expected: PASS

**Step 5: Commit**

```bash
git add tests/unit/surface-opacity.test.ts src/lib/surface-opacity.ts
git commit -m "test: add surface opacity helper coverage"
```

### Task 2: Extend Background Context and Persistence

**Files:**
- Modify: `C:\Users\MIKUxICE\Desktop\Projects\playgrounds\codex-playground\fluxbt\src\contexts\background-context.tsx`
- Modify: `C:\Users\MIKUxICE\Desktop\Projects\playgrounds\codex-playground\fluxbt\src\app\globals.css`
- Modify: `C:\Users\MIKUxICE\Desktop\Projects\playgrounds\codex-playground\fluxbt\src\lib\surface-opacity.ts`

**Step 1: Write the failing test**

Add one assertion to `tests/unit/surface-opacity.test.ts` that expects persisted values to be normalized before use:

```ts
it('normalizes parsed storage values', () => {
  expect(clampSurfaceOpacity(Number.parseInt('80', 10))).toBe(80);
  expect(clampSurfaceOpacity(Number.parseInt('bad', 10))).toBe(DEFAULT_SURFACE_OPACITY);
});
```

**Step 2: Run test to verify it fails or proves the missing edge case**

Run: `npm run test -- --run tests/unit/surface-opacity.test.ts`

Expected: FAIL if normalization is missing, or PASS after adding the new branch to the helper.

**Step 3: Write minimal implementation**

Update the background context to:

- add `surfaceOpacity` and `setSurfaceOpacity` to the context value
- load the persisted value from a new key such as `fluxbt-surface-opacity`
- clamp the loaded value with `clampSurfaceOpacity`
- persist updates with `localStorage.setItem`
- expose the value to the DOM through a CSS variable or inline style on the provider wrapper

Add a CSS fallback in `globals.css`:

```css
:root {
  --surface-opacity: 0.65;
}
```

**Step 4: Run targeted verification**

Run: `npm run test -- --run tests/unit/surface-opacity.test.ts`

Expected: PASS

**Step 5: Commit**

```bash
git add src/contexts/background-context.tsx src/app/globals.css src/lib/surface-opacity.ts tests/unit/surface-opacity.test.ts
git commit -m "feat: persist global surface opacity preference"
```

### Task 3: Add the Settings Slider

**Files:**
- Modify: `C:\Users\MIKUxICE\Desktop\Projects\playgrounds\codex-playground\fluxbt\src\components\settings\settings-menu.tsx`
- Modify: `C:\Users\MIKUxICE\Desktop\Projects\playgrounds\codex-playground\fluxbt\src\messages\en.json`
- Modify: `C:\Users\MIKUxICE\Desktop\Projects\playgrounds\codex-playground\fluxbt\src\messages\zh.json`

**Step 1: Write the failing test**

If you keep this task UI-only, skip automated rendering tests and create a manual verification checklist in the task notes:

```md
- background present -> slider visible
- background absent -> slider hidden
- slider label and percentage render correctly
```

**Step 2: Run the smallest relevant check before implementation**

Run: `npx eslint src/components/settings/settings-menu.tsx`

Expected: PASS before changes, used as a clean baseline.

**Step 3: Write minimal implementation**

Update the settings menu to:

- read `surfaceOpacity` and `setSurfaceOpacity` from `useBackground()`
- show a new slider only when `backgroundImage` exists
- display a translated label such as `Surface Opacity`
- keep the slider range aligned with the helper constants

Add matching translation keys in `en.json` and `zh.json`.

**Step 4: Run targeted verification**

Run: `npx eslint src/components/settings/settings-menu.tsx src/messages/en.json src/messages/zh.json`

Expected: PASS

**Step 5: Commit**

```bash
git add src/components/settings/settings-menu.tsx src/messages/en.json src/messages/zh.json
git commit -m "feat: add surface opacity control to settings"
```

### Task 4: Apply Surface Opacity to Shared UI Layers

**Files:**
- Modify: `C:\Users\MIKUxICE\Desktop\Projects\playgrounds\codex-playground\fluxbt\src\components\layout\topbar.tsx`
- Modify: `C:\Users\MIKUxICE\Desktop\Projects\playgrounds\codex-playground\fluxbt\src\components\layout\sidebar.tsx`
- Modify: `C:\Users\MIKUxICE\Desktop\Projects\playgrounds\codex-playground\fluxbt\src\components\settings\settings-menu.tsx`
- Modify: `C:\Users\MIKUxICE\Desktop\Projects\playgrounds\codex-playground\fluxbt\src\components\app\home-shell.tsx`
- Modify: `C:\Users\MIKUxICE\Desktop\Projects\playgrounds\codex-playground\fluxbt\src\components\transfers\transfers-page.tsx`

**Step 1: Write the failing test**

Use manual verification for this task because the change is primarily visual:

```md
- topbar changes opacity with the slider
- sidebar changes opacity with the slider
- settings dropdown changes opacity with the slider
- dashboard/transfers surface containers change opacity with the slider
- removing the background image restores the old opaque styling
```

**Step 2: Run a focused lint baseline**

Run: `npx eslint src/components/layout/topbar.tsx src/components/layout/sidebar.tsx src/components/settings/settings-menu.tsx src/components/app/home-shell.tsx src/components/transfers/transfers-page.tsx`

Expected: PASS before modifications

**Step 3: Write minimal implementation**

Replace duplicated `bg-.../NN` background-image branches with shared classes driven by `surfaceOpacity`. Keep border, text, and accent tokens unchanged. When `backgroundImage` is absent, keep the current non-translucent classes.

If a helper keeps usage cleaner, add one small utility in `surface-opacity.ts`:

```ts
export function getSurfaceOpacityValue(opacity: number) {
  return String(clampSurfaceOpacity(opacity) / 100);
}
```

**Step 4: Run targeted verification**

Run:

```bash
npx eslint src/components/layout/topbar.tsx src/components/layout/sidebar.tsx src/components/settings/settings-menu.tsx src/components/app/home-shell.tsx src/components/transfers/transfers-page.tsx
npm run test -- --run
```

Expected: all lint checks PASS and all tests PASS

**Step 5: Commit**

```bash
git add src/components/layout/topbar.tsx src/components/layout/sidebar.tsx src/components/settings/settings-menu.tsx src/components/app/home-shell.tsx src/components/transfers/transfers-page.tsx src/lib/surface-opacity.ts
git commit -m "feat: apply global surface opacity to app chrome"
```

### Task 5: Final Verification

**Files:**
- Verify only

**Step 1: Run full test suite**

Run: `npm run test -- --run`

Expected: PASS

**Step 2: Run full lint**

Run: `npm run lint`

Expected: PASS

**Step 3: Manual UI verification**

Run: `npm run dev`

Expected:

- upload a background image and confirm the slider appears
- move the slider and confirm topbar, sidebar, settings dropdown, and main content surfaces change together
- clear the background and confirm the slider disappears and default opaque styling returns
- upload a background again and confirm the stored opacity value is restored

**Step 4: Commit final touch-ups if needed**

```bash
git add .
git commit -m "chore: finalize surface opacity customization"
```
