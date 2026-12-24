'use client';

import { useEffect } from 'react';

/**
 * Browsers step a focused number box when the page is scrolled over it. This scrolls the page instead,
 * so the value stays and the box stays selected until the visitor clicks elsewhere.
 */
export function NumberScrollGuard() {
  useEffect(() => {
    let box: HTMLInputElement | null = null;
    const scroll = (event: WheelEvent) => {
      if (event.ctrlKey) return; // pinch zoom
      event.preventDefault();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
      window.scrollBy({ left: event.deltaX * unit, top: event.deltaY * unit, behavior: 'instant' });
    };
    const release = () => { box?.removeEventListener('wheel', scroll); box = null; };
    const watch = () => {
      release();
      const active = document.activeElement;
      if (active instanceof HTMLInputElement && active.type === 'number') {
        box = active;
        box.addEventListener('wheel', scroll, { passive: false });
      }
    };
    watch(); // a box may already be selected when the page finishes loading
    document.addEventListener('focusin', watch);
    document.addEventListener('focusout', release);
    return () => {
      release();
      document.removeEventListener('focusin', watch);
      document.removeEventListener('focusout', release);
    };
  }, []);
  return null;
}
