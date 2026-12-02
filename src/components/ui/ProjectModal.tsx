'use client';

import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useSmoothScroll } from '@/components/ui/SmoothScroll';
import type { ProjectItem } from '@/types';
import styles from './ProjectModal.module.scss';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const reducedMotion = useReducedMotion();
  const { setLocked } = useSmoothScroll();

  useEffect(() => {
    if (!project) return;
    setLocked(true);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    const drawer = drawerRef.current;
    if (drawer && !reducedMotion) {
      gsap.fromTo(
        drawer,
        { x: 48, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.4,
          ease: 'power3.out',
          onComplete: () => closeBtnRef.current?.focus(),
        }
      );
    } else {
      closeBtnRef.current?.focus();
    }

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      setLocked(false);
    };
  }, [project, onClose, reducedMotion, setLocked]);

  if (!project || typeof document === 'undefined') return null;

  const { caseStudy } = project;

  return createPortal(
    <div
      className={styles.backdrop}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
    >
      <div ref={drawerRef} className={styles.drawer}>
        <div className={styles.header}>
          <div>
            <h2 id="project-modal-title" className={styles.title}>
              {project.title}
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close case study"
          >
            Close
          </button>
        </div>

        <div className={styles.screenshots}>
          {caseStudy.screenshots.map((shot, idx) => (
            <div key={`${project.id}-shot-${idx}`} className={styles.screenshotFrame}>
              {!shot.isPlaceholder && shot.src ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={shot.src} alt={shot.alt} />
              ) : (
                <>
                  <span className="placeholder-tag">Screenshot Placeholder</span>
                  <span className={styles.eyebrow}>{shot.alt}</span>
                </>
              )}
            </div>
          ))}
        </div>

        <div className={styles.sectionBlock}>
          <span className={styles.blockHeading}>Overview</span>
          <p className={styles.bodyText}>{caseStudy.overview}</p>
        </div>

        <div className={styles.sectionBlock}>
          <span className={styles.blockHeading}>Challenge</span>
          <p className={styles.bodyText}>{caseStudy.challenge.value}</p>
        </div>

        <div className={styles.sectionBlock}>
          <span className={styles.blockHeading}>Solution</span>
          <p className={styles.bodyText}>{caseStudy.solution.value}</p>
        </div>

        <div className={styles.sectionBlock}>
          <span className={styles.blockHeading}>Architecture Notes</span>
          <p className={styles.bodyText}>{caseStudy.architectureNotes.value}</p>
        </div>

        <div className={styles.sectionBlock}>
          <span className={styles.blockHeading}>Technology Stack</span>
          <div className={styles.chips}>
            {caseStudy.techStack.map((tech) => (
              <span key={tech} className={styles.chip}>
                {tech}
              </span>
            ))}
          </div>
        </div>

        <div className={styles.sectionBlock}>
          <span className={styles.blockHeading}>Deliverables</span>
          <ul className={styles.list}>
            {caseStudy.deliverables.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className={styles.actions}>
          {caseStudy.liveUrl.isPlaceholder ? (
            <span className={styles.actionPlaceholder}>Live URL: {caseStudy.liveUrl.value}</span>
          ) : (
            <a
              href={caseStudy.liveUrl.value}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.actionLink}
            >
              Visit Live Site ↗
            </a>
          )}

          {caseStudy.githubUrl.isPlaceholder ? (
            <span className={styles.actionPlaceholder}>GitHub: {caseStudy.githubUrl.value}</span>
          ) : (
            <a
              href={caseStudy.githubUrl.value}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.actionLink}
            >
              View Source ↗
            </a>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
