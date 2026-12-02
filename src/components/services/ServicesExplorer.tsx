'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { servicesPageData } from '@/data/servicesPage';
import { BlurFocusWords, SplitChars, registerServicesGsap } from './ServicesTextEffects';
import styles from './ServicesExplorer.module.scss';

const ServicesShowcase3D = dynamic(
  () => import('./ServicesShowcase3D').then((m) => m.ServicesShowcase3D),
  { ssr: false }
);

export function ServicesExplorer() {
  const sectionRef = useRef<HTMLElement>(null);
  const listContainerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const reducedMotion = useReducedMotion();

  const categories = servicesPageData.explorer.categories;
  const displayIndex = hoveredIndex ?? activeIndex;
  const activeCategory = categories[displayIndex] ?? categories[0];

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion) return;
    registerServicesGsap();

    const ctx = gsap.context(() => {
      const items = section.querySelectorAll<HTMLElement>('[data-explorer-cat]');
      if (items.length > 0) {
        gsap.fromTo(
          items,
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            stagger: 0.08,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: section,
              start: 'top 76%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  // Animate newly expanded service list items
  useEffect(() => {
    if (reducedMotion) return;
    const panel = document.getElementById(`services-accordion-panel-${activeIndex}`);
    if (!panel) return;

    const ctx = gsap.context(() => {
      const serviceItems = panel.querySelectorAll<HTMLElement>('[data-service-item]');
      if (!serviceItems.length) return;

      const isWide = window.matchMedia('(min-width: 768px)').matches;
      gsap.fromTo(
        serviceItems,
        {
          y: 16,
          opacity: 0,
          clipPath: 'inset(100% 0% 0% 0%)',
          filter: isWide ? 'blur(4px)' : 'blur(0px)',
        },
        {
          y: 0,
          opacity: 1,
          clipPath: 'inset(0% 0% 0% 0%)',
          filter: 'blur(0px)',
          duration: 0.5,
          stagger: 0.035,
          ease: 'power3.out',
          clearProps: 'transform,clipPath,filter',
        }
      );
    }, panel);

    return () => ctx.revert();
  }, [activeIndex, reducedMotion]);

  if (!activeCategory) return null;

  return (
    <section
      id="services-explorer"
      ref={sectionRef}
      className={styles.section}
      aria-labelledby="services-explorer-heading"
    >
      <div className={styles.inner}>
        <div className={styles.headerRow}>
          <SplitChars
            text={servicesPageData.explorer.heading}
            as="h2"
            className={styles.sectionHeading}
            reversible
          />
          <BlurFocusWords
            text={servicesPageData.explorer.subheading}
            className={styles.sectionSubheading}
            reversible
          />
        </div>

        <div className={styles.splitGrid}>
          {/* Left Sticky Interactive 3D Visual Showcase */}
          <div className={styles.leftPanel}>
            <div className={styles.showcaseCard}>
              <div className={styles.showcaseTop}>
                <span className={styles.showcaseNum}>{activeCategory.number}</span>
                <span className={styles.showcaseCount}>
                  {activeCategory.services.length} Services
                </span>
              </div>

              <div className={styles.canvasWrap}>
                <ServicesShowcase3D activeIndex={displayIndex} reducedMotion={reducedMotion} />
                {reducedMotion && (
                  <div className={styles.staticFallback} aria-hidden="true">
                    <span>{activeCategory.number}</span>
                  </div>
                )}
              </div>

              <div className={styles.showcaseMeta}>
                <span className={styles.showcaseShort}>{activeCategory.shortLabel}</span>
                <h3 className={styles.showcaseTitle}>{activeCategory.title}</h3>
                <p className={styles.showcaseDesc}>{activeCategory.subtitle}</p>
              </div>
            </div>
          </div>

          {/* Right Panel: 7 Expandable Categories (49 Exact Services) */}
          <div ref={listContainerRef} className={styles.rightPanel}>
            {categories.map((cat, idx) => {
              const isExpanded = activeIndex === idx;
              return (
                <div
                  key={cat.id}
                  data-explorer-cat
                  className={`${styles.categoryBlock} ${isExpanded ? styles.categoryBlockActive : ''}`}
                  onMouseEnter={() => setHoveredIndex(idx)}
                  onMouseLeave={() => setHoveredIndex(null)}
                >
                  <button
                    type="button"
                    id={`services-accordion-btn-${idx}`}
                    className={styles.categoryTrigger}
                    aria-expanded={isExpanded}
                    aria-controls={`services-accordion-panel-${idx}`}
                    onClick={() => setActiveIndex(idx)}
                  >
                    <span className={styles.catNum}>{cat.number}</span>
                    <span className={styles.catTitleWrap}>
                      <span className={styles.catTitle}>{cat.title}</span>
                      <span className={styles.catUnderline} aria-hidden="true" />
                    </span>
                    <span
                      className={`${styles.catArrow} ${isExpanded ? styles.catArrowOpen : ''}`}
                      aria-hidden="true"
                    >
                      →
                    </span>
                  </button>

                  <div
                    id={`services-accordion-panel-${idx}`}
                    role="region"
                    aria-labelledby={`services-accordion-btn-${idx}`}
                    hidden={!isExpanded}
                    className={styles.accordionPanel}
                  >
                    <p className={styles.catSubtitle}>{cat.subtitle}</p>
                    <ul className={styles.serviceList}>
                      {cat.services.map((serviceName, sIdx) => (
                        <li key={serviceName} data-service-item className={styles.serviceItem}>
                          <span className={styles.serviceIdx}>
                            {String(sIdx + 1).padStart(2, '0')}
                          </span>
                          <span className={styles.serviceName}>{serviceName}</span>
                          <span className={styles.serviceArrow} aria-hidden="true">
                            ↗
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
