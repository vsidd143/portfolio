'use client';

import { useEffect, useRef, useState } from 'react';
import { ensureGsapRegistered, gsap, ScrollTrigger } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { AnimatedText } from '@/components/ui/AnimatedText';
import { servicesData } from '@/data/services';
import styles from './ServicesSection.module.scss';

type ServiceFilter = 'All' | 'Web & 3D Development' | 'AI & Automation';

export function ServicesSection() {
  const [filter, setFilter] = useState<ServiceFilter>('All');
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  const visibleServices =
    filter === 'All' ? servicesData : servicesData.filter((s) => s.category === filter);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;
    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      const rows = sectionRef.current?.querySelectorAll('[data-service-row]');
      if (!rows || rows.length === 0) return;

      gsap.fromTo(
        rows,
        { y: 22, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.06,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 78%',
            toggleActions: 'play none none reverse',
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const handleFilterChange = (tab: ServiceFilter) => {
    setFilter(tab);
    window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
  };

  return (
    <section id="services" ref={sectionRef} className={styles.section}>
      <div className={styles.inner}>
        <div className={styles.headerRow}>
          <div>
            <AnimatedText text="What I Can Build" as="h2" className={styles.title} />
            <p className={styles.subtitle}>
              Capabilities I offer across modern web development and AI workflow automation —
              presented separately from completed projects.
            </p>
          </div>

          <div className={styles.filters} role="tablist" aria-label="Filter services">
            {(['All', 'Web & 3D Development', 'AI & Automation'] as ServiceFilter[]).map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={filter === tab}
                className={`${styles.filterBtn} ${filter === tab ? styles.active : ''}`}
                onClick={() => handleFilterChange(tab)}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.list}>
          {visibleServices.map((service) => (
            <article key={service.id} data-service-row className={styles.row}>
              <div className={styles.rowIndex}>
                {service.index} · {service.category}
              </div>
              <h3 className={styles.rowTitle}>{service.title}</h3>
              <div>
                <p className={styles.rowDesc}>{service.description}</p>
                <div className={styles.caps}>
                  {service.capabilities.map((cap) => (
                    <span key={cap} className={styles.capTag}>
                      {cap}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
