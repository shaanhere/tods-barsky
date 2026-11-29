'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Star,
  Quote,
  Sparkles,
  X,
  ExternalLink,
  Layers,
  PenSquare,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import {
  CLINIC_CONSTANTS,
  UI_COPY,
  VERIFIED_REVIEWS,
  type Lang,
} from '@/lib/clinicData';
import { useIsMobile } from '@/hooks/useMobile';

interface PatientStoriesCarouselProps {
  lang: Lang;
  pure3dMode?: boolean;
}

interface PatientReviewItem {
  name: string;
  rating: number;
  tagEn: string;
  tagEs: string;
  procedureEn: string;
  procedureEs: string;
  summaryEn: string;
  summaryEs: string;
  isUserSubmitted?: boolean;
}

const STORAGE_KEY = 'barsky_patient_reviews_v1';

const PROCEDURE_OPTIONS_EN = [
  'Full-Mouth Prosthodontic Rehabilitation',
  'Dental Implants & Custom Crowns',
  'Natural Porcelain Veneers',
  'Gentle Restorative / Cosmetic Care',
  'Specialist Evaluation & Hygiene Care',
];

const PROCEDURE_OPTIONS_ES = [
  'Rehabilitación Prostodóntica Completa',
  'Implantes Dentales y Coronas a Medida',
  'Carillas de Porcelana Natural',
  'Odontología Restaurativa y Estética',
  'Evaluación Especializada e Higiene',
];

// Subtle organic editorial offsets for the 2x3 desktop spread
const EDITORIAL_SPREAD_OFFSETS: string[] = [
  'lg:-translate-y-1.5 lg:-rotate-[0.75deg]',
  'lg:translate-y-2 lg:rotate-[0.55deg]',
  'lg:-translate-y-1 lg:rotate-[0.8deg]',
  'lg:translate-y-1.5 lg:rotate-[0.6deg]',
  'lg:-translate-y-2 lg:-rotate-[0.55deg]',
  'lg:translate-y-1 lg:-rotate-[0.75deg]',
];

