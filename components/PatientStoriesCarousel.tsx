'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Star, Quote, Sparkles, X, ExternalLink, Layers } from 'lucide-react';
import {
  CLINIC_CONSTANTS,
  UI_COPY,
  VERIFIED_REVIEWS,
  type Lang,
} from '@/lib/clinicData';

interface PatientStoriesCarouselProps {
  lang: Lang;
  pure3dMode?: boolean;
}

// Subtle organic editorial offsets for the 2x3 desktop spread
const EDITORIAL_SPREAD_OFFSETS: string[] = [
  'lg:-translate-y-1.5 lg:-rotate-[0.75deg]',
  'lg:translate-y-2 lg:rotate-[0.55deg]',
  'lg:-translate-y-1 lg:rotate-[0.8deg]',
  'lg:translate-y-1.5 lg:rotate-[0.6deg]',
  'lg:-translate-y-2 lg:-rotate-[0.55deg]',
  'lg:translate-y-1 lg:-rotate-[0.75deg]',
];

// Collapsed deck vector offsets so all 6 cards fan out from & retract toward the left-rail deck
const COLLAPSED_VECTORS: { x: number; y: number; rot: number }[] = [
  { x: -42, y: 58, rot: -2.5 },
  { x: -250, y: 58, rot: 1.8 },
  { x: -460, y: 58, rot: -2.2 },
  { x: -42, y: -58, rot: 2.0 },
  { x: -250, y: -58, rot: -1.8 },
  { x: -460, y: -58, rot: 2.4 },
];

function isPointNearRect(
  x: number,
  y: number,
  rect: DOMRect | null,
  pad = 0
): boolean {
  if (!rect) return false;
  return (
    x >= rect.left - pad &&
    x <= rect.right + pad &&
    y >= rect.top - pad &&
    y <= rect.bottom + pad
  );
}

