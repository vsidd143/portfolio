'use client';

import { useEffect, useRef, useState } from 'react';
import { ensureGsapRegistered, gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { AnimatedText } from '@/components/ui/AnimatedText';
import { aboutPageData } from '@/data/aboutPage';
import styles from './AboutProcessSection.module.scss';

export function AboutProcessSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const [activeStage, setActiveStage] = useState<number>(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion) return;

    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      if (progressRef.current && trackRef.current) {
        gsap.fromTo(
          progressRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: trackRef.current,
              start: 'top 72%',
              end: 'bottom 78%',
              scrub: 0.5,
            },
          }
        );
      }

      const stageCards = section.querySelectorAll<HTMLElement>('[data-process-stage]');
      stageCards.forEach((card) => {
        gsap.fromTo(
          card,
          { y: 30, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 86%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section ref={sectionRef} className={styles.section}>
      <div className={styles.inner}>
        <div className={styles.headerRow}>
          <div>
            <AnimatedText
              text={aboutPageData.process.heading}
              as="h2"
              className={styles.heading}
              duration={0.9}
              stagger={0.05}
              ease="power4.out"
              triggerStart="top 85%"
              reversible
            />
          </div>
          <p className={styles.lead}>{aboutPageData.process.lead}</p>
        </div>

        <div ref={trackRef} className={styles.timeline}>
          <div className={styles.railTrack} aria-hidden="true">
            <div ref={progressRef} className={styles.railFill} />
          </div>

          {aboutPageData.process.stages.map((stage, idx) => {
            const isRight = idx % 2 === 1;
            const isActive = idx === activeStage;
            return (
              <div
                key={stage.number}
                data-process-stage
                className={`${styles.stageRow} ${isRight ? styles.stageRowRight : styles.stageRowLeft}`}
              >
                <button
                  type="button"
                  className={`${styles.stageCard} ${isActive ? styles.stageCardActive : ''}`}
                  onMouseEnter={() => setActiveStage(idx)}
                  onFocus={() => setActiveStage(idx)}
                  onClick={() => setActiveStage(idx)}
                >
                  <div className={styles.cardHeader}>
                    <span className={styles.stageNum}>{stage.number}</span>
                    <span className={styles.stageTag}>Stage {stage.number}</span>
                  </div>
                  <h3 className={styles.stageTitle}>{stage.title}</h3>
                  <p className={styles.stageSummary}>{stage.summary}</p>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
