'use client';

import { useEffect, useRef, useState } from 'react';
import { ensureGsapRegistered, gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { ProjectModal } from '@/components/ui/ProjectModal';
import { projectsData } from '@/data/projects';
import type { ProjectItem } from '@/types';
import styles from './ProjectsSection.module.scss';

interface ProjectsSectionProps {
  compactHome?: boolean;
}

export function ProjectsSection({ compactHome = false }: ProjectsSectionProps) {
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;
    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      const cards = sectionRef.current?.querySelectorAll<HTMLElement>('[data-project-card]');

      cards?.forEach((card, index) => {
        const isRight = index % 2 === 1;
        const frame = card.querySelector<HTMLElement>('[data-project-frame]');
        const img = card.querySelector<HTMLElement>('[data-project-frame] img');

        gsap.fromTo(
          card,
          { y: 40, x: isRight ? 24 : -24, opacity: 0 },
          {
            y: 0,
            x: 0,
            opacity: 1,
            duration: 0.85,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: card,
              start: 'top 84%',
              toggleActions: 'play none none reverse',
            },
          }
        );

        if (frame) {
          gsap.fromTo(
            frame,
            { clipPath: 'inset(100% 0% 0% 0% round 14px)' },
            {
              clipPath: 'inset(0% 0% 0% 0% round 14px)',
              duration: 1.0,
              ease: 'power4.inOut',
              scrollTrigger: {
                trigger: card,
                start: 'top 84%',
                toggleActions: 'play none none reverse',
              },
            }
          );
        }

        if (img) {
          gsap.fromTo(
            img,
            { scale: 1.1, yPercent: -5 },
            {
              scale: 1.02,
              yPercent: 5,
              ease: 'none',
              scrollTrigger: {
                trigger: card,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.6,
              },
            }
          );
        }
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section id="projects" ref={sectionRef} className={styles.section}>
      <div className={styles.inner}>
        <div className={styles.headerRow}>
          <div>
            <h2 className={styles.title}>
              Projects
            </h2>
          </div>
          <span className={styles.hint}>Select a project to open the interactive case study →</span>
        </div>

        <div className={styles.grid}>
          {projectsData.map((project, idx) => {
            const leadShot = project.caseStudy.screenshots[0];
            const isClinic = project.id === 'aarogya-dental';
            const isRightLeaf = idx % 2 === 1;
            const visibleTags = project.caseStudy.techStack.filter(
              (t) => !t.startsWith('[PLACEHOLDER')
            );

            return (
              <article
                key={project.id}
                data-project-card
                data-cursor="view"
                className={`${styles.card} ${isRightLeaf ? styles.cardRight : styles.cardLeft} ${isClinic ? styles.cardClinic : ''
                  }`}
              >
                <div className={styles.cardTop}>
                  <span>
                    {project.index} · {project.category}
                  </span>
                  <span>{project.status}</span>
                </div>

                <div
                  data-project-frame
                  className={`${styles.visualFrame} ${leadShot && !leadShot.isPlaceholder && leadShot.src ? styles.visualFrameLive : ''
                    } ${isClinic ? styles.visualFrameClinic : ''}`}
                >
                  {leadShot && !leadShot.isPlaceholder && leadShot.src ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={leadShot.src} alt={leadShot.alt} />
                  ) : (
                    <>
                      <div className={styles.cropMeta}>
                        <span>16:10 Full-Bleed Image Crop</span>
                        <span>Hover Scale 1.04×</span>
                      </div>

                      <div className={styles.centerMonogram}>
                        <h3 className={styles.monogramTitle}>{project.title}</h3>
                        <span className={styles.awaitingLabel}>
                          Placeholder — Awaiting Actual {project.title} Screenshot
                        </span>
                      </div>

                      <div className={styles.stackRow}>
                        {visibleTags.map((tech) => (
                          <span key={tech} className={styles.chip}>
                            {tech}
                          </span>
                        ))}
                      </div>
                    </>
                  )}
                </div>

                <div className={styles.cardBottom}>
                  <div className={styles.cardCopy}>
                    <h3 className={styles.projectTitle}>{project.title}</h3>
                    <p className={styles.desc}>{project.shortDescription}</p>
                    {!compactHome && (
                      <div className={styles.stackRow}>
                        {visibleTags.map((tech) => (
                          <span key={tech} className={styles.chip}>
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className={styles.cardActions}>
                    {!project.caseStudy.liveUrl.isPlaceholder && (
                      <MagneticButton>
                        <a
                          href={project.caseStudy.liveUrl.value}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.liveLink}
                        >
                          Live Site ↗
                        </a>
                      </MagneticButton>
                    )}

                    {!compactHome && (
                      <MagneticButton>
                        <button
                          type="button"
                          className={idx === 0 ? styles.caseBtnPrimary : styles.caseBtnSecondary}
                          onClick={() => setActiveProject(project)}
                        >
                          Case Study ↗
                        </button>
                      </MagneticButton>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <ProjectModal project={activeProject} onClose={() => setActiveProject(null)} />
    </section>
  );
}
