'use client';

import { useEffect, useRef, useState } from 'react';
import { ensureGsapRegistered, gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { AnimatedText } from '@/components/ui/AnimatedText';
import { aboutPageData } from '@/data/aboutPage';
import styles from './AboutServicesSection.module.scss';

export function AboutServicesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const reducedMotion = useReducedMotion();

  const categories = aboutPageData.services.categories;
  const activeCategory = categories[activeIndex] ?? categories[0];

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion) return;

    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      const rows = section.querySelectorAll<HTMLElement>('[data-service-row]');
      if (rows.length > 0) {
        gsap.fromTo(
          rows,
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            stagger: 0.1,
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

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || reducedMotion) return;

    const ctx = gsap.context(() => {
      const items = stage.querySelectorAll<HTMLElement>('[data-stage-item]');
      gsap.fromTo(
        items,
        { y: 14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.45,
          stagger: 0.03,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );
    }, stageRef);

    return () => ctx.revert();
  }, [activeIndex, reducedMotion]);

  if (!activeCategory) return null;

  return (
    <section ref={sectionRef} className={styles.section} aria-labelledby="about-services-heading">
      <div className={styles.inner}>
        <div className={styles.headerRow}>
          <AnimatedText
            text={aboutPageData.services.heading}
            as="h2"
            className={styles.heading}
            duration={0.9}
            stagger={0.05}
            ease="power4.out"
            triggerStart="top 85%"
            reversible
          />
        </div>

        <div className={styles.interactiveGrid}>
          {/* Interactive Category Selector */}
          <div className={styles.categoryList} role="tablist" aria-label="Service categories">
            {categories.map((cat, idx) => {
              const isActive = idx === activeIndex;
              if (!activeCategory) return null;

  return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`service-panel-${cat.id}`}
                  data-service-row
                  className={`${styles.categoryBtn} ${isActive ? styles.categoryBtnActive : ''}`}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onFocus={() => setActiveIndex(idx)}
                  onClick={() => setActiveIndex(idx)}
                >
                  <span className={styles.catNumber}>{cat.number}</span>
                  <span className={styles.catTitle}>{cat.title}</span>
                  <span className={styles.catArrow} aria-hidden="true">
                    →
                  </span>
                </button>
              );
            })}
          </div>

          {/* Reactive Visual Stage */}
          <div
            ref={stageRef}
            id={`service-panel-${activeCategory.id}`}
            role="tabpanel"
            className={styles.stage}
          >
            <div className={styles.stageTop} data-stage-item>
              <span className={styles.ghostNumber} aria-hidden="true">
                {activeCategory.number}
              </span>
            </div>

            <p className={styles.stageDescription} data-stage-item>
              {activeCategory.description}
            </p>

            <ul className={styles.itemGrid}>
              {activeCategory.items.map((item) => (
                <li key={item} className={styles.itemPill} data-stage-item>
                  <span className={styles.itemDot} aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
