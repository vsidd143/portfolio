'use client';

import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import type { CertificateCardSize, CertificateEntry } from '@/data/certifications';
import styles from './CertificateCard.module.scss';

interface CertificateCardProps {
  certificate: CertificateEntry;
  slotIndex: number;
  size: CertificateCardSize;
  onSelect: (certificate: CertificateEntry) => void;
}

const MAX_TILT_DEG = 5;
const SPRING_EASE = 0.14;

export function CertificateCard({
  certificate,
  slotIndex,
  size,
  onSelect,
}: CertificateCardProps) {
  const tiltRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const currentTilt = useRef({ x: 0, y: 0 });
  const targetTilt = useRef({ x: 0, y: 0 });
  const [isFlipped, setIsFlipped] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const canTilt = () => {
    if (prefersReducedMotion || typeof window === 'undefined') return false;
    return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  };

  const stepTiltAnimation = () => {
    const el = tiltRef.current;
    if (!el) {
      rafRef.current = null;
      return;
    }

    const dx = targetTilt.current.x - currentTilt.current.x;
    const dy = targetTilt.current.y - currentTilt.current.y;

    currentTilt.current.x += dx * SPRING_EASE;
    currentTilt.current.y += dy * SPRING_EASE;

    el.style.setProperty('--tilt-x', `${currentTilt.current.x.toFixed(2)}deg`);
    el.style.setProperty('--tilt-y', `${currentTilt.current.y.toFixed(2)}deg`);

    if (Math.abs(dx) > 0.02 || Math.abs(dy) > 0.02) {
      rafRef.current = window.requestAnimationFrame(stepTiltAnimation);
    } else {
      currentTilt.current.x = targetTilt.current.x;
      currentTilt.current.y = targetTilt.current.y;
      el.style.setProperty('--tilt-x', `${targetTilt.current.x.toFixed(2)}deg`);
      el.style.setProperty('--tilt-y', `${targetTilt.current.y.toFixed(2)}deg`);
      rafRef.current = null;
    }
  };

  const ensureSpringLoop = () => {
    if (rafRef.current === null) {
      rafRef.current = window.requestAnimationFrame(stepTiltAnimation);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !canTilt()) return;
    const el = tiltRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const relX = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const relY = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));

    targetTilt.current = {
      x: (0.5 - relY) * 2 * MAX_TILT_DEG,
      y: (relX - 0.5) * 2 * MAX_TILT_DEG,
    };

    el.style.setProperty('--glare-x', `${(relX * 100).toFixed(1)}%`);
    el.style.setProperty('--glare-y', `${(relY * 100).toFixed(1)}%`);
    el.style.setProperty('--glare-opacity', '1');
    ensureSpringLoop();
  };

  const handlePointerLeave = () => {
    const el = tiltRef.current;
    if (!el) return;

    targetTilt.current = { x: 0, y: 0 };
    el.style.setProperty('--glare-opacity', '0');
    ensureSpringLoop();
  };

  const toggleFlip = () => {
    setIsFlipped((prev) => !prev);
  };

  const handleExpand = (e: React.MouseEvent | React.KeyboardEvent) => {
    e.stopPropagation();
    onSelect(certificate);
  };

  const sizeClass = styles[size];
  const slotLabel = String(slotIndex + 1).padStart(2, '0');

  return (
    <div
      ref={tiltRef}
      data-cert-card
      className={`${styles.tiltWrap} ${sizeClass}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div className={styles.flipViewport}>
        <div
          className={`${styles.flipper} ${isFlipped ? styles.isFlipped : ''}`}
        >
          {/* FRONT FACE — Certificate Preview */}
          <article
            className={`${styles.face} ${styles.faceFront} ${
              isFlipped ? styles.faceHidden : ''
            }`}
            aria-hidden={isFlipped}
            onClick={toggleFlip}
          >
            <div className={styles.glare} aria-hidden="true" />

            <button
              type="button"
              className={styles.previewButton}
              onClick={handleExpand}
              tabIndex={isFlipped ? -1 : 0}
              aria-label={`Expand ${certificate.title} certificate image`}
            >
              {certificate.imageSrc && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={certificate.imageSrc}
                  alt={certificate.imageAlt || `${certificate.title} certificate`}
                  className={styles.previewImg}
                  loading="lazy"
                />
              )}
            </button>

            <div className={styles.body}>
              <div className={styles.metaRow}>
                <span className={styles.issuer}>
                  {slotLabel} · {certificate.issuer}
                </span>
                <span className={styles.date}>{certificate.date}</span>
              </div>
              <h3 className={styles.title}>{certificate.title}</h3>
            </div>

            <div className={styles.footerRow}>
              {certificate.credentialId && (
                <span className={styles.credentialId}>
                  ID: {certificate.credentialId}
                </span>
              )}
              <div className={styles.actionsGroup}>
                <button
                  type="button"
                  className={styles.flipBtn}
                  tabIndex={isFlipped ? -1 : 0}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleFlip();
                  }}
                >
                  Details ↻
                </button>
                <button
                  type="button"
                  className={styles.viewBtn}
                  tabIndex={isFlipped ? -1 : 0}
                  onClick={handleExpand}
                >
                  Expand →
                </button>
              </div>
            </div>
          </article>

          {/* BACK FACE — Certificate Details & Skills */}
          <article
            className={`${styles.face} ${styles.faceBack} ${
              !isFlipped ? styles.faceHidden : ''
            }`}
            aria-hidden={!isFlipped}
            onClick={toggleFlip}
          >
            <div className={styles.glare} aria-hidden="true" />

            <div className={styles.backHeader}>
              <div className={styles.metaRow}>
                <span className={styles.issuer}>
                  {slotLabel} · {certificate.issuer}
                </span>
                <span className={styles.date}>{certificate.date}</span>
              </div>
              <h3 className={styles.title}>{certificate.title}</h3>
            </div>

            <div className={styles.backBody}>
              {certificate.description && (
                <p className={styles.description}>{certificate.description}</p>
              )}

              {certificate.skills && certificate.skills.length > 0 && (
                <div className={styles.skillsGroup}>
                  <span className={styles.skillsLabel}>Skills &amp; Focus</span>
                  <ul className={styles.skillsList}>
                    {certificate.skills.map((skill) => (
                      <li key={skill} className={styles.skillChip}>
                        {skill}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className={styles.footerRow}>
              {certificate.credentialId && (
                <span className={styles.credentialId}>
                  ID: {certificate.credentialId}
                </span>
              )}
              <div className={styles.actionsGroup}>
                <button
                  type="button"
                  className={styles.flipBtn}
                  tabIndex={isFlipped ? 0 : -1}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleFlip();
                  }}
                >
                  Flip Back ↺
                </button>
                <button
                  type="button"
                  className={styles.viewBtn}
                  tabIndex={isFlipped ? 0 : -1}
                  onClick={handleExpand}
                >
                  View Certificate →
                </button>
              </div>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
