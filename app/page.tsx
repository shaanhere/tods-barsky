'use client';

import React, { Suspense, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { useIsMobile } from '@/hooks/useMobile';
import {
  Star,
  Compass,
  CalendarCheck,
  CheckCircle2,
  Play,
  ListVideo,
  X,
} from 'lucide-react';

import Preloader from '@/components/Preloader';
import Navbar from '@/components/Navbar';
import TourDock from '@/components/TourDock';
import FocusHudCard from '@/components/FocusHudCard';
import CaseSimulatorSection from '@/components/CaseSimulatorSection';
import DoctorsTeamSection from '@/components/DoctorsTeamSection';
import TransparencySection from '@/components/TransparencySection';
import PatientStoriesCarousel from '@/components/PatientStoriesCarousel';
import BookingMapFooter from '@/components/BookingMapFooter';
import VideoModal, { VideoLibraryDrawer } from '@/components/VideoModal';
import {
  ARCHITECTURAL_HOTSPOTS,
  UI_COPY,
  type CameraZoneId,
  type Lang,
  type SpecialtyId,
} from '@/lib/clinicData';

const ClinicScene3D = dynamic(() => import('@/components/ClinicScene3D'), {
  ssr: false,
});

export default function HomePage() {
  const isMobile = useIsMobile();
  const [lang, setLang] = useState<Lang>('en');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeZoneOverride, setActiveZoneOverride] =
    useState<CameraZoneId | null>(null);
  const [activeSpecialty, setActiveSpecialty] =
    useState<SpecialtyId>('full-mouth');
  const [isCaseLabFocused, setIsCaseLabFocused] = useState(false);
  const [pure3dMode, setPure3dMode] = useState(false);
  const [is3dZoomed, setIs3dZoomed] = useState(false);
  const [zoneRequestTick, setZoneRequestTick] = useState(0);
  const [preselectedInterest, setPreselectedInterest] = useState<string | null>(
    null
  );

  // Fixed screen-space toast state for 3D architectural hotspots + lazy YouTube video modals
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(null);
  const [activeYoutubeId, setActiveYoutubeId] = useState<string | null>(null);
  const [videoDrawerOpen, setVideoDrawerOpen] = useState(false);

  const lenisRef = useRef<Lenis | null>(null);
  const mainRef = useRef<HTMLDivElement | null>(null);
  const programmaticScrollUntilRef = useRef<number>(0);

  // Escape unzooms first, then exits Pure 3D Tour
  useEffect(() => {
    if (!pure3dMode && !is3dZoomed) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !activeYoutubeId && !videoDrawerOpen) {
        if (is3dZoomed) {
          setIs3dZoomed(false);
        } else if (pure3dMode) {
          setPure3dMode(false);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pure3dMode, is3dZoomed, activeYoutubeId, videoDrawerOpen]);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    // Disable Lenis smooth-scroll hijacking on touch/mobile so phones keep native 60fps momentum scrolling
    const isTouchDevice =
      window.matchMedia('(pointer: coarse)').matches ||
      window.innerWidth < 768;

    let lenis: Lenis | null = null;
    let tickerCallback: ((time: number) => void) | null = null;
    let onNativeScroll: (() => void) | null = null;

    const handleUserScrollState = () => {
      const now =
        typeof performance !== 'undefined' ? performance.now() : Date.now();
      if (now < programmaticScrollUntilRef.current) return;
      setActiveZoneOverride((prev) => (prev !== null ? null : prev));
      setActiveHotspotId((prev) => (prev !== null ? null : prev));
    };

    if (!isTouchDevice) {
      lenis = new Lenis({
        duration: 1.15,
        smoothWheel: true,
      });
      lenisRef.current = lenis;

      lenis.on('scroll', () => {
        ScrollTrigger.update();
        handleUserScrollState();
      });

      tickerCallback = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(tickerCallback);
      gsap.ticker.lagSmoothing(0);
    } else {
      lenisRef.current = null;
      onNativeScroll = () => {
        handleUserScrollState();
      };
      window.addEventListener('scroll', onNativeScroll, { passive: true });
    }

    const rootTrigger = ScrollTrigger.create({
      trigger: mainRef.current,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        setScrollProgress(self.progress);
      },
    });

    const caseLabTrigger = ScrollTrigger.create({
      trigger: '#case-lab',
      start: 'top 72%',
      end: 'bottom 28%',
      onToggle: (self) => {
        setIsCaseLabFocused(self.isActive);
      },
    });

    return () => {
      rootTrigger.kill();
      caseLabTrigger.kill();
      if (tickerCallback) {
        gsap.ticker.remove(tickerCallback);
      }
      if (lenis) {
        lenis.destroy();
      }
      if (onNativeScroll) {
        window.removeEventListener('scroll', onNativeScroll);
      }
    };
  }, []);

  const scrollToSection = (sectionId: string) => {
    setPure3dMode(false);
    setActiveZoneOverride(null);
    setActiveHotspotId(null);
    const el = document.getElementById(sectionId);
    if (!el) return;
    if (lenisRef.current) {
      // Sections carry scroll-mt-20 (80px), which Lenis natively applies
      lenisRef.current.scrollTo(el, { offset: 0 });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleDockSelectZone = (zone: CameraZoneId) => {
    setActiveHotspotId(null);
    setIs3dZoomed(false);
    setActiveZoneOverride(zone);
    setZoneRequestTick((t) => t + 1);

    // Sync scroll position smoothly with the selected room so subsequent scrolling continues seamlessly!
    const zoneSectionMap: Record<CameraZoneId, string> = {
      reception: 'hero',
      suite: 'case-lab',
      lab: 'doctors-team',
      consultation: 'consultation',
    };
    const el = document.getElementById(zoneSectionMap[zone]);
    if (!el) return;
    const now =
      typeof performance !== 'undefined' ? performance.now() : Date.now();
    programmaticScrollUntilRef.current = now + 1350;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: 0 });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleTogglePure3d = () => {
    setIs3dZoomed(false);
    setPure3dMode((prev) => !prev);
  };

  const displayedActiveZone: CameraZoneId | null =
    activeZoneOverride ??
    (pure3dMode
      ? scrollProgress < 0.18
        ? 'reception'
        : scrollProgress < 0.42
        ? 'suite'
        : scrollProgress < 0.66
        ? 'lab'
        : 'consultation'
      : null);

  const handleSelectSpecialtyForConsult = (interestLabel: string) => {
    setPreselectedInterest(interestLabel);
    scrollToSection('consultation');
  };

  const heroCopy = UI_COPY[lang].hero;
  const activeHotspot = activeHotspotId
    ? ARCHITECTURAL_HOTSPOTS.find((h) => h.id === activeHotspotId) ?? null
    : null;

  return (
    <div ref={mainRef} className="pointer-events-none relative min-h-screen">
      <Preloader />

      {/* Directly Interactive Full-Screen 3D South Miami Clinic Stage (65%+ Open Viewport) */}
      <Suspense fallback={null}>
        <ClinicScene3D
          lang={lang}
          scrollProgress={scrollProgress}
          activeZoneOverride={activeZoneOverride}
          zoneRequestTick={zoneRequestTick}
          activeSpecialty={activeSpecialty}
          isCaseLabFocused={isCaseLabFocused}
          pure3dMode={pure3dMode}
          isZoomed={is3dZoomed}
          onZoomChange={setIs3dZoomed}
          activeHotspotId={activeHotspotId}
          onSelectHotspot={setActiveHotspotId}
          onOpenVideo={setActiveYoutubeId}
          isMobile={isMobile}
        />
      </Suspense>

      {/* Slim Translucent Top Bar (h-14) with Video Q&A (8) Trigger */}
      <Navbar
        lang={lang}
        onToggleLang={() => setLang((l) => (l === 'en' ? 'es' : 'en'))}
        hiddenForTour={pure3dMode}
        onNavigateSection={scrollToSection}
        onOpenVideoDrawer={() => setVideoDrawerOpen(true)}
      />

      {/* Pointer-Events-None Overlay Container — Fully Inert & Invisible During Pure 3D Tour */}
      <main
        aria-hidden={pure3dMode}
        className={`pointer-events-none relative z-10 transition-[opacity,visibility] duration-300 ${
          pure3dMode
            ? 'invisible select-none opacity-0 [&_*]:!pointer-events-none'
            : 'visible opacity-100'
        }`}
      >
        {/* ZONE 1: HERO (Left 35% Compact Rail — Right 65% Open 3D Reception & CBS Screen) */}
        <section
          id="hero"
          className="pointer-events-none mx-auto flex min-h-[88vh] w-full max-w-7xl scroll-mt-20 items-center px-4 pb-28 pt-20 sm:px-6 lg:px-10"
        >
          <FocusHudCard
            panToward="right"
            outerClassName="w-full max-w-[410px]"
            className="rounded-3xl p-4 sm:p-7"
          >
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/35 bg-amber-200/10 px-3 py-1 text-[10px] font-semibold tracking-wide text-champagne-100 sm:text-[11px]">
                <Star className="h-3 w-3 shrink-0 fill-champagne-400 text-champagne-400" />
                <span>{heroCopy.eyebrow}</span>
              </div>

              {/* Subtle Clickable CBS Sunday Morning Feature + YouTube Playlist Pills */}
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setActiveYoutubeId('-6y7QPxJXUQ')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/40 bg-slate-950/60 px-3 py-1 text-[11px] font-semibold text-champagne-200 transition hover:border-amber-200 hover:bg-amber-200/15 hover:text-white"
                >
                  <Play className="h-3 w-3 fill-champagne-400 text-champagne-400" />
                  <span>{heroCopy.cbsBadge}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setVideoDrawerOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/35 bg-amber-200/10 px-3 py-1 text-[11px] font-semibold text-champagne-100 transition hover:border-amber-200 hover:bg-amber-200/20 hover:text-white"
                >
                  <ListVideo className="h-3 w-3 text-champagne-300" />
                  <span>{heroCopy.playlistBadge}</span>
                </button>
              </div>

              <h1 className="mt-3.5 font-serif text-3xl font-semibold leading-[1.08] tracking-tight text-white sm:text-4xl">
                {heroCopy.headline}
              </h1>

              <p className="hud-read-18 mt-3 text-xs leading-relaxed text-slate-100 sm:text-sm">
                {heroCopy.subheadline}
              </p>
            </div>

            <div className="mt-auto pt-5">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => scrollToSection('consultation')}
                  className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-champagne-300 via-champagne-400 to-champagne-500 px-4 py-2.5 text-xs font-semibold text-slate-950 shadow-lg transition hover:brightness-110"
                >
                  <CalendarCheck className="h-3.5 w-3.5" />
                  <span>{heroCopy.primaryCta}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveHotspotId(null);
                    setIs3dZoomed(false);
                    setPure3dMode(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/35 bg-slate-950/55 px-4 py-2.5 text-xs font-semibold text-champagne-100 transition hover:border-amber-200/70"
                >
                  <Compass className="h-3.5 w-3.5 text-champagne-400" />
                  <span>{heroCopy.secondaryCta}</span>
                </button>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5 border-t border-white/12 pt-3.5">
                {heroCopy.trustPills.map((pill) => (
                  <span
                    key={pill}
                    className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-slate-950/45 px-2.5 py-0.5 text-[10px] font-medium text-slate-200"
                  >
                    <CheckCircle2 className="h-3 w-3 text-champagne-400" />
                    <span>{pill}</span>
                  </span>
                ))}
              </div>
            </div>
          </FocusHudCard>
        </section>

        {/* CINEMATIC 3D SCROLL BREATHING ZONE 1 */}
        <div className="pointer-events-none min-h-[48vh]" aria-hidden="true" />

        {/* ZONE 2: INTERACTIVE 3D CASE LAB (Left Compact Rail + Specialty Video Triggers) */}
        <CaseSimulatorSection
          lang={lang}
          activeSpecialty={activeSpecialty}
          onSelectSpecialty={(id) => {
            setActiveZoneOverride(null);
            setActiveHotspotId(null);
            setActiveSpecialty(id);
            setIsCaseLabFocused(true);
          }}
          onSelectForConsult={handleSelectSpecialtyForConsult}
          onPlayVideo={setActiveYoutubeId}
        />

        {/* CINEMATIC 3D SCROLL BREATHING ZONE 2 */}
        <div className="pointer-events-none min-h-[48vh]" aria-hidden="true" />

        {/* ZONE 3: BOTH DOCTORS VISIBLE TOGETHER + KATRINA + REAL SUITE LIGHTBOX */}
        <DoctorsTeamSection
          lang={lang}
          onPlayVideo={setActiveYoutubeId}
          onOpenVideoDrawer={() => setVideoDrawerOpen(true)}
        />

        {/* CINEMATIC 3D SCROLL BREATHING ZONE 3 */}
        <div className="pointer-events-none min-h-[46vh]" aria-hidden="true" />

        {/* ZONE 4: EVALUATION ACCORDION & VERIFIED STORIES */}
        <section className="pointer-events-none relative mx-auto w-full max-w-7xl scroll-mt-20 space-y-4 px-4 pb-28 pt-4 sm:px-6 lg:px-10">
          <TransparencySection lang={lang} />
          <PatientStoriesCarousel lang={lang} pure3dMode={pure3dMode} />
        </section>

        {/* CINEMATIC 3D SCROLL BREATHING ZONE 4 */}
        <div className="pointer-events-none min-h-[45vh]" aria-hidden="true" />

        {/* ZONE 5: CONSULTATION, VERIFIED EMAIL & MAP TOGGLE RAIL */}
        <BookingMapFooter
          lang={lang}
          preselectedInterest={preselectedInterest}
        />

        {/* Mobile bottom clearance so dock never covers content */}
        <div className="h-24 md:h-0 pointer-events-none" aria-hidden="true" />
      </main>

      {/* Fixed Bottom-Right Floating Glass Toast for 3D Hotspots (Zero Zoom Scaling / Zero Clipping) */}
      {activeHotspot && (
        <div
          role="status"
          className="luxury-glass pointer-events-auto fixed bottom-16 right-4 z-40 w-[calc(100vw-2rem)] max-w-[300px] rounded-2xl p-4 shadow-2xl sm:right-6"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-champagne-300">
                Suite 116 · 3D Detail
              </span>
              <h4 className="font-serif text-base font-semibold text-white">
                {lang === 'en' ? activeHotspot.titleEn : activeHotspot.titleEs}
              </h4>
            </div>
            <button
              type="button"
              onClick={() => setActiveHotspotId(null)}
              aria-label="Close 3D detail toast"
              className="rounded-full border border-white/15 bg-slate-900/70 p-1 text-slate-300 hover:border-amber-200 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
            {lang === 'en' ? activeHotspot.descEn : activeHotspot.descEs}
          </p>
          {activeHotspot.videoId && (
            <button
              type="button"
              onClick={() => setActiveYoutubeId(activeHotspot.videoId!)}
              className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-amber-200/40 bg-amber-200/12 px-3 py-1 text-[11px] font-semibold text-champagne-100 transition hover:border-amber-200 hover:bg-champagne-400 hover:text-slate-950"
            >
              <Play className="h-2.5 w-2.5 fill-current" />
              <span>
                {lang === 'en' ? 'Watch Dr. Barsky Video' : 'Ver Video'}
              </span>
            </button>
          )}
        </div>
      )}

      {/* Sleek Compact Bottom Room-Jump & Pure 3D Tour Dock */}
      <TourDock
        lang={lang}
        activeZone={displayedActiveZone}
        pure3dMode={pure3dMode}
        isZoomed={is3dZoomed}
        onSelectZone={handleDockSelectZone}
        onTogglePure3d={handleTogglePure3d}
        onResetZoom={() => setIs3dZoomed(false)}
      />

      {/* Lazy-Mounted YouTube Video Lightbox Modal & Slide-Over Video Q&A Library */}
      <VideoModal
        lang={lang}
        activeYoutubeId={activeYoutubeId}
        onClose={() => setActiveYoutubeId(null)}
        onSelectVideo={setActiveYoutubeId}
      />
      <VideoLibraryDrawer
        lang={lang}
        open={videoDrawerOpen}
        onClose={() => setVideoDrawerOpen(false)}
        onPlayVideo={setActiveYoutubeId}
      />
    </div>
  );
}
