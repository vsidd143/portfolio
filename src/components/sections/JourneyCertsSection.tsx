'use client';

import { useEffect, useRef, useState } from 'react';
import { ensureGsapRegistered, gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { AnimatedText } from '@/components/ui/AnimatedText';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { certificationsData, journeyData } from '@/data/journey';
import { profileData } from '@/data/profile';
import styles from './JourneyCertsSection.module.scss';

export function JourneyCertsSection() {
  const [resumeNote, setResumeNote] = useState<string>('');
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const { resume } = profileData;

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;
    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      const steps = sectionRef.current?.querySelectorAll('[data-journey-step]');
      if (steps && steps.length > 0) {
        gsap.fromTo(
          steps,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            stagger: 0.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 78%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }

      const certs = sectionRef.current?.querySelectorAll('[data-cert-card]');
      if (certs && certs.length > 0) {
        gsap.fromTo(
          certs,
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            stagger: 0.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: '#certifications',
              start: 'top 82%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const handleResumeClick = () => {
    if (resume.pdfUrl.isPlaceholder) {
      setResumeNote(
        `Resume PDF is currently a placeholder (${resume.pdfUrl.value}). Add your PDF path in src/data/profile.ts to enable direct download.`
      );
    } else {
      window.open(resume.pdfUrl.value, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <section id="journey" ref={sectionRef} className={styles.section}>
      <div className={styles.inner}>
        {/* 07. Development Journey */}
        <div>
          <AnimatedText text="Progression & Focus" as="h2" className={styles.title} />
          <div className={styles.timeline} style={{ marginTop: '2rem' }}>
            {journeyData.map((step) => (
              <article key={step.id} data-journey-step className={styles.stepCard}>
                <span className={styles.eyebrow}>{step.phase}</span>
                <h3 className={styles.stepTitle}>{step.title}</h3>
                <p className={styles.stepDesc}>{step.description}</p>
                {step.period.isPlaceholder ? (
                  <span className="placeholder-tag">{step.period.value}</span>
                ) : (
                  <span className={styles.eyebrow}>{step.period.value}</span>
                )}
              </article>
            ))}
          </div>
        </div>

        {/* 09. Certifications & Achievements */}
        <div id="certifications" className={styles.certsBlock}>
          <div>
            <span className={styles.eyebrow}>09 / Certifications &amp; Achievements</span>
            <AnimatedText text="Verified Credentials" as="h2" className={styles.title} />
          </div>

          <div className={styles.certsGrid}>
            {certificationsData.map((cert) => (
              <article key={cert.id} data-cert-card className={styles.certCard}>
                <span className="placeholder-tag">{cert.title.value}</span>
                <p className={styles.stepDesc}>{cert.issuer.value}</p>
                <span className={styles.eyebrow}>{cert.date.value}</span>
              </article>
            ))}
          </div>
        </div>

        {/* 10. Resume */}
        <div id="resume" className={styles.resumeBlock}>
          <div>
            <span className={styles.eyebrow}>10 / Resume</span>
            <AnimatedText text="Curriculum Vitae" as="h2" className={styles.title} />
            <p className={styles.stepDesc} style={{ marginTop: '1rem' }}>
              {resume.summary}
            </p>
            <ul className={styles.resumeList}>
              {resume.highlights.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className={styles.resumeBox}>
            <span className={styles.eyebrow}>Document Status</span>
            <span className="placeholder-tag">Updated: {resume.lastUpdated.value}</span>
            <MagneticButton>
              <button type="button" className={styles.resumeBtn} onClick={handleResumeClick}>
                {resume.pdfUrl.isPlaceholder ? 'Check Resume Status' : 'Download Resume PDF ↗'}
              </button>
            </MagneticButton>
            {resumeNote && (
              <p className={styles.resumeStatus} role="status">
                {resumeNote}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
