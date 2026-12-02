'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { servicesPageData } from '@/data/servicesPage';
import { registerServicesGsap } from './ServicesTextEffects';
import styles from './ServicesMarquee.module.scss';

export function ServicesMarquee() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track || reducedMotion) return;

    registerServicesGsap();

    let direction = -1;
    let xPercent = 0;
    let velocityBoost = 0;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          const vel = self.getVelocity();
          if (Math.abs(vel) > 20) {
            direction = vel > 0 ? -1 : 1;
            velocityBoost = Math.min(Math.abs(vel) / 280, 3.2);
          }
        },
      });

      const tick = () => {
        velocityBoost *= 0.94;
        const speed = 0.045 + velocityBoost * 0.06;
        xPercent += direction * speed;

        if (xPercent <= -50) xPercent += 50;
        if (xPercent >= 0) xPercent -= 50;

        gsap.set(track, { xPercent });
      };

      gsap.ticker.add(tick);

      gsap.fromTo(
        track,
        { scale: 0.96, letterSpacing: '0.02em' },
        {
          scale: 1.02,
          letterSpacing: '-0.03em',
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.6,
          },
        }
      );

      return () => {
        gsap.ticker.remove(tick);
      };
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const items = servicesPageData.marquee.items;

  return (
    <section ref={sectionRef} className={styles.marqueeSection} aria-label="Expertise highlights">
      <div className={styles.viewport}>
        <div ref={trackRef} className={styles.track}>
          {[0, 1].map((dup) => (
            <div key={dup} className={styles.group} aria-hidden={dup === 1}>
              {items.map((word) => (
                <span key={`${dup}-${word}`} className={styles.wordItem}>
                  <span className={styles.word}>{word}</span>
                  <span className={styles.sep} aria-hidden="true">
                    /
                  </span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
