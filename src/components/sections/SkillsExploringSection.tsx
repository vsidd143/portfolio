'use client';

import { useEffect, useRef, useState } from 'react';
import { ensureGsapRegistered, gsap, ScrollTrigger } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { AnimatedText } from '@/components/ui/AnimatedText';
import { exploringData, skillsData } from '@/data/skills';
import styles from './SkillsExploringSection.module.scss';

export function SkillsExploringSection() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  const visibleCategories =
    selectedCategory === 'all'
      ? skillsData
      : skillsData.filter((cat) => cat.id === selectedCategory);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;
    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      const skillCards = sectionRef.current?.querySelectorAll('[data-skill-card]');
      if (skillCards && skillCards.length > 0) {
        gsap.fromTo(
          skillCards,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            stagger: 0.08,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 78%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }

      const exploreCards = sectionRef.current?.querySelectorAll('[data-explore-card]');
      if (exploreCards && exploreCards.length > 0) {
        gsap.fromTo(
          exploreCards,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            stagger: 0.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: '#exploring',
              start: 'top 80%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const handleFilterChange = (categoryId: string) => {
    setSelectedCategory(categoryId);
    window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
  };

  return (
    <section id="skills" ref={sectionRef} className={styles.section}>
      <div className={styles.inner}>
        {/* 04. Technical Skills */}
        <div className={styles.headerRow}>
          <div>
            <AnimatedText text="Stack & Capabilities" as="h2" className={styles.title} />
          </div>

          <div className={styles.filters} role="tablist" aria-label="Filter technical skills">
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === 'all'}
              className={`${styles.filterBtn} ${selectedCategory === 'all' ? styles.active : ''}`}
              onClick={() => handleFilterChange('all')}
            >
              All
            </button>
            {skillsData.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat.id}
                className={`${styles.filterBtn} ${
                  selectedCategory === cat.id ? styles.active : ''
                }`}
                onClick={() => handleFilterChange(cat.id)}
              >
                {cat.title.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.skillsGrid}>
          {visibleCategories.map((category) => (
            <article key={category.id} data-skill-card className={styles.skillCard}>
              <h3 className={styles.cardTitle}>{category.title}</h3>
              <ul className={styles.skillList}>
                {category.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        {/* 08. Currently Exploring */}
        <div id="exploring" className={styles.exploringBlock}>
          <div>
            <AnimatedText text="Active Research & Study" as="h2" className={styles.title} />
          </div>

          <div className={styles.exploringGrid}>
            {exploringData.map((item) => (
              <article key={item.id} data-explore-card className={styles.exploreCard}>
                <span className={styles.exploreArea}>{item.area}</span>
                <h3 className={styles.exploreTopic}>{item.topic}</h3>
                <p className={styles.exploreNote}>{item.note}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
