'use client';

import { useEffect, useRef, useState } from 'react';
import { ensureGsapRegistered, gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { profileData } from '@/data/profile';
import styles from './Preloader.module.scss';

export function Preloader() {
  const [done, setDone] = useState(false);
  const [progress, setProgress] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) {
      setDone(true);
      return;
    }

    ensureGsapRegistered();
    const root = rootRef.current;
    const bar = barRef.current;
    if (!root || !bar) return;

    const state = { value: 0 };
    const tl = gsap.timeline({
      onComplete: () => {
        setDone(true);
      },
    });

    tl.to(state, {
      value: 100,
      duration: 0.95,
      ease: 'power2.inOut',
      onUpdate: () => {
        const rounded = Math.round(state.value);
        setProgress(rounded);
        bar.style.transform = `scaleX(${state.value / 100})`;
      },
    }).to(root, {
      clipPath: 'inset(0% 0% 100% 0%)',
      duration: 0.65,
      ease: 'power4.inOut',
      delay: 0.1,
    });

    return () => {
      tl.kill();
    };
  }, [reducedMotion]);

  if (done) return null;

  return (
    <div ref={rootRef} className={styles.preloader} aria-hidden="true">
      <div className={styles.top}>
        <span>Portfolio</span>
        <span>3D · Web · Automation</span>
      </div>

      <div className={styles.center}>
        <span className={styles.name}>{profileData.name}</span>
        <span className={styles.role}>{profileData.tagline}</span>
      </div>

      <div className={styles.bottom}>
        <div className={styles.counterRow}>
          <span>Initializing Experience</span>
          <span className={styles.percent}>{String(progress).padStart(3, '0')}%</span>
        </div>
        <div className={styles.track}>
          <div ref={barRef} className={styles.bar} />
        </div>
      </div>
    </div>
  );
}
