'use client';

import React, { useEffect, useState } from 'react';
import {
  Award,
  GraduationCap,
  HeartHandshake,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Images,
  Play,
  X,
  ListVideo,
  ExternalLink,
} from 'lucide-react';
import FocusHudCard from './FocusHudCard';
import {
  BARSKY_VIDEOS,
  CLINIC_CONSTANTS,
  UI_COPY,
  getYoutubeThumbUrl,
  type Lang,
} from '@/lib/clinicData';

interface DoctorsTeamSectionProps {
  lang: Lang;
  onPlayVideo: (youtubeId: string) => void;
  onOpenVideoDrawer: () => void;
}

const SUITE_PHOTOS = [
  {
    src: '/reference-photos/02-waiting-lounge-navy-reception-window.jpg',
    captionEn: 'Suite 116 Boutique Lounge & Reception',
    captionEs: 'Sala de Espera y Recepción Suite 116',
  },
  {
    src: '/reference-photos/05-prosthodontic-operatory-suite-1.jpg',
    captionEn: 'Prosthodontic Precision Treatment Suite',
    captionEs: 'Suite Clínica Prostodóntica',
  },
  {
    src: '/reference-photos/04-dr-barsky-private-consultation-office.jpg',
    captionEn: "Dr. Barsky's Private Consultation Office",
    captionEs: 'Consultorio Privado del Dr. Barsky',
  },
  {
    src: '/reference-photos/08-corridor-and-inhouse-dental-lab.jpg',
    captionEn: 'Clinical Corridor & In-House Prosthodontic Lab',
    captionEs: 'Pasillo Clínico y Laboratorio Interno',
  },
];

