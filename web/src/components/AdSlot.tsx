'use client';

import { useEffect, useRef } from 'react';
import { ADS } from '@/lib/ads';

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

/**
 * A clearly labelled, responsive ad unit. Space is reserved up front (min-height) so the page
 * does not jump when the ad loads. Renders nothing when advertising is off.
 * Place it BELOW the tool, never between controls and results.
 */
export function AdSlot() {
  const pushed = useRef(false);
  const on = ADS.enabled && ADS.client && ADS.slot;

  useEffect(() => {
    if (!on || pushed.current) return;
    pushed.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      /* ad blockers or load failures must never affect the tool */
    }
  }, [on]);

  if (!on) return null;
  return (
    <aside className="ad-slot" aria-label="Advertisement">
      <small className="ad-label">Advertisement</small>
      <ins
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client={ADS.client!}
        data-ad-slot={ADS.slot!}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
