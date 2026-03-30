'use client';

import { useBackground } from '@/contexts/background-context';

function isVideo(dataUrl: string): boolean {
  return dataUrl.startsWith('data:video/');
}

export function BackgroundImage() {
  const { backgroundImage, backgroundBlur, backgroundOpacity } = useBackground();

  if (!backgroundImage) {
    return null;
  }

  const sharedClassName =
    'fixed inset-0 z-0 pointer-events-none h-full w-full object-cover object-center';
  const sharedStyle = {
    filter: `blur(${backgroundBlur}px)`,
    opacity: backgroundOpacity / 100,
    transform: backgroundBlur > 0 ? `scale(${1 + backgroundBlur / 100})` : 'none',
  };

  if (isVideo(backgroundImage)) {
    return (
      <video
        aria-hidden="true"
        src={backgroundImage}
        autoPlay
        loop
        muted
        playsInline
        className={sharedClassName}
        style={sharedStyle}
      />
    );
  }

  return (
    <img
      aria-hidden="true"
      draggable={false}
      alt=""
      src={backgroundImage}
      className={sharedClassName}
      style={sharedStyle}
    />
  );
}
