'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ensureGsapRegistered, gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { aiVideosData } from '@/data/aiVideos';
import styles from './AiVideosCarousel.module.scss';

export function AiVideosCarousel() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const dragStartX = useRef<number | null>(null);
  const didDrag = useRef<boolean>(false);

  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [touchControlsVisible, setTouchControlsVisible] = useState<boolean>(false);
  const reducedMotion = useReducedMotion();

  const total = aiVideosData.length;
  const activeVideo = aiVideosData[activeIndex] ?? aiVideosData[0];

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
    setIsPlaying(true);
  }, [total]);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % total);
    setIsPlaying(true);
  }, [total]);

  // Subtle entrance reveal
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion) return;
    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      const revealEls = section.querySelectorAll<HTMLElement>('[data-aivid-reveal]');
      if (revealEls.length > 0) {
        gsap.fromTo(
          revealEls,
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  // Play only the active center video (audio-first with muted fallback if blocked)
  useEffect(() => {
    let cancelled = false;

    videoRefs.current.forEach((vid, idx) => {
      if (!vid) return;

      if (idx !== activeIndex) {
        vid.pause();
        vid.muted = true;
        return;
      }

      if (!isPlaying || reducedMotion) {
        vid.pause();
        return;
      }

      vid.muted = isMuted;
      const playPromise = vid.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          if (cancelled) return;
          // Browser blocked unmuted autoplay — gracefully fall back to muted playback
          if (!vid.muted) {
            vid.muted = true;
            setIsMuted(true);
            vid.play().catch(() => {
              if (!cancelled) setIsPlaying(false);
            });
          } else {
            setIsPlaying(false);
          }
        });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [activeIndex, isMuted, isPlaying, reducedMotion]);

  // Keyboard accessibility
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev]);

  const getRelativeOffset = (idx: number) => {
    let diff = idx - activeIndex;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  if (!activeVideo) return null;

  return (
    <section
      ref={sectionRef}
      className={styles.section}
      aria-label="Center-Focused AI Video Carousel"
    >
      <div className={styles.header} data-aivid-reveal>
        <h1 className={styles.title}>
          AI <strong>Videos</strong>
        </h1>
        <p className={styles.subtitle}>
          Select any reel on the left or right to bring it into focus.
        </p>
      </div>

      {/* Horizontal Coverflow Stage (Click side videos or drag/swipe to navigate) */}
      <div
        className={styles.stage}
        data-aivid-reveal
        onPointerDown={(e) => {
          dragStartX.current = e.clientX;
          didDrag.current = false;
        }}
        onPointerUp={(e) => {
          if (dragStartX.current === null) return;
          const delta = e.clientX - dragStartX.current;
          if (Math.abs(delta) > 42) {
            didDrag.current = true;
            if (delta > 0) goPrev();
            else goNext();
          }
          dragStartX.current = null;
        }}
        onTouchStart={(e) => {
          dragStartX.current = e.touches[0]?.clientX ?? null;
          didDrag.current = false;
        }}
        onTouchEnd={(e) => {
          if (dragStartX.current === null) return;
          const endX = e.changedTouches[0]?.clientX ?? dragStartX.current;
          const delta = endX - dragStartX.current;
          if (Math.abs(delta) > 42) {
            didDrag.current = true;
            if (delta > 0) goPrev();
            else goNext();
          }
          dragStartX.current = null;
        }}
      >
        {aiVideosData.map((item, idx) => {
          const offset = getRelativeOffset(idx);
          const absOffset = Math.abs(offset);
          const isCenter = offset === 0;
          const isVisible = absOffset <= 2;

          return (
            <article
              key={item.id}
              data-carousel-card
              data-active={isCenter}
              className={`${styles.card} ${isCenter ? styles.cardCenter : styles.cardSide}`}
              style={{
                transform: `translateX(calc(${offset} * var(--spread, 108%))) scale(${
                  isCenter ? 1 : absOffset === 1 ? 0.78 : 0.62
                })`,
                opacity: !isVisible ? 0 : isCenter ? 1 : absOffset === 1 ? 0.5 : 0.2,
                zIndex: 10 - absOffset,
                pointerEvents: isVisible ? 'auto' : 'none',
              }}
              onClick={() => {
                if (didDrag.current) {
                  didDrag.current = false;
                  return;
                }
                if (!isCenter) {
                  setActiveIndex(idx);
                  setIsPlaying(true);
                  setTouchControlsVisible(false);
                } else {
                  // Clicking active video toggles touch controls without resetting playback
                  setTouchControlsVisible((v) => !v);
                }
              }}
            >
              <div
                className={`${styles.videoFrame} ${
                  isCenter && touchControlsVisible ? styles.controlsTouchOpen : ''
                }`}
              >
                {!item.videoSrc.isPlaceholder ? (
                  <video
                    ref={(el) => {
                      videoRefs.current[idx] = el;
                    }}
                    src={item.videoSrc.value}
                    playsInline
                    loop
                    preload="auto"
                    className={styles.videoEl}
                  />
                ) : (
                  <div className={styles.placeholderBox}>
                    <span className={styles.placeholderIdx}>{item.index}</span>
                    <span className={styles.placeholderLabel}>
                      Awaiting Video ({item.videoSrc.value})
                    </span>
                  </div>
                )}

                {isCenter && !item.videoSrc.isPlaceholder && (
                  <div className={styles.videoControls}>
                    <button
                      type="button"
                      className={styles.ctrlPill}
                      aria-label={isPlaying ? 'Pause video' : 'Play video'}
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsPlaying((p) => !p);
                      }}
                    >
                      {isPlaying ? 'Pause' : 'Play'}
                    </button>
                    <button
                      type="button"
                      className={styles.ctrlPill}
                      aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsMuted((m) => !m);
                      }}
                    >
                      {isMuted ? 'Unmute' : 'Mute'}
                    </button>
                  </div>
                )}
              </div>

              {isCenter && (
                <div className={styles.cardMeta}>
                  <span className={styles.cardCategory}>
                    {item.index} · {item.category}
                  </span>
                  <h2 className={styles.cardTitle}>{item.title}</h2>
                  <p className={styles.cardDesc}>{item.description}</p>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