// Collapsed deck vector offsets so cards fan out from & retract toward the left-rail deck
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
  const isMobile = useIsMobile();
  const [mounted, setMounted] = useState(false);
  const [isSpreadOpen, setIsSpreadOpen] = useState(false);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [userReviews, setUserReviews] = useState<PatientReviewItem[]>([]);

  // Write-a-Review form state
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [reviewerName, setReviewerName] = useState('');
  const [reviewerTag, setReviewerTag] = useState('');
  const [procedureIdx, setProcedureIdx] = useState<number>(0);
  const [reviewText, setReviewText] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  const deckRef = useRef<HTMLDivElement | null>(null);
  const spreadZoneRef = useRef<HTMLDivElement | null>(null);
  const deckRectSnapshotRef = useRef<DOMRect | null>(null);
  const hasEnteredSpreadZoneRef = useRef(false);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const openedAtRef = useRef<number>(0);

  const t = UI_COPY[lang].stories;

  useEffect(() => {
    setMounted(true);
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setUserReviews(parsed);
        }
      }
    } catch {
      // Ignore storage access errors
    }

    const onOpenReviewModal = () => {
      setIsSpreadOpen(false);
      setReviewSubmitted(false);
      setFormError(null);
      setReviewModalOpen(true);
    };
    window.addEventListener('open-barsky-review-modal', onOpenReviewModal);

    return () => {
      window.removeEventListener('open-barsky-review-modal', onOpenReviewModal);
      if (closeTimerRef.current !== null) {
        clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  const allReviews: PatientReviewItem[] = useMemo(() => {
    const base: PatientReviewItem[] = VERIFIED_REVIEWS.map((r) => ({
      ...r,
      rating: 5,
    }));
    return [...userReviews, ...base];
  }, [userReviews]);

  const featured = allReviews[0];
  const totalReviewCount = CLINIC_CONSTANTS.reviewCount + userReviews.length;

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

  const scheduleClose = useCallback((delayMs = 180) => {
    if (closeTimerRef.current !== null) return;
    closeTimerRef.current = setTimeout(() => {
      closeTimerRef.current = null;
      hasEnteredSpreadZoneRef.current = false;
      setIsSpreadOpen(false);
    }, delayMs);
  }, []);

  const openSpread = useCallback(() => {
    if (pure3dMode || reviewModalOpen) return;
    clearCloseTimer();
    if (!isSpreadOpen) {
      deckRectSnapshotRef.current =
        deckRef.current?.getBoundingClientRect() ?? null;
      hasEnteredSpreadZoneRef.current = false;
      openedAtRef.current =
        typeof performance !== 'undefined' ? performance.now() : Date.now();
      setIsSpreadOpen(true);
    }
  }, [clearCloseTimer, isSpreadOpen, pure3dMode, reviewModalOpen]);

  const openWriteReviewModal = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    closeSpreadImmediately();
    setReviewSubmitted(false);
    setFormError(null);
    setReviewModalOpen(true);
  };

  useEffect(() => {
    if (pure3dMode && isSpreadOpen) {
      closeSpreadImmediately();
    }
  }, [pure3dMode, isSpreadOpen, closeSpreadImmediately]);

  // Close review modal on Escape
  useEffect(() => {
    if (!reviewModalOpen) return;
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        setReviewModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [reviewModalOpen]);

  // Instant collapse on desktop scroll/wheel or Escape key; on mobile sheet keep scrollable without closing on scroll
  useEffect(() => {
    if (!isSpreadOpen) return;

    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        closeSpreadImmediately();
      }
    };

    window.addEventListener('keydown', onKeyDown);

    if (isMobile) {
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        window.removeEventListener('keydown', onKeyDown);
        document.body.style.overflow = prevOverflow;
      };
    }

    const onWindowScroll = () => {
      closeSpreadImmediately();
    };

    const onDesktopWheel = () => {
      if (
        typeof window !== 'undefined' &&
        window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
        allReviews.length <= 6
      ) {
        closeSpreadImmediately();
      }
    };

    window.addEventListener('scroll', onWindowScroll, { passive: true });
    window.addEventListener('wheel', onDesktopWheel, { passive: true });

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('scroll', onWindowScroll);
      window.removeEventListener('wheel', onDesktopWheel);
    };
  }, [isSpreadOpen, isMobile, closeSpreadImmediately, allReviews.length]);

  const handleDeckPointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse') {
      openSpread();
    }
  };

  const handleDeckClick = () => {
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

  const handleOverlayPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !isSpreadOpen) return;

    const zoneRect = spreadZoneRef.current?.getBoundingClientRect() ?? null;
    const inSpreadZone = isPointNearRect(e.clientX, e.clientY, zoneRect, 22);

    if (inSpreadZone) {
      hasEnteredSpreadZoneRef.current = true;
      clearCloseTimer();
      return;
    }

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
    if (now - openedAtRef.current < 260) return;

    const zoneEl = spreadZoneRef.current;
    if (zoneEl && !zoneEl.contains(e.target as Node)) {
      closeSpreadImmediately();
    }
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = reviewerName.trim();
    const cleanText = reviewText.trim();

    if (cleanName.length < 2) {
      setFormError(
        lang === 'en'
          ? 'Please enter your name.'
          : 'Por favor ingrese su nombre.'
      );
      return;
    }
    if (cleanText.length < 12) {
      setFormError(
        lang === 'en'
          ? 'Please share a short note about your visit (at least 12 characters).'
          : 'Por favor comparta brevemente su experiencia (mínimo 12 caracteres).'
      );
      return;
    }

    const customTag = reviewerTag.trim();
    const newItem: PatientReviewItem = {
      name: cleanName,
      rating,
      tagEn: customTag || 'Recent Suite 116 Patient',
      tagEs: customTag || 'Paciente Reciente Suite 116',
      procedureEn:
        PROCEDURE_OPTIONS_EN[procedureIdx] ?? PROCEDURE_OPTIONS_EN[0],
      procedureEs:
        PROCEDURE_OPTIONS_ES[procedureIdx] ?? PROCEDURE_OPTIONS_ES[0],
      summaryEn: cleanText,
      summaryEs: cleanText,
      isUserSubmitted: true,
    };

    const updated = [newItem, ...userReviews];
    setUserReviews(updated);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage quota errors
    }

    setFormError(null);
    setReviewSubmitted(true);
  };

  const resetReviewForm = () => {
    setRating(5);
    setReviewerName('');
    setReviewerTag('');
    setProcedureIdx(0);
    setReviewText('');
    setFormError(null);
    setReviewSubmitted(false);
  };

  const microPrompt =
    lang === 'en'
      ? 'Hover or Tap to Spread Verified Stories (4.8★)'
      : 'Pase el cursor o toque para desplegar historias (4.8★)';

  const spreadOverlay = mounted
    ? isMobile
      ? isSpreadOpen
        ? createPortal(
            <div
              data-lenis-prevent=""
              role="dialog"
              aria-modal="true"
              aria-label={t.heading}
              className="pointer-events-auto fixed inset-0 z-[60] overflow-y-auto bg-slate-950/95 px-4 pb-20 pt-16"
            >
              {/* Fixed Top-Right Close × Button so dismissal is always 1 tap away */}
              <button
                type="button"
                onClick={closeSpreadImmediately}
                aria-label={lang === 'en' ? 'Close reviews' : 'Cerrar reseñas'}
                className="fixed right-4 top-4 z-[62] inline-flex select-none items-center gap-1 rounded-full border border-amber-200/45 bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xl"
              >
                <span>{lang === 'en' ? 'Close' : 'Cerrar'}</span>
                <X className="h-4 w-4 text-champagne-300" />
              </button>

              <div className="mx-auto max-w-lg space-y-4">
                <div className="rounded-2xl border border-amber-200/30 bg-slate-900/95 p-4">
                  <span className="inline-flex items-center gap-1 rounded-full bg-champagne-400/20 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-champagne-200">
                    <Star className="h-3 w-3 fill-champagne-400 text-champagne-400" />
                    <span>4.8 ★ · {totalReviewCount} Verified Reviews</span>
                  </span>
                  <h3 className="mt-2 font-serif text-2xl font-semibold text-white">
                    {t.heading}
                  </h3>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={openWriteReviewModal}
                      className="inline-flex flex-1 select-none items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-champagne-300 via-champagne-400 to-champagne-500 px-3.5 py-2 text-xs font-semibold text-slate-950 shadow-md"
                    >
                      <PenSquare className="h-3.5 w-3.5" />
                      <span>
                        {lang === 'en' ? 'Write a Review' : 'Escribir Reseña'}
                      </span>
                    </button>
                    <a
                      href={CLINIC_CONSTANTS.googleAllReviewsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex select-none items-center gap-1 rounded-full border border-amber-200/35 bg-slate-950 px-3.5 py-2 text-xs font-semibold text-champagne-100"
                    >
                      <span>
                        {lang === 'en' ? 'Google Reviews' : 'Google'}
                      </span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>

                <div className="space-y-3">
                  {allReviews.map((rev, idx) => (
                    <article
                      key={`mob-${rev.name}-${idx}`}
                      className="rounded-2xl border border-amber-200/25 bg-slate-900/95 p-4 shadow-lg"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-0.5 text-champagne-400">
                          {[...Array(5)].map((_, sIdx) => (
                            <Star
                              key={sIdx}
                              className={`h-3.5 w-3.5 ${
                                sIdx < rev.rating
                                  ? 'fill-champagne-400 text-champagne-400'
                                  : 'text-slate-600'
                              }`}
                            />
                          ))}
                        </div>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                            rev.isUserSubmitted
                              ? 'border-emerald-300/45 bg-emerald-400/15 text-emerald-200'
                              : 'border-amber-200/35 bg-amber-200/12 text-champagne-100'
                          }`}
                        >
                          {lang === 'en' ? rev.tagEn : rev.tagEs}
                        </span>
                      </div>

                      <div className="mt-3 flex items-start gap-2">
                        <Quote className="mt-0.5 h-4 w-4 shrink-0 text-champagne-400/85" />
                        <p className="text-xs leading-relaxed text-slate-100">
                          {lang === 'en' ? rev.summaryEn : rev.summaryEs}
                        </p>
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5">
                        <div>
                          <div className="font-serif text-base font-semibold text-white">
                            {rev.name}
                          </div>
                          <div className="text-[11px] text-champagne-200/90">
                            {lang === 'en' ? rev.procedureEn : rev.procedureEs}
                          </div>
                        </div>
                        {rev.isUserSubmitted ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300/35 bg-emerald-950/60 px-2.5 py-1 text-[10px] font-semibold text-emerald-200">
                            <CheckCircle2 className="h-2.5 w-2.5" />
                            <span>
                              {lang === 'en' ? 'Posted' : 'Publicada'}
                            </span>
                          </span>
                        ) : (
                          <a
                            href={CLINIC_CONSTANTS.googleMapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-full border border-amber-200/30 bg-slate-950 px-2.5 py-1 text-[10px] font-semibold text-champagne-200"
                          >
                            <span>Google Verified</span>
                            <ExternalLink className="h-2.5 w-2.5" />
                          </a>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </div>,
            document.body
          )
        : null
      : createPortal(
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
          {/* Shared Interactive Spread Zone */}
          <div
            ref={spreadZoneRef}
            data-lenis-prevent={allReviews.length > 6 ? '' : undefined}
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
            className={`max-h-[86vh] w-full max-w-6xl overflow-y-auto px-1 py-2 ${
              allReviews.length > 6 ? '' : 'md:overflow-visible'
            }`}
          >
            {/* Floating Editorial Spread Header Pill with Write a Review + Google Reviews CTAs */}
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
                  <span>4.8 ★ · {totalReviewCount} Verified Reviews</span>
                </span>
                <span className="hidden text-xs font-medium text-slate-200 md:inline">
                  {lang === 'en'
                    ? 'Suite 116 Patient Outcomes · South Miami'
                    : 'Historias de Pacientes · Suite 116 South Miami'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={openWriteReviewModal}
                  className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-champagne-300 via-champagne-400 to-champagne-500 px-3.5 py-1 text-[11px] font-semibold text-slate-950 shadow-md transition hover:brightness-110"
                >
                  <PenSquare className="h-3 w-3" />
                  <span>
                    {lang === 'en' ? 'Write a Review' : 'Escribir Reseña'}
                  </span>
                </button>

                <a
                  href={CLINIC_CONSTANTS.googleAllReviewsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 rounded-full border border-amber-200/35 bg-slate-900/90 px-3 py-1 text-[11px] font-semibold text-champagne-100 transition hover:border-amber-200 hover:text-white"
                >
                  <span>
                    {lang === 'en' ? 'All Google Reviews' : 'Reseñas Google'}
                  </span>
                  <ExternalLink className="h-3 w-3" />
                </a>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    closeSpreadImmediately();
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-slate-900/90 px-3 py-1 text-[11px] font-semibold text-champagne-200 transition hover:border-amber-200 hover:text-white"
                >
                  <span>{lang === 'en' ? 'Collapse' : 'Cerrar'}</span>
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Staggered Editorial Spread Grid */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
              {allReviews.map((rev, idx) => {
                const vec =
                  COLLAPSED_VECTORS[idx % COLLAPSED_VECTORS.length] ??
                  COLLAPSED_VECTORS[0];
                const editorialOffset =
                  EDITORIAL_SPREAD_OFFSETS[
                    idx % EDITORIAL_SPREAD_OFFSETS.length
                  ] ?? '';

                return (
                  <div
                    key={`${rev.name}-${idx}`}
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
                        ? `${Math.min(idx, 6) * 40}ms`
                        : `${Math.max(0, 5 - idx) * 18}ms`,
                      willChange: 'transform, opacity',
                    }}
                  >
                    <article
                      className={`group relative flex h-full flex-col justify-between rounded-3xl border border-amber-200/25 bg-slate-950/[0.84] p-5 shadow-[0_24px_56px_rgba(2,6,20,0.55)] backdrop-blur-md transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${editorialOffset} hover:scale-[1.04] lg:hover:translate-y-0 lg:hover:rotate-0`}
                    >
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
                                className={`h-3.5 w-3.5 ${
                                  sIdx < rev.rating
                                    ? 'fill-champagne-400 text-champagne-400'
                                    : 'text-slate-600'
                                }`}
                              />
                            ))}
                          </div>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                              rev.isUserSubmitted
                                ? 'border-emerald-300/45 bg-emerald-400/15 text-emerald-200'
                                : 'border-amber-200/35 bg-amber-200/12 text-champagne-100'
                            }`}
                          >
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

                        {rev.isUserSubmitted ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300/35 bg-emerald-950/60 px-2.5 py-1 text-[10px] font-semibold text-emerald-200">
                            <CheckCircle2 className="h-2.5 w-2.5" />
                            <span>
                              {lang === 'en' ? 'Posted on Site' : 'Publicada'}
                            </span>
                          </span>
                        ) : (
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
                        )}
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

  const writeReviewModal =
    mounted && reviewModalOpen
      ? createPortal(
          <div
            data-lenis-prevent=""
            className="pointer-events-auto fixed inset-0 z-[75] flex items-center justify-center bg-slate-950/90 p-4 md:bg-slate-950/75 md:backdrop-blur-md"
            onClick={() => setReviewModalOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label={
              lang === 'en' ? 'Write a Patient Review' : 'Escribir una Reseña'
            }
          >
            <div
              className="luxury-glass w-full max-w-lg overflow-hidden rounded-3xl p-5 shadow-2xl sm:p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3 border-b border-white/12 pb-3.5">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-champagne-300">
                    <PenSquare className="h-3.5 w-3.5 text-champagne-400" />
                    <span>
                      {lang === 'en'
                        ? 'Suite 116 · Patient Experience'
                        : 'Suite 116 · Experiencia del Paciente'}
                    </span>
                  </span>
                  <h3 className="mt-0.5 font-serif text-2xl font-semibold text-white">
                    {lang === 'en'
                      ? 'Write a Patient Review'
                      : 'Escribir una Reseña'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setReviewModalOpen(false)}
                  aria-label="Close review modal"
                  className="rounded-full border border-white/15 bg-slate-900/80 p-2 text-slate-200 transition hover:border-amber-200 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {reviewSubmitted ? (
                <div className="mt-4 space-y-4">
                  <div className="rounded-2xl border border-emerald-400/35 bg-emerald-950/45 p-4 text-slate-100">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                      <h4 className="font-serif text-xl font-semibold text-white">
                        {lang === 'en'
                          ? 'Thank You for Sharing Your Story!'
                          : '¡Gracias por Compartir su Experiencia!'}
                      </h4>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
                      {lang === 'en'
                        ? 'Your review is now featured on our Patient Stories wall. Would you also like to post it on Dr. Barsky’s official Google profile to help future patients?'
                        : 'Su reseña ya aparece en nuestras historias de pacientes. ¿Desea compartirla también en el perfil oficial de Google del Dr. Barsky?'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <a
                      href={CLINIC_CONSTANTS.googleWriteReviewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-champagne-300 via-champagne-400 to-champagne-500 px-4 py-2.5 text-xs font-semibold text-slate-950 shadow-md transition hover:brightness-110"
                    >
                      <span>
                        {lang === 'en'
                          ? 'Also Post on Google Reviews ↗'
                          : 'Publicar en Google Reviews ↗'}
                      </span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>

                    <button
                      type="button"
                      onClick={() => {
                        resetReviewForm();
                        setReviewModalOpen(false);
                        openSpread();
                      }}
                      className="rounded-full border border-amber-200/40 bg-slate-900/80 px-4 py-2.5 text-xs font-semibold text-champagne-100 hover:border-amber-200 hover:text-white"
                    >
                      {lang === 'en' ? 'View All Stories' : 'Ver Historias'}
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleReviewSubmit}
                  noValidate
                  className="mt-4 space-y-3"
                >
                  {/* Interactive 5-Star Selector + Direct Google Shortcut */}
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-200/20 bg-slate-950/55 px-3.5 py-2.5">
                    <div>
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-300">
                        {lang === 'en' ? 'Your Rating' : 'Su Calificación'}
                      </div>
                      <div className="mt-1 flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((starVal) => {
                          const active = (hoverRating || rating) >= starVal;
                          return (
                            <button
                              key={starVal}
                              type="button"
                              onMouseEnter={() => setHoverRating(starVal)}
                              onMouseLeave={() => setHoverRating(0)}
                              onClick={() => setRating(starVal)}
                              aria-label={`${starVal} stars`}
                              className="p-0.5 transition-transform hover:scale-110"
                            >
                              <Star
                                className={`h-5 w-5 ${
                                  active
                                    ? 'fill-champagne-400 text-champagne-400'
                                    : 'text-slate-600'
                                }`}
                              />
                            </button>
                          );
                        })}
                        <span className="ml-1.5 text-xs font-semibold text-champagne-200">
                          {rating}.0 ★
                        </span>
                      </div>
                    </div>

                    <a
                      href={CLINIC_CONSTANTS.googleWriteReviewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-amber-200/35 bg-amber-200/10 px-3 py-1.5 text-[11px] font-semibold text-champagne-100 transition hover:border-amber-200 hover:bg-amber-200/20"
                    >
                      <span>
                        {lang === 'en'
                          ? 'Review on Google ↗'
                          : 'Reseñar en Google ↗'}
                      </span>
                    </a>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="review-patient-name"
                        className="block text-[10px] font-semibold uppercase tracking-wider text-slate-200"
                      >
                        {lang === 'en' ? 'Your Name *' : 'Su Nombre *'}
                      </label>
                      <input
                        id="review-patient-name"
                        type="text"
                        value={reviewerName}
                        onChange={(e) => setReviewerName(e.target.value)}
                        placeholder={
                          lang === 'en' ? 'e.g. Sarah M.' : 'Ej. María G.'
                        }
                        className="mt-1 h-9 w-full rounded-xl border border-white/15 bg-slate-950/70 px-3 text-xs text-white placeholder-slate-400 focus:border-amber-200 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="review-patient-tag"
                        className="block text-[10px] font-semibold uppercase tracking-wider text-slate-200"
                      >
                        {lang === 'en'
                          ? 'City or Highlight (Optional)'
                          : 'Ciudad o Detalle (Opcional)'}
                      </label>
                      <input
                        id="review-patient-tag"
                        type="text"
                        value={reviewerTag}
                        onChange={(e) => setReviewerTag(e.target.value)}
                        placeholder={
                          lang === 'en'
                            ? 'e.g. Coral Gables · Pain-Free Visit'
                            : 'Ej. Miami · Atención Excelente'
                        }
                        className="mt-1 h-9 w-full rounded-xl border border-white/15 bg-slate-950/70 px-3 text-xs text-white placeholder-slate-400 focus:border-amber-200 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="review-procedure"
                      className="block text-[10px] font-semibold uppercase tracking-wider text-slate-200"
                    >
                      {lang === 'en'
                        ? 'Treatment / Care Received'
                        : 'Tratamiento Recibido'}
                    </label>
                    <select
                      id="review-procedure"
                      value={procedureIdx}
                      onChange={(e) => setProcedureIdx(Number(e.target.value))}
                      className="mt-1 h-9 w-full rounded-xl border border-white/15 bg-slate-950/80 px-3 text-xs text-white focus:border-amber-200 focus:outline-none"
                    >
                      {(lang === 'en'
                        ? PROCEDURE_OPTIONS_EN
                        : PROCEDURE_OPTIONS_ES
                      ).map((opt, idx) => (
                        <option key={opt} value={idx} className="bg-slate-900">
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="review-message"
                      className="block text-[10px] font-semibold uppercase tracking-wider text-slate-200"
                    >
                      {lang === 'en'
                        ? 'Your Experience with Dr. Barsky, Dr. Abril & Team *'
                        : 'Su Experiencia con el Equipo *'}
                    </label>
                    <textarea
                      id="review-message"
                      rows={3}
                      value={reviewText}
                      onChange={(e) => setReviewText(e.target.value)}
                      placeholder={
                        lang === 'en'
                          ? 'Share how your consultation, treatment comfort, or final smile turned out...'
                          : 'Cuéntenos cómo fue su consulta, comodidad y resultado...'
                      }
                      className="mt-1 w-full rounded-xl border border-white/15 bg-slate-950/70 p-3 text-xs leading-relaxed text-white placeholder-slate-400 focus:border-amber-200 focus:outline-none"
                    />
                  </div>

                  {formError && (
                    <p className="flex items-center gap-1.5 text-xs text-rose-300">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      <span>{formError}</span>
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setReviewModalOpen(false)}
                      className="rounded-full border border-white/15 bg-slate-900/75 px-4 py-2 text-xs font-semibold text-slate-200 hover:border-white/35 hover:text-white"
                    >
                      {lang === 'en' ? 'Cancel' : 'Cancelar'}
                    </button>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-champagne-300 via-champagne-400 to-champagne-500 px-5 py-2 text-xs font-semibold text-slate-950 shadow-lg transition hover:brightness-110"
                    >
                      <PenSquare className="h-3.5 w-3.5" />
                      <span>
                        {lang === 'en'
                          ? 'Submit Review on Website'
                          : 'Publicar Reseña en el Sitio'}
                      </span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      {/* Resting Compact Stacked Card Deck in the 35% Left Rail */}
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
        className="group pointer-events-auto relative mx-auto w-[92vw] max-w-full cursor-pointer select-none scroll-mt-20 pb-2.5 focus:outline-none md:mx-0 md:w-full md:max-w-[395px]"
      >
        {/* Tilted Stacked Card Edge #2 */}
        <div
          aria-hidden="true"
          style={{
            transitionProperty: 'transform, opacity',
            transitionDuration: '350ms',
            transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className={`pointer-events-none absolute inset-x-3.5 -bottom-0.5 top-3 rounded-3xl border border-amber-200/20 bg-slate-950/75 md:bg-slate-950/45 md:backdrop-blur-sm ${
            isSpreadOpen
              ? 'translate-x-8 -translate-y-2 rotate-6 scale-95 opacity-0'
              : 'translate-x-2 rotate-[2.4deg] opacity-85 group-hover:translate-x-3 group-hover:rotate-[3.4deg]'
          }`}
        />

        {/* Tilted Stacked Card Edge #1 */}
        <div
          aria-hidden="true"
          style={{
            transitionProperty: 'transform, opacity',
            transitionDuration: '350ms',
            transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className={`pointer-events-none absolute inset-x-2 bottom-1 top-1.5 rounded-3xl border border-amber-200/25 bg-slate-950/80 md:bg-slate-950/50 md:backdrop-blur-sm ${
            isSpreadOpen
              ? 'translate-x-5 -translate-y-1 -rotate-3 scale-95 opacity-0'
              : '-translate-x-1 -rotate-[1.6deg] opacity-90 group-hover:-translate-x-1.5 group-hover:-rotate-[2.4deg]'
          }`}
        />

        {/* Top Resting Featured Card */}
        <div
          style={{
            transitionProperty:
              'transform, opacity, background-color, border-color',
            transitionDuration: '350ms',
            transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className={`relative z-10 rounded-3xl border border-amber-200/25 bg-slate-950/88 p-4 shadow-[0_18px_48px_rgba(4,9,20,0.36)] md:bg-slate-950/55 md:p-6 md:backdrop-blur-md ${
            isSpreadOpen
              ? 'scale-[0.97] border-amber-200/45 bg-slate-950/70 opacity-35'
              : 'opacity-100 group-hover:border-amber-200/50'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/30 bg-amber-200/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-champagne-200">
              <Star className="h-3 w-3 fill-champagne-400 text-champagne-400" />
              <span>4.8 ★ · {totalReviewCount} Reviews</span>
            </span>

            <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-slate-900/75 px-2.5 py-0.5 text-[10px] font-semibold text-champagne-100">
              <Layers className="h-3 w-3 text-champagne-400" />
              <span>
                {allReviews.length} {lang === 'en' ? 'Cards' : 'Historias'}
              </span>
            </span>
          </div>

          <h3 className="mt-2 font-serif text-xl font-semibold text-white">
            {t.heading}
          </h3>

          {/* Featured Top Deck Card */}
          <article className="mt-3 rounded-2xl border border-white/12 bg-slate-950/55 p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-0.5 text-champagne-400">
                {[...Array(5)].map((_, sIdx) => (
                  <Star
                    key={sIdx}
                    className={`h-3.5 w-3.5 ${
                      sIdx < featured.rating
                        ? 'fill-champagne-400 text-champagne-400'
                        : 'text-slate-600'
                    }`}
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
                +{allReviews.length - 1} More Stories ↗
              </span>
            </div>
          </article>

          {/* Direct Write a Review + Google Review Actions right on the card */}
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={openWriteReviewModal}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-champagne-300 via-champagne-400 to-champagne-500 px-3 py-1.5 text-[11px] font-semibold text-slate-950 shadow-md transition hover:brightness-110"
            >
              <PenSquare className="h-3 w-3" />
              <span>
                {lang === 'en' ? 'Write a Review' : 'Escribir Reseña'}
              </span>
            </button>

            <a
              href={CLINIC_CONSTANTS.googleWriteReviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center justify-center gap-1 rounded-full border border-amber-200/35 bg-slate-950/75 px-3 py-1.5 text-[11px] font-semibold text-champagne-100 transition hover:border-amber-200 hover:text-white"
            >
              <span>{lang === 'en' ? 'Google Review' : 'Reseña Google'}</span>
              <ExternalLink className="h-2.5 w-2.5" />
            </a>
          </div>

          {/* Micro-Interaction Cue Pill */}
          <div className="mt-2.5 flex items-center justify-center gap-1.5 rounded-full border border-amber-200/25 bg-amber-200/10 px-3 py-1 text-center text-[10px] font-semibold tracking-wide text-champagne-100 transition group-hover:border-amber-200/55 group-hover:bg-amber-200/20">
            <Sparkles className="h-3 w-3 shrink-0 text-champagne-400" />
            <span>{microPrompt}</span>
          </div>
        </div>
      </div>

      {spreadOverlay}
      {writeReviewModal}
    </>
  );
}
