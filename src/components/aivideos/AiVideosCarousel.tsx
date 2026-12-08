'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ensureGsapRegistered, gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useSmoothScroll } from '@/components/ui/SmoothScroll';
import { aiVideosData } from '@/data/aiVideos';
import styles from './AiVideosCarousel.module.scss';

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function AiVideosCarousel() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const dragStartX = useRef<number | null>(null);
  const didDrag = useRef<boolean>(false);

  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [touchControlsVisible, setTouchControlsVisible] = useState<boolean>(false);
  const [timeMap, setTimeMap] = useState<Record<number, { current: number; duration: number }>>({});

  const reducedMotion = useReducedMotion();
  const { scrollTo } = useSmoothScroll();

  const total = aiVideosData.length;
  const activeVideo = aiVideosData[activeIndex] ?? aiVideosData[0];

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
    setIsPlaying(true);
    setTouchControlsVisible(false);
  }, [total]);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % total);
    setIsPlaying(true);
    setTouchControlsVisible(false);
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
      {/* Luxury Gold & Black Chrome 3D Studio Background */}
      <div className={styles.backdropEnv} aria-hidden="true" />
      <div className={styles.sphereTopLeft} aria-hidden="true" />
      <div className={styles.sphereBottomRight} aria-hidden="true" />
      <div className={styles.miniSphereLeft} aria-hidden="true" />
      <div className={styles.miniSphereRight} aria-hidden="true" />
      <div className={styles.bottomWave} aria-hidden="true" />

      <svg
        className={styles.orbitalSvg}
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="luxuryGoldArc" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(128,100,55,0)" />
            <stop offset="50%" stopColor="rgba(214,184,120,0.52)" />
            <stop offset="100%" stopColor="rgba(242,223,173,0)" />
          </linearGradient>
        </defs>
        <path
          d="M -60 720 Q 520 520 1480 140"
          fill="none"
          stroke="url(#luxuryGoldArc)"
          strokeWidth="1.2"
        />
        <path
          d="M 120 840 Q 780 620 1460 390"
          fill="none"
          stroke="url(#luxuryGoldArc)"
          strokeWidth="1"
          opacity="0.65"
        />
      </svg>

      {/* Header */}
      <div className={styles.header} data-aivid-reveal>
        <h1 className={styles.title}>
          AI <strong>Videos</strong>
        </h1>
        <p className={styles.subtitle}>
          Select any reel on the left or right to bring it into focus.
        </p>
      </div>

      {/* 3-Card Coverflow Stage */}
      <div className={styles.stageOuter} data-aivid-reveal>
        <button
          type="button"
          className={`${styles.navCircle} ${styles.navPrev}`}
          onClick={goPrev}
          aria-label="Previous video"
        >
          ‹
        </button>

        <div
          className={styles.stage}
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
          <div className={styles.backingSilhouettes} aria-hidden="true">
            <div className={styles.backingLeft} />
            <div className={styles.backingRight} />
          </div>

          {aiVideosData.map((item, idx) => {
            const offset = getRelativeOffset(idx);
            const absOffset = Math.abs(offset);
            const isCenter = offset === 0;
            const isVisible = absOffset <= 1;
            const timing = timeMap[idx] ?? { current: 0, duration: 0 };
            const progressPct =
              timing.duration > 0 ? Math.min(100, (timing.current / timing.duration) * 100) : 0;

            const tiltDeg = offset === 0 ? 0 : offset < 0 ? 13 : -13;
            const rotZDeg = offset === 0 ? 0 : offset < 0 ? -1.8 : 1.8;

            return (
              <article
                key={item.id}
                data-carousel-card
                data-active={isCenter}
                className={`${styles.card} ${isCenter ? styles.cardCenter : styles.cardSide}`}
                style={{
                  transform: `translateX(calc(${offset} * var(--spread, 114%))) scale(${
                    isCenter ? 1 : 0.8
                  }) rotateY(${tiltDeg}deg) rotateZ(${rotZDeg}deg)`,
                  opacity: isVisible ? (isCenter ? 1 : 0.72) : 0,
                  zIndex: isCenter ? 10 : absOffset === 1 ? 5 : 1,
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
                    setTouchControlsVisible((v) => !v);
                  }
                }}
              >
                <div
                  className={`${styles.videoFrame} ${
                    isCenter && touchControlsVisible ? styles.controlsTouchOpen : ''
                  }`}
                >
                  <video
                    ref={(el) => {
                      videoRefs.current[idx] = el;
                    }}
                    src={item.videoSrc.value}
                    playsInline
                    loop
                    preload={isVisible ? 'auto' : 'metadata'}
                    className={styles.videoEl}
                    onLoadedMetadata={(e) => {
                      const vid = e.currentTarget;
                      setTimeMap((prev) => ({
                        ...prev,
                        [idx]: {
                          current: vid.currentTime || 0,
                          duration: vid.duration || 0,
                        },
                      }));
                    }}
                    onTimeUpdate={(e) => {
                      const vid = e.currentTarget;
                      setTimeMap((prev) => ({
                        ...prev,
                        [idx]: {
                          current: vid.currentTime || 0,
                          duration: vid.duration || prev[idx]?.duration || 0,
                        },
                      }));
                    }}
                  />

                  <div className={styles.cardShade} aria-hidden="true" />

                  <button
                    type="button"
                    className={styles.centerPlayBtn}
                    data-playing={isCenter && isPlaying}
                    aria-label={isCenter && isPlaying ? 'Pause video' : 'Play video'}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!isCenter) {
                        setActiveIndex(idx);
                        setIsPlaying(true);
                      } else {
                        setIsPlaying((p) => !p);
                      }
                    }}
                  >
                    {isCenter && isPlaying ? '❚❚' : '▶'}
                  </button>

                  <div className={styles.cardHud}>
                    <div className={styles.hudTop}>
                      <span className={styles.timeLabel}>
                        {formatTime(timing.current)} / {formatTime(timing.duration)}
                      </span>

                      {isCenter && (
                        <div className={styles.hoverControls}>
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

                    <div className={styles.progressTrack} aria-hidden="true">
                      <span
                        className={styles.progressFill}
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <button
          type="button"
          className={`${styles.navCircle} ${styles.navNext}`}
          onClick={goNext}
          aria-label="Next video"
        >
          ›
        </button>
      </div>

      {/* Video Counter & Active Reel Caption */}
      <div className={styles.bottomSection} data-aivid-reveal>
        <div className={styles.counterRow}>
          <span className={styles.counterLine} aria-hidden="true" />
          <div className={styles.counterText}>
            {String(activeIndex + 1).padStart(2, '0')} <span>/ {String(total).padStart(2, '0')}</span>
          </div>
          <span className={styles.counterLine} aria-hidden="true" />
        </div>

        <div className={styles.cardMeta}>
          <h2 className={styles.cardTitle}>{activeVideo.title}</h2>
          <p className={styles.cardDesc}>{activeVideo.description}</p>
        </div>
      </div>

      {/* Minimal Scroll Indicator at Bottom-Left */}
      <button
        type="button"
        className={styles.scrollCueBtn}
        onClick={() => scrollTo(window.innerHeight * 0.92)}
      >
        <span className={styles.scrollLine} aria-hidden="true" />
        <span>SCROLL</span>
      </button>
    </section>
  );
}
