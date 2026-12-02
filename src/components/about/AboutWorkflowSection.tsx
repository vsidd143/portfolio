'use client';

import { useEffect, useRef, useState } from 'react';
import { ensureGsapRegistered, gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { AnimatedText } from '@/components/ui/AnimatedText';
import { aboutPageData } from '@/data/aboutPage';
import styles from './AboutWorkflowSection.module.scss';

export function AboutWorkflowSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [hoveredStep, setHoveredStep] = useState<number | null>(null);
  const [selectedStep, setSelectedStep] = useState<number>(0);
  const reducedMotion = useReducedMotion();

  const steps = aboutPageData.workflow.steps;
  const activeIdx = hoveredStep ?? selectedStep;
  const current = steps[activeIdx] ?? steps[0];
  const isDimmed = hoveredStep !== null;

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion) return;

    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      const items = section.querySelectorAll<HTMLElement>('[data-workflow-item]');
      if (items.length > 0) {
        gsap.fromTo(
          items,
          { y: 18, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            stagger: 0.035,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: section,
              start: 'top 78%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  if (!current) return null;

  return (
    <section ref={sectionRef} className={styles.section}>
      <div className={styles.inner}>
        <div className={styles.layout}>
          {/* Left Column: Sticky Dark Studio Card with 3D Workflow Cube */}
          <div className={styles.leftCol}>
            <div className={styles.cubeCard} aria-hidden="true">
              <div className={styles.cubeScene}>
                <div
                  className={styles.cube}
                  style={{
                    transform: `rotateX(${-18 + (activeIdx % 4) * 4}deg) rotateY(${32 + activeIdx * 18}deg)`,
                  }}
                >
                  <div className={`${styles.face} ${styles.front}`}>Workflow</div>
                  <div className={`${styles.face} ${styles.back}`}>Workflow</div>
                  <div className={`${styles.face} ${styles.right}`}>Workflow</div>
                  <div className={`${styles.face} ${styles.left}`}>Workflow</div>
                  <div className={`${styles.face} ${styles.top}`} />
                  <div className={`${styles.face} ${styles.bottom}`} />
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Heading, Description, 14-Step List & Bottom-Right Detail */}
          <div className={styles.rightCol}>
            <div className={`${styles.headerBlock} ${isDimmed ? styles.dimmed : ''}`}>
              <AnimatedText
                text={aboutPageData.workflow.heading}
                as="h2"
                className={styles.heading}
                duration={0.85}
                stagger={0.05}
                ease="power4.out"
                triggerStart="top 85%"
                reversible
              />
              <p className={styles.description}>{aboutPageData.workflow.description}</p>
            </div>

            <div className={styles.listAndDetail}>
              <ol
                className={styles.stepList}
                onMouseLeave={() => setHoveredStep(null)}
              >
                {steps.map((step, idx) => {
                  const isFocused = hoveredStep === idx;
                  const isOtherDimmed = isDimmed && !isFocused;
                  return (
                    <li key={step.number} data-workflow-item className={styles.stepRow}>
                      <button
                        type="button"
                        className={`${styles.stepBtn} ${isFocused ? styles.stepBtnFocused : ''} ${
                          isOtherDimmed ? styles.dimmed : ''
                        }`}
                        onMouseEnter={() => {
                          setHoveredStep(idx);
                          setSelectedStep(idx);
                        }}
                        onFocus={() => {
                          setHoveredStep(idx);
                          setSelectedStep(idx);
                        }}
                        onBlur={() => setHoveredStep(null)}
                        onClick={() => setSelectedStep(idx)}
                      >
                        <span className={styles.arrow} aria-hidden="true">
                          →
                        </span>
                        <span className={styles.stepTitleWrap}>
                          <span className={styles.stepTitle}>{step.title}</span>
                          <span className={styles.hoverLine} aria-hidden="true" />
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>

              <aside
                className={`${styles.detailBox} ${isDimmed ? styles.detailBoxVisible : ''}`}
                aria-live="polite"
              >
                <strong className={styles.detailTitle}>{current.title}</strong>
                <span className={styles.detailLine} aria-hidden="true" />
                <p className={styles.detailText}>{current.detail}</p>
              </aside>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
