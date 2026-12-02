'use client';

import { useEffect, useRef, useState } from 'react';
import { ensureGsapRegistered, gsap, ScrollTrigger } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import {
  CERTIFICATIONS_HEADER,
  certificatesData,
  type CertificateEntry,
} from '@/data/certifications';
import { CertificateCard } from './CertificateCard';
import { CertificateModal } from './CertificateModal';
import styles from './CertificationsSection.module.scss';

interface CertificationsSectionProps {
  isStandalonePage?: boolean;
}

export function CertificationsSection({
  isStandalonePage = false,
}: CertificationsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [selectedCertificate, setSelectedCertificate] =
    useState<CertificateEntry | null>(null);

  const certificates = certificatesData.slice(0, 3);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || prefersReducedMotion) return;

    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      const cards = grid.querySelectorAll<HTMLElement>('[data-cert-card]');
      if (!cards.length) return;

      gsap.fromTo(
        cards,
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: grid,
            start: 'top 86%',
            once: true,
          },
        }
      );
    }, sectionRef);

    const raf = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      window.cancelAnimationFrame(raf);
      ctx.revert();
    };
  }, [prefersReducedMotion]);

  return (
    <section
      id="certifications"
      ref={sectionRef}
      className={`${styles.section} ${isStandalonePage ? styles.standalone : ''}`}
      aria-labelledby="certifications-heading"
    >
      <div className={styles.inner}>
        <header className={styles.header}>
          <span className={styles.eyebrow}>{CERTIFICATIONS_HEADER.eyebrow}</span>
          <h2 id="certifications-heading" className={styles.title}>
            {CERTIFICATIONS_HEADER.heading}
          </h2>
          <p className={styles.description}>
            {CERTIFICATIONS_HEADER.description}
          </p>
        </header>

        <div ref={gridRef} className={styles.bentoGrid}>
          {certificates.map((cert, idx) => (
            <CertificateCard
              key={cert.id}
              certificate={cert}
              slotIndex={idx}
              size={cert.size}
              onSelect={setSelectedCertificate}
            />
          ))}
        </div>
      </div>

      <CertificateModal
        certificate={selectedCertificate}
        onClose={() => setSelectedCertificate(null)}
      />
    </section>
  );
}