export default function PatientStoriesCarousel({
  lang,
  pure3dMode = false,
}: PatientStoriesCarouselProps) {
  const [mounted, setMounted] = useState(false);
  const [isSpreadOpen, setIsSpreadOpen] = useState(false);

  const deckRef = useRef<HTMLDivElement | null>(null);
  const spreadZoneRef = useRef<HTMLDivElement | null>(null);
  const deckRectSnapshotRef = useRef<DOMRect | null>(null);
  const hasEnteredSpreadZoneRef = useRef(false);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const openedAtRef = useRef<number>(0);

  const t = UI_COPY[lang].stories;
  const featured = VERIFIED_REVIEWS[0]; // Julia — NYC Fly-In Story

  useEffect(() => {
    setMounted(true);
    return () => {
      if (closeTimerRef.current !== null) {
        clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const closeSpreadImmediately = useCallback(() => {
    clearCloseTimer();
    hasEnteredSpreadZoneRef.current = false;
    setIsSpreadOpen(false);
  }, [clearCloseTimer]);

  const scheduleClose = useCallback(
    (delayMs = 180) => {
      if (closeTimerRef.current !== null) return;
      closeTimerRef.current = setTimeout(() => {
        closeTimerRef.current = null;
        hasEnteredSpreadZoneRef.current = false;
        setIsSpreadOpen(false);
      }, delayMs);
    },
    []
  );

  const openSpread = useCallback(() => {
    if (pure3dMode) return;
    clearCloseTimer();
    if (!isSpreadOpen) {
      deckRectSnapshotRef.current =
        deckRef.current?.getBoundingClientRect() ?? null;
      hasEnteredSpreadZoneRef.current = false;
      openedAtRef.current =
        typeof performance !== 'undefined' ? performance.now() : Date.now();
      setIsSpreadOpen(true);
    }
  }, [clearCloseTimer, isSpreadOpen, pure3dMode]);

  useEffect(() => {
    if (pure3dMode && isSpreadOpen) {
      closeSpreadImmediately();
    }
  }, [pure3dMode, isSpreadOpen, closeSpreadImmediately]);

  // Instant collapse on page scroll, desktop wheel scroll, or Escape key
  useEffect(() => {
    if (!isSpreadOpen) return;

    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        closeSpreadImmediately();
      }
    };

    const onWindowScroll = () => {
      closeSpreadImmediately();
    };

    const onDesktopWheel = () => {
      if (
        typeof window !== 'undefined' &&
        window.matchMedia('(hover: hover) and (pointer: fine)').matches
      ) {
        closeSpreadImmediately();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('scroll', onWindowScroll, { passive: true });
    window.addEventListener('wheel', onDesktopWheel, { passive: true });

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('scroll', onWindowScroll);
      window.removeEventListener('wheel', onDesktopWheel);
    };
  }, [isSpreadOpen, closeSpreadImmediately]);

  const handleDeckPointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse') {
      openSpread();
    }
  };

  const handleDeckClick = () => {
    // Handles touch/coarse-pointer tap & keyboard activation cleanly
    if (!isSpreadOpen) {
      openSpread();
    }
  };

  const handleDeckKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (isSpreadOpen) {
        closeSpreadImmediately();
      } else {
        openSpread();
      }
    }
  };

  // Shared interactive zone tracking across the viewport overlay (zero flicker between cards)
  const handleOverlayPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !isSpreadOpen) return;

    const zoneRect = spreadZoneRef.current?.getBoundingClientRect() ?? null;
    const inSpreadZone = isPointNearRect(e.clientX, e.clientY, zoneRect, 22);

    if (inSpreadZone) {
      hasEnteredSpreadZoneRef.current = true;
      clearCloseTimer();
      return;
    }

    // If cursor hasn't entered the spread grid yet and is still over the trigger deck, hold open
    const stillOverTriggerDeck =
      !hasEnteredSpreadZoneRef.current &&
      isPointNearRect(e.clientX, e.clientY, deckRectSnapshotRef.current, 14);

    if (stillOverTriggerDeck) {
      clearCloseTimer();
      return;
    }

    scheduleClose(180);
  };

  const handleOverlayBackdropClick = (
    e: React.MouseEvent<HTMLDivElement>
  ) => {
    const now =
      typeof performance !== 'undefined' ? performance.now() : Date.now();
    // Guard against synthetic tap-through right on opening touch
    if (now - openedAtRef.current < 260) return;

    const zoneEl = spreadZoneRef.current;
    if (zoneEl && !zoneEl.contains(e.target as Node)) {
      closeSpreadImmediately();
    }
  };

  const microPrompt =
    lang === 'en'
      ? 'Hover or Tap to Spread Verified Stories (4.8★)'
      : 'Pase el cursor o toque para desplegar historias (4.8★)';

  const spreadOverlay = mounted
    ? createPortal(
        <div
          aria-hidden={!isSpreadOpen}
          onPointerMove={handleOverlayPointerMove}
          onClick={handleOverlayBackdropClick}
          style={{
            visibility: isSpreadOpen ? 'visible' : 'hidden',
            transition: isSpreadOpen
              ? 'opacity 280ms cubic-bezier(0.22, 1, 0.36, 1), visibility 0s linear 0s'
              : 'opacity 260ms cubic-bezier(0.22, 1, 0.36, 1), visibility 0s linear 320ms',
          }}
          className={`fixed inset-0 z-30 flex items-center justify-center bg-slate-950/30 p-4 backdrop-blur-[2px] sm:p-8 ${
            isSpreadOpen
              ? 'pointer-events-auto opacity-100'
              : 'pointer-events-none opacity-0'
          }`}
        >
          {/* Shared Interactive Spread Zone — Moving Between Any of the 6 Cards Never Closes */}
          <div
            ref={spreadZoneRef}
            onPointerEnter={(e) => {
              if (e.pointerType === 'mouse') {
                hasEnteredSpreadZoneRef.current = true;
                clearCloseTimer();
              }
            }}
            onPointerLeave={(e) => {
              if (e.pointerType === 'mouse') {
                scheduleClose(180);
              }
            }}
            className="max-h-[86vh] w-full max-w-6xl overflow-y-auto px-1 py-2 md:overflow-visible"
          >
            {/* Floating Editorial Spread Header Pill */}
            <div
              style={{
                transitionProperty: 'transform, opacity',
                transitionDuration: isSpreadOpen ? '360ms' : '220ms',
                transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className={`mb-4 flex flex-wrap items-center justify-between gap-2 rounded-full border border-amber-200/35 bg-slate-950/85 px-4 py-2 shadow-2xl backdrop-blur-md ${
                isSpreadOpen
                  ? 'translate-y-0 opacity-100'
                  : 'translate-y-3 opacity-0'
              }`}
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-champagne-400/20 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-champagne-200">
                  <Star className="h-3 w-3 fill-champagne-400 text-champagne-400" />
                  <span>4.8 ★ · 47 Verified Google Reviews</span>
                </span>
                <span className="text-xs font-medium text-slate-200">
                  {lang === 'en'
                    ? 'All 6 Documented Patient Outcomes · Suite 116 South Miami'
                    : 'Las 6 Historias Verificadas · Suite 116 South Miami'}
                </span>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  closeSpreadImmediately();
                }}
                className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-slate-900/90 px-3 py-1 text-[11px] font-semibold text-champagne-200 transition hover:border-amber-200 hover:text-white"
              >
                <span>{lang === 'en' ? 'Collapse Deck' : 'Cerrar'}</span>
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* 2 Rows x 3 Cards Staggered Editorial Spread */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
              {VERIFIED_REVIEWS.map((rev, idx) => {
                const vec = COLLAPSED_VECTORS[idx] ?? COLLAPSED_VECTORS[0];
                const editorialOffset =
                  EDITORIAL_SPREAD_OFFSETS[idx] ?? '';

                return (
                  <div
                    key={rev.name}
                    style={{
                      transform: isSpreadOpen
                        ? 'translate3d(0px, 0px, 0px) scale(1) rotate(0deg)'
                        : `translate3d(${vec.x}px, ${vec.y}px, 0px) scale(0.78) rotate(${vec.rot}deg)`,
                      opacity: isSpreadOpen ? 1 : 0,
                      transitionProperty: 'transform, opacity',
                      transitionDuration: isSpreadOpen ? '420ms' : '280ms',
                      transitionTimingFunction:
                        'cubic-bezier(0.22, 1, 0.36, 1)',
                      transitionDelay: isSpreadOpen
                        ? `${idx * 40}ms`
                        : `${(VERIFIED_REVIEWS.length - 1 - idx) * 18}ms`,
                      willChange: 'transform, opacity',
                    }}
                  >
                    <article
                      className={`group relative flex h-full flex-col justify-between rounded-3xl border border-amber-200/25 bg-slate-950/[0.84] p-5 shadow-[0_24px_56px_rgba(2,6,20,0.55)] backdrop-blur-md transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${editorialOffset} hover:scale-[1.04] lg:hover:translate-y-0 lg:hover:rotate-0`}
                    >
                      {/* Pre-painted Champagne Highlight & Glow Layer (GPU Opacity Only) */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 rounded-[inherit] border border-amber-200/70 bg-slate-950/40 opacity-0 shadow-[0_30px_70px_rgba(2,6,20,0.65),0_0_24px_rgba(234,218,184,0.18)] transition-opacity duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:opacity-100"
                      />

                      <div className="relative z-10">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-0.5 text-champagne-400">
                            {[...Array(5)].map((_, sIdx) => (
                              <Star
                                key={sIdx}
                                className="h-3.5 w-3.5 fill-champagne-400 text-champagne-400"
                              />
                            ))}
                          </div>
                          <span className="rounded-full border border-amber-200/35 bg-amber-200/12 px-2.5 py-0.5 text-[10px] font-semibold text-champagne-100">
                            {lang === 'en' ? rev.tagEn : rev.tagEs}
                          </span>
                        </div>

                        <div className="mt-3.5 flex items-start gap-2.5">
                          <Quote className="mt-0.5 h-4 w-4 shrink-0 text-champagne-400/85" />
                          <p className="text-xs leading-relaxed text-slate-100 sm:text-[13px]">
                            {lang === 'en' ? rev.summaryEn : rev.summaryEs}
                          </p>
                        </div>
                      </div>

                      <div className="relative z-10 mt-4 flex items-center justify-between border-t border-white/12 pt-3">
                        <div>
                          <div className="font-serif text-base font-semibold text-white">
                            {rev.name}
                          </div>
                          <div className="text-[11px] text-champagne-200/90">
                            {lang === 'en' ? rev.procedureEn : rev.procedureEs}
                          </div>
                        </div>

                        <a
                          href={CLINIC_CONSTANTS.googleMapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 rounded-full border border-amber-200/30 bg-slate-900/80 px-2.5 py-1 text-[10px] font-semibold text-champagne-200 transition hover:border-amber-200 hover:text-white"
                        >
                          <span>Google Verified</span>
                          <ExternalLink className="h-2.5 w-2.5" />
                        </a>
                      </div>
                    </article>
                  </div>
                );
              })}
            </div>
          </div>
        </div>,
        document.body
      )
    : null;

  return (
    <>
      {/* Resting Compact Stacked Card Deck in the 35% Left Rail (Zero Height Shift) */}
      <div
        id="patient-stories"
        ref={deckRef}
        role="button"
        tabIndex={0}
        aria-expanded={isSpreadOpen}
        aria-label={microPrompt}
        onPointerEnter={handleDeckPointerEnter}
        onClick={handleDeckClick}
        onKeyDown={handleDeckKeyDown}
        className="group pointer-events-auto relative w-full max-w-[395px] scroll-mt-20 cursor-pointer pb-2.5 focus:outline-none"
      >
        {/* Tilted Stacked Card Edge #2 (Deepest Peek) */}
        <div
          aria-hidden="true"
          style={{
            transitionProperty: 'transform, opacity',
            transitionDuration: '350ms',
            transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className={`pointer-events-none absolute inset-x-3.5 -bottom-0.5 top-3 rounded-3xl border border-amber-200/20 bg-slate-950/45 backdrop-blur-sm ${
            isSpreadOpen
              ? 'translate-x-8 -translate-y-2 rotate-6 scale-95 opacity-0'
              : 'translate-x-2 rotate-[2.4deg] opacity-85 group-hover:translate-x-3 group-hover:rotate-[3.4deg]'
          }`}
        />

        {/* Tilted Stacked Card Edge #1 (Middle Peek) */}
        <div
          aria-hidden="true"
          style={{
            transitionProperty: 'transform, opacity',
            transitionDuration: '350ms',
            transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className={`pointer-events-none absolute inset-x-2 bottom-1 top-1.5 rounded-3xl border border-amber-200/25 bg-slate-950/50 backdrop-blur-sm ${
            isSpreadOpen
              ? 'translate-x-5 -translate-y-1 -rotate-3 scale-95 opacity-0'
              : '-translate-x-1 -rotate-[1.6deg] opacity-90 group-hover:-translate-x-1.5 group-hover:-rotate-[2.4deg]'
          }`}
        />

        {/* Top Resting Featured Card (Julia's NYC Flight Story) */}
        <div
          style={{
            transitionProperty:
              'transform, opacity, background-color, border-color',
            transitionDuration: '350ms',
            transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className={`relative z-10 rounded-3xl border border-amber-200/25 bg-slate-950/55 p-5 shadow-[0_18px_48px_rgba(4,9,20,0.36)] backdrop-blur-md sm:p-6 ${
            isSpreadOpen
              ? 'scale-[0.97] border-amber-200/45 bg-slate-950/70 opacity-35'
              : 'opacity-100 group-hover:border-amber-200/50'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/30 bg-amber-200/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-champagne-200">
              <Star className="h-3 w-3 fill-champagne-400 text-champagne-400" />
              <span>4.8 ★ · 47 Reviews</span>
            </span>

            <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-slate-900/75 px-2.5 py-0.5 text-[10px] font-semibold text-champagne-100">
              <Layers className="h-3 w-3 text-champagne-400" />
              <span>
                {VERIFIED_REVIEWS.length}{' '}
                {lang === 'en' ? 'Cards' : 'Historias'}
              </span>
            </span>
          </div>

          <h3 className="mt-2 font-serif text-xl font-semibold text-white">
            {t.heading}
          </h3>

          {/* Featured Top Deck Card — Julia's NYC Flight Story */}
          <article className="mt-3 rounded-2xl border border-white/12 bg-slate-950/55 p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-0.5 text-champagne-400">
                {[...Array(5)].map((_, sIdx) => (
                  <Star
                    key={sIdx}
                    className="h-3.5 w-3.5 fill-champagne-400 text-champagne-400"
                  />
                ))}
              </div>
              <span className="rounded-full border border-amber-200/30 bg-amber-200/10 px-2.5 py-0.5 text-[10px] font-semibold text-champagne-200">
                {lang === 'en' ? featured.tagEn : featured.tagEs}
              </span>
            </div>

            <div className="mt-3 flex items-start gap-2">
              <Quote className="mt-0.5 h-4 w-4 shrink-0 text-champagne-400/80" />
              <p className="text-xs leading-relaxed text-slate-100">
                {lang === 'en' ? featured.summaryEn : featured.summaryEs}
              </p>
            </div>

            <div className="mt-3.5 flex items-center justify-between border-t border-white/10 pt-2.5">
              <div>
                <div className="text-xs font-semibold text-white">
                  {featured.name}
                </div>
                <div className="text-[11px] text-slate-300">
                  {lang === 'en' ? featured.procedureEn : featured.procedureEs}
                </div>
              </div>
              <span className="text-[10px] font-semibold text-champagne-300">
                +5 More Stories ↗
              </span>
            </div>
          </article>

          {/* Micro-Interaction Cue Pill */}
          <div className="mt-3 flex items-center justify-center gap-1.5 rounded-full border border-amber-200/25 bg-amber-200/10 px-3 py-1.5 text-center text-[10px] font-semibold tracking-wide text-champagne-100 transition group-hover:border-amber-200/55 group-hover:bg-amber-200/20">
            <Sparkles className="h-3 w-3 shrink-0 text-champagne-400" />
            <span>{microPrompt}</span>
          </div>
        </div>
      </div>

      {spreadOverlay}
    </>
  );
}
