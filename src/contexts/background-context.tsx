'use client';

import * as React from 'react';
import {
  loadPersistedBackgroundImage,
  persistBackgroundImage,
} from '@/lib/background-storage';
import {
  DEFAULT_SURFACE_OPACITY,
  clampSurfaceOpacity,
  parseStoredSurfaceOpacity,
  toSurfaceOpacityCssValue,
} from '@/lib/surface-opacity';

interface BackgroundContextType {
  backgroundImage: string | null;
  backgroundBlur: number;
  backgroundOpacity: number;
  surfaceOpacity: number;
  setBackground: (image: string | null) => void;
  setBlur: (blur: number) => void;
  setOpacity: (opacity: number) => void;
  setSurfaceOpacity: (opacity: number) => void;
  clearBackground: () => void;
}

const BackgroundContext = React.createContext<BackgroundContextType | undefined>(undefined);

const BLUR_KEY = 'fluxbt-background-blur';
const OPACITY_KEY = 'fluxbt-background-opacity';
const SURFACE_OPACITY_KEY = 'fluxbt-surface-opacity';

export function BackgroundProvider({ children }: { children: React.ReactNode }) {
  const [backgroundImage, setBackgroundImage] = React.useState<string | null>(null);
  const [backgroundBlur, setBackgroundBlur] = React.useState(0);
  const [backgroundOpacity, setBackgroundOpacity] = React.useState(100);
  const [surfaceOpacity, setSurfaceOpacityState] = React.useState(DEFAULT_SURFACE_OPACITY);

  React.useEffect(() => {
    let cancelled = false;

    const loadBackground = async () => {
      try {
        const savedBackground = await loadPersistedBackgroundImage();

        if (!cancelled && savedBackground) {
          setBackgroundImage(savedBackground);
        }
      } catch (error) {
        console.error('Failed to load persisted background image.', error);
      }
    };

    let savedBlur: string | null = null;
    let savedOpacity: string | null = null;
    let savedSurfaceOpacity: string | null = null;

    try {
      savedBlur = localStorage.getItem(BLUR_KEY);
      savedOpacity = localStorage.getItem(OPACITY_KEY);
      savedSurfaceOpacity = localStorage.getItem(SURFACE_OPACITY_KEY);
    } catch (error) {
      console.error('Failed to read background display settings.', error);
    }

    if (savedBlur) {
      setBackgroundBlur(parseInt(savedBlur, 10));
    }
    if (savedOpacity) {
      setBackgroundOpacity(parseInt(savedOpacity, 10));
    }
    setSurfaceOpacityState(parseStoredSurfaceOpacity(savedSurfaceOpacity));

    void loadBackground();

    return () => {
      cancelled = true;
    };
  }, []);

  React.useEffect(() => {
    document.documentElement.style.setProperty(
      '--surface-opacity',
      toSurfaceOpacityCssValue(surfaceOpacity),
    );
  }, [surfaceOpacity]);

  const setBackground = (image: string | null) => {
    setBackgroundImage(image);

    void persistBackgroundImage(image).catch((error) => {
      console.error('Failed to persist background image.', error);
    });
  };

  const setBlur = (blur: number) => {
    setBackgroundBlur(blur);
    try {
      localStorage.setItem(BLUR_KEY, blur.toString());
    } catch (error) {
      console.error('Failed to persist background blur.', error);
    }
  };

  const setOpacity = (opacity: number) => {
    setBackgroundOpacity(opacity);
    try {
      localStorage.setItem(OPACITY_KEY, opacity.toString());
    } catch (error) {
      console.error('Failed to persist background opacity.', error);
    }
  };

  const setSurfaceOpacity = (opacity: number) => {
    const nextOpacity = clampSurfaceOpacity(opacity);

    setSurfaceOpacityState(nextOpacity);
    try {
      localStorage.setItem(SURFACE_OPACITY_KEY, String(nextOpacity));
    } catch (error) {
      console.error('Failed to persist surface opacity.', error);
    }
  };

  const clearBackground = () => {
    setBackgroundImage(null);
    void persistBackgroundImage(null).catch((error) => {
      console.error('Failed to clear persisted background image.', error);
    });
  };

  return (
    <BackgroundContext.Provider
      value={{
        backgroundImage,
        backgroundBlur,
        backgroundOpacity,
        surfaceOpacity,
        setBackground,
        setBlur,
        setOpacity,
        setSurfaceOpacity,
        clearBackground,
      }}
    >
      {children}
    </BackgroundContext.Provider>
  );
}

export function useBackground() {
  const context = React.useContext(BackgroundContext);
  if (context === undefined) {
    throw new Error('useBackground must be used within a BackgroundProvider');
  }
  return context;
}
