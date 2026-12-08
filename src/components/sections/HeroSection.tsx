'use client';

import { useEffect, useRef, useState } from 'react';
import { ensureGsapRegistered, gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useSmoothScroll } from '@/components/ui/SmoothScroll';
import { profileData } from '@/data/profile';
import styles from './HeroSection.module.scss';

interface HeroVideoItem {
  id: string;
  label: string;
  src: string;
  title: string;
}

const HERO_VIDEOS: HeroVideoItem[] = [
  {
    id: 'reel-01',
    label: '01 / 04',
    src: '/videos/ai/video-02.mp4',
    title: 'AI Motion Reel',
  },
  {
    id: 'reel-02',
    label: '02 / 04',
    src: '/videos/ai/video-01.mp4',
    title: 'Featured AI Generation',
  },
  {
    id: 'reel-03',
    label: '03 / 04',
    src: '/videos/ai/video-03.mp4',
    title: 'AI Visuals Study',
  },
  {
    id: 'reel-04',
    label: '04 / 04',
    src: '/videos/ai/video-04.mp4',
    title: 'AI Storytelling Reel',
  },
];

const MAX_TILT = 7;

export function HeroSection() {
  const { scrollTo } = useSmoothScroll();
  const reducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const galleryRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const rafTiltRef = useRef<number | null>(null);

  // Default featured slot is 1 ("02 / 04" — central card)
  const [featuredIndex, setFeaturedIndex] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);

  // Entrance, independent floating, and scroll-depth transition
  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;
    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      if (copyRef.current) {
        const copyItems = copyRef.current.querySelectorAll<HTMLElement>('[data-hero-copy]');
        gsap.fromTo(
          copyItems,
          { y: 26, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            stagger: 0.1,
            delay: 0.08,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        );
      }

      const slots = galleryRef.current?.querySelectorAll<HTMLElement>('[data-hero-slot]');
      if (slots && slots.length > 0) {
        gsap.fromTo(
          slots,
          { opacity: 0 },
          {
            opacity: 1,
            duration: 0.85,
            stagger: 0.09,
            delay: 0.18,
            ease: 'power3.out',
            clearProps: 'opacity',
          }
        );
      }

      if (galleryRef.current) {
        gsap.to(galleryRef.current, {
          y: -42,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.7,
          },
        });
      }

      // Independent subtle floating motion per card
      const floats = galleryRef.current?.querySelectorAll<HTMLElement>('[data-hero-float]');
      floats?.forEach((el, idx) => {
        gsap.to(el, {
          y: idx % 2 === 0 ? -9 : 9,
          rotationZ: idx % 2 === 0 ? 0.9 : -0.9,
          duration: 3.2 + idx * 0.55,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  // Play only the featured card's video (avoids decoding 4 streams simultaneously)
  useEffect(() => {
    videoRefs.current.forEach((vid, idx) => {
      if (!vid) return;
      if (idx === featuredIndex && isPlaying && !reducedMotion) {
        vid.muted = true;
        if (vid.paused) {
          vid.play().catch(() => {});
        }
      } else {
        vid.pause();
      }
    });
  }, [featuredIndex, isPlaying, reducedMotion]);

  useEffect(() => {
    return () => {
      if (rafTiltRef.current !== null) {
        window.cancelAnimationFrame(rafTiltRef.current);
      }
    };
  }, []);

  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || reducedMotion) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const relX = (e.clientX - rect.left) / rect.width;
    const relY = (e.clientY - rect.top) / rect.height;

    const rotY = (relX - 0.5) * 2 * MAX_TILT;
    const rotX = (0.5 - relY) * 2 * MAX_TILT;
    const px = (0.5 - relX) * 10;
    const py = (0.5 - relY) * 10;

    if (rafTiltRef.current !== null) {
      window.cancelAnimationFrame(rafTiltRef.current);
    }
    rafTiltRef.current = window.requestAnimationFrame(() => {
      card.style.setProperty('--tilt-x', `${rotX.toFixed(2)}deg`);
      card.style.setProperty('--tilt-y', `${rotY.toFixed(2)}deg`);
      card.style.setProperty('--px', `${px.toFixed(1)}px`);
      card.style.setProperty('--py', `${py.toFixed(1)}px`);
    });
  };

  const handleCardPointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    const card = e.currentTarget;
    card.style.setProperty('--tilt-x', '0deg');
    card.style.setProperty('--tilt-y', '0deg');
    card.style.setProperty('--px', '0px');
    card.style.setProperty('--py', '0px');
  };

  const handleCardClick = (idx: number) => {
    if (idx === featuredIndex) {
      setIsPlaying((prev) => !prev);
    } else {
      const targetVid = videoRefs.current[idx];
      if (targetVid && !reducedMotion) {
        targetVid.muted = true;
        targetVid.play().catch(() => {});
      }
      setFeaturedIndex(idx);
      setIsPlaying(true);
    }
  };

  // Map each video index to a visual slot so clicking a side card promotes it to the center slot (slot1)
  const getSlotClass = (idx: number) => {
    const order = [
      (featuredIndex - 1 + HERO_VIDEOS.length) % HERO_VIDEOS.length, // slot0 (left)
      featuredIndex, // slot1 (center featured)
      (featuredIndex + 1) % HERO_VIDEOS.length, // slot2 (upper-right)
      (featuredIndex + 2) % HERO_VIDEOS.length, // slot3 (far-right)
    ];
    const slotPos = order.indexOf(idx);
    if (slotPos === 0) return styles.slot0;
    if (slotPos === 1) return styles.slot1;
    if (slotPos === 2) return styles.slot2;
    return styles.slot3;
  };

  return (
    <section id="hero" ref={sectionRef} className={styles.hero}>
      <div className={styles.atmosphere} aria-hidden="true" />

      {/* Illuminated orbital arcs & architectural lines */}
      <svg
        className={styles.studioSvg}
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="champagneArc" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(232,186,122,0)" />
            <stop offset="48%" stopColor="rgba(243,215,170,0.62)" />
            <stop offset="100%" stopColor="rgba(232,186,122,0)" />
          </linearGradient>
        </defs>

        {/* Subtle vertical architectural lines */}
        <line x1="76" y1="180" x2="76" y2="520" stroke="rgba(244,241,235,0.08)" strokeWidth="1" />
        <line x1="940" y1="90" x2="940" y2="790" stroke="rgba(244,241,235,0.07)" strokeWidth="1" />
        <line x1="1210" y1="120" x2="1210" y2="760" stroke="rgba(244,241,235,0.06)" strokeWidth="1" />

        {/* Sweeping champagne/gold orbital arcs */}
        <path
          d="M 420 820 Q 790 120 1410 190"
          fill="none"
          stroke="url(#champagneArc)"
          strokeWidth="1.4"
        />
        <path
          d="M 560 880 Q 980 420 1420 560"
          fill="none"
          stroke="url(#champagneArc)"
          strokeWidth="1.1"
          opacity="0.7"
        />
      </svg>

      <div className={styles.rockLeft} aria-hidden="true" />
      <div className={styles.rockRight} aria-hidden="true" />

      <div className={styles.mainGrid}>
        {/* Left-Side Editorial Typography */}
        <div ref={copyRef} className={styles.copyCol}>
          <h1 className={styles.headline} data-hero-copy>
            <span className={styles.lineTop}>Designed</span>
            <span className={styles.lineBottom}>
              <span className={styles.wordTo}>to </span>
              <span className={styles.wordStandOut}>Stand Out</span>
            </span>
          </h1>

          <div className={styles.dividerRow} data-hero-copy aria-hidden="true">
            <span className={styles.dividerLine} />
            <span className={styles.dividerStar}>✦</span>
            <span className={styles.dividerLine} />
          </div>

          <p className={styles.lead} data-hero-copy>
            {profileData.tagline}
          </p>
        </div>

        {/* Right-Side Floating Vertical Video Gallery */}
        <div ref={galleryRef} className={styles.galleryStage}>
          <div className={styles.cardsCluster}>
            {HERO_VIDEOS.map((item, idx) => {
              const isFeatured = idx === featuredIndex;
              const playingNow = isFeatured && isPlaying;
              return (
                <div
                  key={item.id}
                  data-hero-slot
                  className={`${styles.cardSlot} ${getSlotClass(idx)}`}
                >
                  <div data-hero-float className={styles.cardFloat}>
                    <div
                      role="button"
                      tabIndex={0}
                      aria-label={
                        isFeatured
                          ? `${playingNow ? 'Pause' : 'Play'} ${item.title}`
                          : `Focus and play ${item.title}`
                      }
                      data-featured={isFeatured}
                      data-playing={playingNow}
                      className={styles.videoCard}
                      onPointerMove={handleCardPointerMove}
                      onPointerLeave={handleCardPointerLeave}
                      onClick={() => handleCardClick(idx)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleCardClick(idx);
                        }
                      }}
                    >
                      <video
                        ref={(el) => {
                          videoRefs.current[idx] = el;
                        }}
                        src={item.src}
                        autoPlay={isFeatured}
                        muted
                        loop
                        playsInline
                        preload="auto"
                        className={styles.videoEl}
                      />

                      <div className={styles.cardShade} aria-hidden="true" />

                      <span className={styles.playBadge} aria-hidden="true">
                        {playingNow ? '❚❚' : '▶'}
                      </span>

                      <div className={styles.cardFooter} aria-hidden="true">
                        <span className={styles.cardIndex}>{item.label}</span>
                        <span className={styles.cardProgress}>
                          <span className={styles.cardProgressFill} />
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Controls */}
      <div className={styles.bottomBar}>
        <button
          type="button"
          className={styles.scrollCueBtn}
          onClick={() => scrollTo('#about', -16)}
        >
          <span className={styles.scrollLine} aria-hidden="true" />
          <span>SCROLL</span>
        </button>

        <div className={styles.exploreCenter}>
          <span className={styles.exploreGlowLine} aria-hidden="true" />
          <button
            type="button"
            className={styles.exploreBtn}
            onClick={() => scrollTo('#about', -16)}
          >
            <span>EXPLORE MORE</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>

        <div className={styles.slideIndicators} aria-label="Select featured video">
          {HERO_VIDEOS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              className={styles.slideDash}
              data-active={idx === featuredIndex}
              aria-label={`Show video ${item.label}`}
              onClick={() => {
                const targetVid = videoRefs.current[idx];
                if (targetVid && !reducedMotion) {
                  targetVid.muted = true;
                  targetVid.play().catch(() => {});
                }
                setFeaturedIndex(idx);
                setIsPlaying(true);
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
