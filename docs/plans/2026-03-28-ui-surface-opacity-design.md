# UI Surface Opacity Design

**Date:** 2026-03-28

**Goal:** Add a single global surface-opacity control in settings so users can make translucent UI layers more or less transparent when a custom background image is enabled.

## Summary

The feature extends the existing background customization system instead of introducing a separate appearance settings store. A new persisted `surfaceOpacity` preference will live beside `backgroundBlur` and `backgroundOpacity` in the background settings context. The preference only affects UI surfaces when a background image is active.

## Why This Direction

- The project already has a background customization context in [src/contexts/background-context.tsx](/Users/MIKUxICE/Desktop/Projects/playgrounds/codex-playground/fluxbt/src/contexts/background-context.tsx).
- The settings menu in [src/components/settings/settings-menu.tsx](/Users/MIKUxICE/Desktop/Projects/playgrounds/codex-playground/fluxbt/src/components/settings/settings-menu.tsx) already exposes background blur and background opacity controls.
- Topbar, sidebar, dropdowns, and content surfaces already branch on `backgroundImage` and swap to translucent utility classes, so a shared variable is the cleanest way to unify them.

## Scope

The new control will affect:

- top navigation surfaces in [src/components/layout/topbar.tsx](/Users/MIKUxICE/Desktop/Projects/playgrounds/codex-playground/fluxbt/src/components/layout/topbar.tsx)
- sidebar surfaces in [src/components/layout/sidebar.tsx](/Users/MIKUxICE/Desktop/Projects/playgrounds/codex-playground/fluxbt/src/components/layout/sidebar.tsx)
- settings dropdown surfaces in [src/components/settings/settings-menu.tsx](/Users/MIKUxICE/Desktop/Projects/playgrounds/codex-playground/fluxbt/src/components/settings/settings-menu.tsx)
- main page shell surfaces in [src/components/app/home-shell.tsx](/Users/MIKUxICE/Desktop/Projects/playgrounds/codex-playground/fluxbt/src/components/app/home-shell.tsx)
- transfer content surfaces in [src/components/transfers/transfers-page.tsx](/Users/MIKUxICE/Desktop/Projects/playgrounds/codex-playground/fluxbt/src/components/transfers/transfers-page.tsx)

The new control will not affect:

- theme tokens such as `--card`, `--sidebar`, `--background`
- button, badge, chart, and status colors
- background image storage, upload, blur, or opacity behavior

## Architecture

### State and Persistence

Add a new `surfaceOpacity` value to the background context and persist it with a dedicated local-storage key. This keeps all background-related customization in one place and allows the preference to survive refreshes.

### CSS Strategy

Use a CSS custom property such as `--surface-opacity` to represent the current UI surface opacity. Components should consume shared utility classes or inline arbitrary values derived from this variable rather than hard-coding individual `bg-*/NN` classes everywhere.

### Activation Rule

The surface-opacity slider is only shown when `backgroundImage` exists. When no background image is active, the UI keeps its current opaque styling and ignores the stored surface-opacity value. The saved value remains persisted so it is restored if a background image is uploaded again later.

## Data Flow

1. User uploads or keeps a background image.
2. Settings menu exposes a global surface-opacity slider.
3. Slider updates `surfaceOpacity` in the background context.
4. Background provider persists the value to local storage.
5. Surface components read the same context-driven CSS variable and update in sync.

## Defaults and Bounds

- default value: close to the current translucent feel, around `65`
- allowed range: `35` to `90`
- step: `5`
- invalid persisted values should be clamped back into range before use

## Error Handling

- local-storage reads and writes should remain wrapped in `try/catch`, matching the current background preference behavior
- invalid stored values should fall back to the default value
- if the UI cannot read or persist the preference, the app should continue rendering with the default opacity

## Testing Strategy

### Automated

- add a unit test for surface-opacity defaults, clamping, and normalization
- add a small unit test for loading persisted values from storage helpers if pure logic is extracted

### Manual

- upload a background image and confirm the slider appears
- move the slider and verify topbar, sidebar, settings dropdown, and content surfaces all change together
- clear the background image and confirm the slider hides and the UI returns to the current non-background styling
- upload a background image again and confirm the previous slider value is restored

## Risks

- surface classes are currently duplicated across multiple components, so partial updates could create mismatched translucency
- very low opacity can hurt readability if applied too broadly
- dropdowns and overlays must remain readable over busy wallpapers

## Mitigations

- centralize the value in one provider
- reuse a shared CSS variable instead of per-component magic numbers
- keep the slider range conservative
- leave text, accent, and border tokens unchanged