export default function DoctorsTeamSection({
  lang,
  onPlayVideo,
  onOpenVideoDrawer,
}: DoctorsTeamSectionProps) {
  const [barskyExpanded, setBarskyExpanded] = useState(false);
  const [abrilExpanded, setAbrilExpanded] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [photoIdx, setPhotoIdx] = useState(0);

  const t = UI_COPY[lang].team;

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowLeft') {
        setPhotoIdx((i) => (i - 1 + SUITE_PHOTOS.length) % SUITE_PHOTOS.length);
      }
      if (e.key === 'ArrowRight') {
        setPhotoIdx((i) => (i + 1) % SUITE_PHOTOS.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen]);

  const currentPhoto = SUITE_PHOTOS[photoIdx];

  return (
    <>
      <section
        id="doctors-team"
        className="pointer-events-none relative mx-auto w-full max-w-7xl px-4 pb-28 sm:px-6 lg:px-10"
      >
        {/* Right-Side Compact Rail (max-w-[435px]) — BOTH Doctors + Dr. Barsky YouTube Playlist Visible */}
        <FocusHudCard
          panToward="left"
          outerClassName="ml-auto w-full max-w-[435px]"
          className="rounded-3xl p-5 sm:p-6"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/30 bg-amber-200/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-champagne-200">
              <Award className="h-3 w-3 text-champagne-400" />
              <span>{t.eyebrow}</span>
            </span>
          </div>

          <h2 className="mt-2 font-serif text-2xl font-semibold leading-snug text-white">
            {t.heading}
          </h2>

          {/* Simultaneous Vertical Duo-Stack: Dr. Barsky + Dr. Abril */}
          <div className="mt-3.5 space-y-3">
            {/* 1. Dr. Todd B. Barsky, DDS, FACP */}
            <article className="rounded-2xl border border-amber-200/25 bg-slate-950/50 p-3.5 transition-[transform,border-color,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-amber-200/55 hover:bg-slate-950/75">
              <div className="flex items-start gap-3">
                <img
                  src="/reference-photos/dr-todd-barsky.jpg"
                  alt="Dr. Todd B. Barsky, DDS, FACP"
                  className="h-16 w-16 shrink-0 rounded-xl border border-amber-200/40 object-cover object-top shadow-md"
                />
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-champagne-300">
                    {lang === 'en'
                      ? 'Board-Certified Prosthodontist'
                      : 'Prostodoncista Certificado'}
                  </span>
                  <h3 className="font-serif text-lg font-semibold leading-tight text-white">
                    Dr. Todd B. Barsky, DDS, FACP
                  </h3>
                  <p className="mt-0.5 text-[11px] leading-snug text-slate-200">
                    U.S. Army Fort Gordon Residency · Univ. of Maryland DDS ·
                    Fellow, ACP
                  </p>
                </div>
              </div>

              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-1.5 border-t border-white/10 pt-2">
                <button
                  type="button"
                  onClick={() => setBarskyExpanded((v) => !v)}
                  aria-expanded={barskyExpanded}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-champagne-200 hover:text-white"
                >
                  <span>
                    {barskyExpanded
                      ? lang === 'en'
                        ? 'Hide Full Bio'
                        : 'Ocultar Biografía'
                      : lang === 'en'
                      ? 'Read Full Bio'
                      : 'Leer Biografía'}
                  </span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${
                      barskyExpanded ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onPlayVideo('ErYZeSON3B8')}
                    className="inline-flex items-center gap-1 rounded-full border border-amber-200/35 bg-amber-200/10 px-2.5 py-0.5 text-[10px] font-semibold text-champagne-100 hover:border-amber-200/70"
                  >
                    <Play className="h-2.5 w-2.5 fill-current" />
                    <span>
                      {lang === 'en' ? 'Meet Dr. Barsky' : 'Video Intro'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={onOpenVideoDrawer}
                    className="inline-flex items-center gap-1 rounded-full bg-champagne-400 px-2.5 py-0.5 text-[10px] font-semibold text-slate-950 shadow-sm transition hover:brightness-110"
                  >
                    <ListVideo className="h-3 w-3" />
                    <span>
                      {lang === 'en' ? 'YT Playlist (11)' : 'Playlist YT (11)'}
                    </span>
                  </button>
                </div>
              </div>

              {barskyExpanded && (
                <div className="mt-2.5 space-y-2 border-t border-white/10 pt-2.5 text-xs leading-relaxed text-slate-200">
                  <p>
                    {lang === 'en'
                      ? 'Completed 3 years of ADA-approved specialty residency beyond dental school and earned American Board of Prosthodontics certification—held by only ~30% of prosthodontists. Diagnoses root occlusal and biological causes before treating symptoms.'
                      : 'Completó 3 años adicionales de residencia en prostodoncia avalada por la ADA y obtuvo la certificación del American Board of Prosthodontics (lograda por solo ~30% de los especialistas).'}
                  </p>
                  <div className="flex items-start gap-1.5 text-[11px] text-champagne-100">
                    <GraduationCap className="mt-0.5 h-3.5 w-3.5 shrink-0 text-champagne-400" />
                    <span>
                      B.S. George Washington University · Member: ACP, Academy
                      of Osseointegration, ADA, FDA &amp; SFDDA
                    </span>
                  </div>
                </div>
              )}

              {/* Embedded Scrollable Dr. Barsky YouTube Playlist Strip (All 11 Videos + Channel Link) */}
              <div className="mt-3 rounded-xl border border-white/10 bg-slate-950/70 p-2.5">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={onOpenVideoDrawer}
                    className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-champagne-200 hover:text-white"
                  >
                    <ListVideo className="h-3.5 w-3.5 text-champagne-400" />
                    <span>{t.playlistTitle}</span>
                  </button>
                  <a
                    href={CLINIC_CONSTANTS.youtubeVideosUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[10px] font-semibold text-champagne-300 hover:underline"
                  >
                    <span>YouTube</span>
                    <ExternalLink className="h-2.5 w-2.5" />
                  </a>
                </div>

                <div className="flex gap-2 overflow-x-auto pb-1">
                  {BARSKY_VIDEOS.map((vid, idx) => (
                    <button
                      key={vid.youtubeId}
                      type="button"
                      onClick={() => onPlayVideo(vid.youtubeId)}
                      className="group w-36 shrink-0 overflow-hidden rounded-xl border border-white/12 bg-slate-900/80 text-left transition hover:border-amber-200/60"
                    >
                      <div className="relative h-16 w-full overflow-hidden bg-slate-950">
                        <img
                          src={getYoutubeThumbUrl(vid.youtubeId)}
                          alt=""
                          loading="lazy"
                          className="h-full w-full object-cover opacity-90 transition group-hover:scale-105 group-hover:opacity-100"
                        />
                        <span className="absolute inset-0 flex items-center justify-center bg-slate-950/30">
                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-champagne-400/95 text-slate-950 shadow">
                            <Play className="h-2.5 w-2.5 fill-current" />
                          </span>
                        </span>
                        <span className="absolute bottom-1 left-1 rounded bg-slate-950/80 px-1.5 py-0.5 text-[9px] font-semibold text-champagne-200">
                          #{String(idx + 1).padStart(2, '0')}
                        </span>
                      </div>
                      <div className="p-1.5">
                        <div className="line-clamp-2 text-[10px] font-semibold leading-tight text-slate-100 group-hover:text-champagne-100">
                          {lang === 'en' ? vid.titleEn : vid.titleEs}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </article>

            {/* 2. Dr. Jorge Fernandez-Abril, DDS (Immediately Visible Underneath!) */}
            <article className="rounded-2xl border border-white/15 bg-slate-950/50 p-3.5 transition-[transform,border-color,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-amber-200/45 hover:bg-slate-950/75">
              <div className="flex items-start gap-3">
                <img
                  src="/reference-photos/dr-jorge-abril.jpg"
                  alt="Dr. Jorge Fernandez-Abril, DDS"
                  className="h-16 w-16 shrink-0 rounded-xl border border-white/25 object-cover object-top shadow-md"
                />
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-sky-300">
                    {lang === 'en'
                      ? 'Restorative & Cosmetic Dentist'
                      : 'Odontología Restaurativa y Estética'}
                  </span>
                  <h3 className="font-serif text-lg font-semibold leading-tight text-white">
                    Dr. Jorge Fernandez-Abril, DDS
                  </h3>
                  <p className="mt-0.5 text-[11px] leading-snug text-slate-200">
                    14+ Yrs Experience · Univ. of Maryland Dental School · Belen
                    Jesuit Alum
                  </p>
                </div>
              </div>

              <div className="mt-2.5 flex items-center justify-between border-t border-white/10 pt-2">
                <button
                  type="button"
                  onClick={() => setAbrilExpanded((v) => !v)}
                  aria-expanded={abrilExpanded}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-200 hover:text-white"
                >
                  <span>
                    {abrilExpanded
                      ? lang === 'en'
                        ? 'Hide Full Bio'
                        : 'Ocultar Biografía'
                      : lang === 'en'
                      ? 'Read Full Bio'
                      : 'Leer Biografía'}
                  </span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${
                      abrilExpanded ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <span className="text-[10px] font-medium text-slate-300">
                  Univ. of Florida B.S.
                </span>
              </div>

              {abrilExpanded && (
                <div className="mt-2.5 space-y-1.5 border-t border-white/10 pt-2.5 text-xs leading-relaxed text-slate-200">
                  <p>
                    {lang === 'en'
                      ? 'A 2004 graduate of the University of Maryland Dental School (following his B.S. in Zoology at UF), Dr. Abril performs thorough dental, periodontal, radiographic, and oral cancer evaluations for gentle, predictable, long-lasting restorative care.'
                      : 'Graduado en 2004 de University of Maryland Dental School (B.S. en University of Florida), realiza evaluaciones integrales para brindar cuidado restaurativo suave y duradero.'}
                  </p>
                </div>
              )}
            </article>
          </div>

          {/* Concierge Strip for Katrina + Real Suite Lightbox + Full Playlist Trigger */}
          <div className="mt-3 rounded-2xl border border-white/12 bg-slate-950/45 p-3">
            <div className="flex items-start gap-2.5">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-amber-200/30 bg-amber-200/10 text-champagne-300">
                <HeartHandshake className="h-4 w-4" />
              </div>
              <div className="hud-fast-read text-xs leading-snug text-slate-200">
                <strong className="text-white">
                  {lang === 'en'
                    ? 'Office Manager Katrina & Hygiene Team:'
                    : 'Gerente Katrina y Equipo:'}
                </strong>{' '}
                {lang === 'en'
                  ? 'Praised by name for warm concierge hospitality, NYC fly-in scheduling & pre-visit X-ray coordination.'
                  : 'Destacada por su hospitalidad sin prisas, coordinación de viajes y radiografías previas.'}
              </div>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-amber-200/40 bg-amber-200/12 px-3 py-2 text-xs font-semibold text-champagne-100 transition hover:border-amber-200/80 hover:bg-amber-200/20"
              >
                <Images className="h-3.5 w-3.5 text-champagne-300" />
                <span>{t.clinicGalleryLabel}</span>
              </button>

              <button
                type="button"
                onClick={onOpenVideoDrawer}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-amber-200/40 bg-slate-950/75 px-3 py-2 text-xs font-semibold text-champagne-200 transition hover:border-amber-200/80 hover:text-white"
              >
                <ListVideo className="h-3.5 w-3.5 text-champagne-400" />
                <span>{t.playlistTriggerLabel}</span>
              </button>
            </div>
          </div>
        </FocusHudCard>
      </section>

      {/* Clean Real Suite 116 Photo Lightbox Gallery Modal */}
      {lightboxOpen && (
        <div
          className="pointer-events-auto fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md"
          onClick={() => setLightboxOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Suite 116 Real Photo Gallery"
        >
          <div
            className="luxury-glass w-full max-w-3xl overflow-hidden rounded-3xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/12 px-5 py-3.5">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-champagne-300">
                  7600 SW 57th Ave · Suite 116 · South Miami
                </span>
                <h3 className="font-serif text-xl font-semibold text-white">
                  {lang === 'en'
                    ? currentPhoto.captionEn
                    : currentPhoto.captionEs}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close photo gallery"
                className="rounded-full border border-white/15 bg-slate-900/80 p-2 text-slate-200 hover:border-amber-200 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="relative bg-slate-950">
              <img
                src={currentPhoto.src}
                alt={
                  lang === 'en'
                    ? currentPhoto.captionEn
                    : currentPhoto.captionEs
                }
                className="max-h-[62vh] w-full object-contain"
              />
              <button
                type="button"
                onClick={() =>
                  setPhotoIdx(
                    (i) => (i - 1 + SUITE_PHOTOS.length) % SUITE_PHOTOS.length
                  )
                }
                aria-label="Previous photo"
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-white/25 bg-slate-950/75 p-2.5 text-white hover:border-amber-200"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setPhotoIdx((i) => (i + 1) % SUITE_PHOTOS.length)
                }
                aria-label="Next photo"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-white/25 bg-slate-950/75 p-2.5 text-white hover:border-amber-200"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-4 gap-2 bg-slate-950/85 p-3.5">
              {SUITE_PHOTOS.map((p, idx) => (
                <button
                  key={p.src}
                  type="button"
                  onClick={() => setPhotoIdx(idx)}
                  className={`overflow-hidden rounded-xl border transition ${
                    idx === photoIdx
                      ? 'border-amber-200 ring-2 ring-amber-200/50'
                      : 'border-white/15 opacity-65 hover:opacity-100'
                  }`}
                >
                  <img
                    src={p.src}
                    alt=""
                    className="h-14 w-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
