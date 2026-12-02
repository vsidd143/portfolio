'use client';

import { useEffect, useRef } from 'react';
import { ensureGsapRegistered, gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import styles from './WindowEffect.module.scss';

interface WindowEffectProps {
  label: string;
  className?: string;
}

/**
 * Cutout "Window" container that remains transparent so the fixed 3D Background
 * (Layer 1) bleeds cleanly through the opaque Content Phase (Layer 2).
 */
export function WindowEffect({ label, className }: WindowEffectProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const el = containerRef.current;
    if (!el || reducedMotion) return;

    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { clipPath: 'inset(10% 6% 10% 6%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            end: 'center center',
            scrub: 0.6,
          },
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <div ref={containerRef} className={`${styles.window} ${className ?? ''}`}>
      <span className={styles.caption}>{label}</span>
    </div>
  );
}
