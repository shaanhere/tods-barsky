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
import FocusHudCard, { useHudCardExpanded } from './FocusHudCard';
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

function DoctorsCardContent({
  lang,
  onPlayVideo,
  onOpenVideoDrawer,
  onOpenLightbox,
}: DoctorsTeamSectionProps & {
  onOpenLightbox: () => void;
}) {
  const isExpanded = useHudCardExpanded();
  const [barskyExpanded, setBarskyExpanded] = useState(false);
  const [abrilExpanded, setAbrilExpanded] = useState(false);

  const t = UI_COPY[lang].team;

  return (
    <div className="flex flex-1 flex-col">
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/30 bg-amber-200/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-champagne-200">
            <Award className="h-3 w-3 text-champagne-400" />
            <span>{t.eyebrow}</span>
          </span>
        </div>

        <h2 className="mt-1 font-serif text-xl font-semibold leading-tight text-white sm:text-2xl">
          {t.heading}
        </h2>

        {/* Doctors Grid: Stacked in resting rail, side-by-side (grid-cols-2 gap-3) when expanded to 46vw */}
        <div
          className={
            isExpanded
              ? 'mt-2.5 grid grid-cols-1 gap-3 md:grid-cols-2'
              : 'mt-2.5 grid grid-cols-1 gap-2'
          }
        >
          {/* 1. Dr. Todd B. Barsky, DDS, FACP */}
          <article className="flex flex-col justify-between rounded-2xl border border-amber-200/25 bg-slate-950/55 p-2.5 transition-[border-color,background-color] duration-300 hover:border-amber-200/55 hover:bg-slate-950/75">
            <div>
              <div className="flex items-start gap-2.5">
                <img
                  src="/reference-photos/dr-todd-barsky.jpg"
                  alt="Dr. Todd B. Barsky, DDS, FACP"
                  className="h-12 w-12 shrink-0 rounded-xl border border-amber-200/40 object-cover object-top shadow-md"
                />
                <div className="min-w-0 flex-1">
                  <span className="text-[9.5px] font-semibold uppercase tracking-wider text-champagne-300">
                    {lang === 'en'
                      ? 'Board-Certified Prosthodontist'
                      : 'Prostodoncista Certificado'}
                  </span>
                  <h3 className="font-serif text-base font-semibold leading-tight text-white">
                    Dr. Todd B. Barsky, DDS, FACP
                  </h3>
                  <p className="hud-read-15 mt-0.5 text-[11px] leading-snug text-slate-200">
                    U.S. Army Fort Gordon Residency · Univ. of Maryland DDS ·
                    Fellow, ACP
                  </p>
                </div>
              </div>

              {barskyExpanded && (
                <div className="mt-2 space-y-1.5 border-t border-white/10 pt-2 text-xs leading-relaxed text-slate-200">
                  <p className="hud-read-15">
                    {lang === 'en'
                      ? 'Completed 3 years of ADA-approved specialty residency beyond dental school and earned American Board of Prosthodontics certification—held by only ~30% of prosthodontists. Diagnoses root occlusal and biological causes before treating symptoms.'
                      : 'Completó 3 años adicionales de residencia en prostodoncia avalada por la ADA y obtuvo la certificación del American Board of Prosthodontics (lograda por solo ~30% de los especialistas).'}
                  </p>
                  <div className="flex items-start gap-1.5 text-[11px] text-champagne-100">
                    <GraduationCap className="mt-0.5 h-3.5 w-3.5 shrink-0 text-champagne-400" />
                    <span>
                      B.S. George Washington University · ACP, AO, ADA, FDA
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-1.5 border-t border-white/10 pt-1.5">
              <button
                type="button"
                onClick={() => setBarskyExpanded((v) => !v)}
                aria-expanded={barskyExpanded}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-champagne-200 hover:text-white"
              >
                <span>
                  {barskyExpanded
                    ? lang === 'en'
                      ? 'Hide Bio'
                      : 'Ocultar Bio'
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

              <button
                type="button"
                onClick={() => onPlayVideo('ErYZeSON3B8')}
                className="inline-flex items-center gap-1 rounded-full border border-amber-200/35 bg-amber-200/10 px-2.5 py-0.5 text-[10px] font-semibold text-champagne-100 hover:border-amber-200/70"
              >
                <Play className="h-2.5 w-2.5 fill-current" />
                <span>{lang === 'en' ? 'Meet Dr. Barsky' : 'Video Intro'}</span>
              </button>
            </div>
          </article>

          {/* 2. Dr. Jorge Fernandez-Abril, DDS */}
          <article className="flex flex-col justify-between rounded-2xl border border-white/15 bg-slate-950/55 p-2.5 transition-[border-color,background-color] duration-300 hover:border-amber-200/45 hover:bg-slate-950/75">
            <div>
              <div className="flex items-start gap-2.5">
                <img
                  src="/reference-photos/dr-jorge-abril.jpg"
                  alt="Dr. Jorge Fernandez-Abril, DDS"
                  className="h-12 w-12 shrink-0 rounded-xl border border-white/25 object-cover object-top shadow-md"
                />
                <div className="min-w-0 flex-1">
                  <span className="text-[9.5px] font-semibold uppercase tracking-wider text-sky-300">
                    {lang === 'en'
                      ? 'Restorative & Cosmetic Dentist'
                      : 'Odontología Restaurativa y Estética'}
                  </span>
                  <h3 className="font-serif text-base font-semibold leading-tight text-white">
                    Dr. Jorge Fernandez-Abril, DDS
                  </h3>
                  <p className="hud-read-15 mt-0.5 text-[11px] leading-snug text-slate-200">
                    14+ Yrs Experience · Univ. of Maryland Dental School · Belen
                    Jesuit Alum
                  </p>
                </div>
              </div>

              {abrilExpanded && (
                <div className="mt-2 space-y-1.5 border-t border-white/10 pt-2 text-xs leading-relaxed text-slate-200">
                  <p className="hud-read-15">
                    {lang === 'en'
                      ? 'A 2004 graduate of the University of Maryland Dental School (following his B.S. in Zoology at UF), Dr. Abril performs thorough dental, periodontal, radiographic, and oral cancer evaluations for gentle, predictable, long-lasting restorative care.'
                      : 'Graduado en 2004 de University of Maryland Dental School (B.S. en University of Florida), realiza evaluaciones integrales para brindar cuidado restaurativo suave y duradero.'}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-1.5 flex items-center justify-between border-t border-white/10 pt-1.5">
              <button
                type="button"
                onClick={() => setAbrilExpanded((v) => !v)}
                aria-expanded={abrilExpanded}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-200 hover:text-white"
              >
                <span>
                  {abrilExpanded
                    ? lang === 'en'
                      ? 'Hide Bio'
                      : 'Ocultar Bio'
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
          </article>
        </div>

        {/* Full-Width Compact Dr. Barsky YouTube Playlist Strip Underneath Both Doctors */}
        <div className="mt-2 rounded-2xl border border-white/10 bg-slate-950/70 p-2">
          <div className="mb-1 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onOpenVideoDrawer}
              className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-champagne-200 hover:text-white"
            >
              <ListVideo className="h-3 w-3 text-champagne-400" />
              <span>{t.playlistTitle}</span>
            </button>
            <a
              href={CLINIC_CONSTANTS.youtubeVideosUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[10px] font-semibold text-champagne-300 hover:underline"
            >
              <span>YouTube (11)</span>
              <ExternalLink className="h-2.5 w-2.5" />
            </a>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1">
            {BARSKY_VIDEOS.map((vid, idx) => (
              <button
                key={vid.youtubeId}
                type="button"
                onClick={() => onPlayVideo(vid.youtubeId)}
                className="group w-28 shrink-0 overflow-hidden rounded-xl border border-white/12 bg-slate-900/80 text-left transition hover:border-amber-200/60"
              >
                <div className="relative h-12 w-full overflow-hidden bg-slate-950">
                  <img
                    src={getYoutubeThumbUrl(vid.youtubeId)}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover opacity-90 transition group-hover:scale-105 group-hover:opacity-100"
                  />
                  <span className="absolute inset-0 flex items-center justify-center bg-slate-950/30">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-champagne-400/95 text-slate-950 shadow">
                      <Play className="h-2 w-2 fill-current" />
                    </span>
                  </span>
                  <span className="absolute bottom-0.5 left-1 rounded bg-slate-950/80 px-1 py-0.5 text-[8.5px] font-semibold text-champagne-200">
                    #{String(idx + 1).padStart(2, '0')}
                  </span>
                </div>
                <div className="px-1.5 py-1">
                  <div className="line-clamp-1 text-[9.5px] font-semibold leading-tight text-slate-100 group-hover:text-champagne-100">
                    {lang === 'en' ? vid.titleEn : vid.titleEs}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom-Anchored Concierge Strip + Right-Anchored Action Buttons (zero X or Y cursor dodge!) */}
      <div className="mt-auto pt-2">
        <div className="rounded-2xl border border-white/12 bg-slate-950/45 p-2.5">
          <div className="flex items-start gap-2">
            <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-amber-200/30 bg-amber-200/10 text-champagne-300">
              <HeartHandshake className="h-3.5 w-3.5" />
            </div>
            <div className="hud-read-15 text-[11.5px] leading-snug text-slate-200">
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

          {/* Lock max-w-[395px] ml-auto on this right-rail card so leftward 46vw expansion keeps both buttons directly under the resting cursor! */}
          <div className="ml-auto mt-2 grid w-full max-w-[395px] grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onOpenLightbox}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-amber-200/40 bg-amber-200/12 px-2.5 text-[11px] font-semibold text-champagne-100 transition hover:border-amber-200/80 hover:bg-amber-200/20"
            >
              <Images className="h-3.5 w-3.5 shrink-0 text-champagne-300" />
              <span className="truncate">{t.clinicGalleryLabel}</span>
            </button>

            <button
              type="button"
              onClick={onOpenVideoDrawer}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-amber-200/40 bg-slate-950/75 px-2.5 text-[11px] font-semibold text-champagne-200 transition hover:border-amber-200/80 hover:text-white"
            >
              <ListVideo className="h-3.5 w-3.5 shrink-0 text-champagne-400" />
              <span className="truncate">{t.playlistTriggerLabel}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DoctorsTeamSection({
  lang,
  onPlayVideo,
  onOpenVideoDrawer,
}: DoctorsTeamSectionProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [photoIdx, setPhotoIdx] = useState(0);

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
        className="pointer-events-none relative mx-auto w-full max-w-7xl scroll-mt-20 px-4 pb-28 sm:px-6 lg:px-10"
      >
        <FocusHudCard
          panToward="left"
          outerClassName="ml-auto w-full max-w-[435px]"
          className="rounded-3xl p-4 sm:p-4"
        >
          <DoctorsCardContent
            lang={lang}
            onPlayVideo={onPlayVideo}
            onOpenVideoDrawer={onOpenVideoDrawer}
            onOpenLightbox={() => setLightboxOpen(true)}
          />
        </FocusHudCard>
      </section>

      {/* Clean Real Suite 116 Photo Lightbox Gallery Modal */}
      {lightboxOpen && (
        <div
          className="pointer-events-auto fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/90 p-4 md:bg-slate-950/80 md:backdrop-blur-md"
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
