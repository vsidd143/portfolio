'use client';

import { useEffect, useRef, useState } from 'react';
import { useDeviceCapabilities } from '@/hooks/useDeviceCapabilities';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import styles from './CustomCursor.module.scss';

type CursorMode = 'default' | 'hover' | 'view';

export function CustomCursor() {
  const caps = useDeviceCapabilities();
  const reducedMotion = useReducedMotion();
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<CursorMode>('default');

  useEffect(() => {
    if (!caps.ready || caps.isTouch || caps.isMobile || reducedMotion) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    let targetX = -100;
    let targetY = -100;
    let ringX = -100;
    let ringY = -100;
    let rafId = 0;

    const onPointerMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      dot.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%)`;

      const target = e.target as HTMLElement | null;
      if (!target) return;

      if (target.closest('[data-cursor="view"]')) {
        setMode('view');
      } else if (target.closest('a, button, [data-cursor="hover"], input, textarea')) {
        setMode('hover');
      } else {
        setMode('default');
      }
    };

    const tick = () => {
      ringX += (targetX - ringX) * 0.16;
      ringY += (targetY - ringY) * 0.16;
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [caps.ready, caps.isTouch, caps.isMobile, reducedMotion]);

  if (!caps.ready || caps.isTouch || caps.isMobile || reducedMotion) {
    return null;
  }

  return (
    <div className={styles.cursorLayer} aria-hidden="true">
      <div ref={dotRef} className={styles.dot} />
      <div
        ref={ringRef}
        className={`${styles.ring} ${mode === 'hover' ? styles.hover : ''} ${
          mode === 'view' ? styles.view : ''
        }`}
      >
        {mode === 'view' && <span className={styles.label}>View</span>}
      </div>
    </div>
  );
}
