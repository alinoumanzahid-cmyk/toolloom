'use client';

import { useEffect } from 'react';

/** Browsers step a focused number box when the page is scrolled over it. Leaving the box stops that and lets the page scroll. */
export function NumberScrollGuard() {
  useEffect(() => {
    const leave = (event: WheelEvent) => {
      const box = event.target;
      if (box instanceof HTMLInputElement && box.type === 'number' && box === document.activeElement) box.blur();
    };
    document.addEventListener('wheel', leave, { capture: true, passive: true });
    return () => document.removeEventListener('wheel', leave, { capture: true });
  }, []);
  return null;
}
