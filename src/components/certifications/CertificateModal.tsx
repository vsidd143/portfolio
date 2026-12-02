'use client';

import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useSmoothScroll } from '@/components/ui/SmoothScroll';
import type { CertificateEntry } from '@/data/certifications';
import styles from './CertificateModal.module.scss';

interface CertificateModalProps {
  certificate: CertificateEntry | null;
  onClose: () => void;
}

export function CertificateModal({ certificate, onClose }: CertificateModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const { setLocked } = useSmoothScroll();

  useEffect(() => {
    if (!certificate) return;
    setLocked(true);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    const dialog = dialogRef.current;
    if (dialog && !prefersReducedMotion) {
      gsap.fromTo(
        dialog,
        { y: 16, scale: 0.94, opacity: 0 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.38,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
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
  }, [certificate, onClose, prefersReducedMotion, setLocked]);

  if (!certificate || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className={styles.backdrop}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="certificate-modal-title"
    >
      <div ref={dialogRef} className={styles.dialog}>
        <div className={styles.header}>
          <div>
            <span className={styles.eyebrow}>
              {certificate.issuer} · {certificate.date}
            </span>
            <h2 id="certificate-modal-title" className={styles.title}>
              {certificate.title}
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close certificate preview"
          >
            Close
          </button>
        </div>

        <div className={styles.imageStage}>
          {certificate.imageSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={certificate.imageSrc}
              alt={certificate.imageAlt || `${certificate.title} certificate`}
              className={styles.fullImage}
            />
          ) : (
            <div className={styles.noImageBox}>
              Certificate image not attached yet.
            </div>
          )}
        </div>

        {(certificate.description ||
          (certificate.skills && certificate.skills.length > 0) ||
          certificate.credentialId ||
          certificate.verificationUrl) && (
          <div className={styles.details}>
            {certificate.description && (
              <p className={styles.description}>{certificate.description}</p>
            )}
            {certificate.skills && certificate.skills.length > 0 && (
              <ul className={styles.skillsList}>
                {certificate.skills.map((skill) => (
                  <li key={skill} className={styles.skillChip}>
                    {skill}
                  </li>
                ))}
              </ul>
            )}
            <div className={styles.metaFooter}>
              {certificate.credentialId && (
                <span className={styles.credentialId}>
                  Credential ID: {certificate.credentialId}
                </span>
              )}
              {certificate.verificationUrl && (
                <a
                  href={certificate.verificationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.verifyLink}
                >
                  Verify Credential ↗
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
