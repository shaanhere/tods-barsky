'use client';

import React, { useEffect } from 'react';
import {
  X,
  Play,
  Film,
  Tv,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  ListVideo,
} from 'lucide-react';
import {
  BARSKY_VIDEOS,
  CLINIC_CONSTANTS,
  getVideoByYoutubeId,
  getYoutubeThumbUrl,
  getYoutubeWatchUrl,
  type Lang,
} from '@/lib/clinicData';

interface VideoModalProps {
  lang: Lang;
  activeYoutubeId: string | null;
  onClose: () => void;
  onSelectVideo: (youtubeId: string) => void;
}

export default function VideoModal({
  lang,
  activeYoutubeId,
  onClose,
  onSelectVideo,
}: VideoModalProps) {
  useEffect(() => {
    if (!activeYoutubeId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        const idx = Math.max(
          0,
          BARSKY_VIDEOS.findIndex((v) => v.youtubeId === activeYoutubeId)
        );
        const nextIdx =
          e.key === 'ArrowRight'
            ? (idx + 1) % BARSKY_VIDEOS.length
            : (idx - 1 + BARSKY_VIDEOS.length) % BARSKY_VIDEOS.length;
        onSelectVideo(BARSKY_VIDEOS[nextIdx].youtubeId);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeYoutubeId, onClose, onSelectVideo]);

  if (!activeYoutubeId) return null;

  const current = getVideoByYoutubeId(activeYoutubeId);
  const currentIndex = Math.max(
    0,
    BARSKY_VIDEOS.findIndex((v) => v.youtubeId === current.youtubeId)
  );
  const prevVideo =
    BARSKY_VIDEOS[
      (currentIndex - 1 + BARSKY_VIDEOS.length) % BARSKY_VIDEOS.length
    ];
  const nextVideo = BARSKY_VIDEOS[(currentIndex + 1) % BARSKY_VIDEOS.length];

  // Queue all 11 videos starting from current so YouTube's native playlist controls work seamlessly
  const orderedPlaylistIds = [
    ...BARSKY_VIDEOS.slice(currentIndex),
    ...BARSKY_VIDEOS.slice(0, currentIndex),
  ]
    .map((v) => v.youtubeId)
    .join(',');

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/90 p-4 md:bg-slate-950/75 md:backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'en' ? current.titleEn : current.titleEs}
    >
      <div
        className="luxury-glass w-full max-w-3xl overflow-hidden rounded-3xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header with Playlist Counter, Prev/Next & Direct YouTube Link */}
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/12 px-5 py-3.5 sm:px-6">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-champagne-300">
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-200/30 bg-amber-200/10 px-2 py-0.5 text-champagne-100">
                <ListVideo className="h-3 w-3 text-champagne-400" />
                <span>
                  Playlist {currentIndex + 1} / {BARSKY_VIDEOS.length}
                </span>
              </span>
              <span>{current.durationHint}</span>
            </div>
            <h3 className="mt-1 font-serif text-xl font-semibold text-white sm:text-2xl">
              {lang === 'en' ? current.titleEn : current.titleEs}
            </h3>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => onSelectVideo(prevVideo.youtubeId)}
              aria-label="Previous video in playlist"
              title={lang === 'en' ? 'Previous Video' : 'Video Anterior'}
              className="rounded-full border border-white/15 bg-slate-900/80 p-2 text-slate-200 transition hover:border-amber-200 hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onSelectVideo(nextVideo.youtubeId)}
              aria-label="Next video in playlist"
              title={lang === 'en' ? 'Next Video' : 'Siguiente Video'}
              className="rounded-full border border-white/15 bg-slate-900/80 p-2 text-slate-200 transition hover:border-amber-200 hover:text-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <a
              href={getYoutubeWatchUrl(current.youtubeId)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-full border border-amber-200/35 bg-slate-900/80 px-3 py-1.5 text-[11px] font-semibold text-champagne-200 transition hover:border-amber-200 hover:text-white"
            >
              <span>YouTube</span>
              <ExternalLink className="h-3 w-3" />
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close video player"
              className="rounded-full border border-white/15 bg-slate-900/80 p-2 text-slate-200 transition hover:border-amber-200 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Lazy-Mounted Privacy-Enhanced YouTube Playlist Player (CBS segment starts at 8s to skip disclaimer frame) */}
        <div className="relative aspect-video w-full bg-black">
          <iframe
            key={current.youtubeId}
            src={`https://www.youtube-nocookie.com/embed/${current.youtubeId}?autoplay=1&rel=0${
              current.youtubeId === '-6y7QPxJXUQ' ? '&start=8' : ''
            }&playlist=${orderedPlaylistIds}`}
            title={lang === 'en' ? current.titleEn : current.titleEs}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="h-full w-full border-0"
          />
        </div>

        {/* Thumbnail YouTube Playlist Strip */}
        <div className="bg-slate-950/80 px-5 py-3.5 sm:px-6">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-200">
              {lang === 'en'
                ? 'Dr. Todd B. Barsky Official YouTube Playlist (11 Videos)'
                : 'Playlist Oficial del Dr. Todd B. Barsky (11 Videos)'}
            </span>
            <a
              href={CLINIC_CONSTANTS.youtubeVideosUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-champagne-300 hover:underline"
            >
              <span>{CLINIC_CONSTANTS.youtubeHandle}</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          <div className="flex gap-2.5 overflow-x-auto pb-1.5">
            {BARSKY_VIDEOS.map((vid, idx) => {
              const active = vid.youtubeId === current.youtubeId;
              return (
                <button
                  key={vid.youtubeId}
                  type="button"
                  onClick={() => onSelectVideo(vid.youtubeId)}
                  className={`group flex w-48 shrink-0 items-center gap-2.5 rounded-2xl border p-1.5 text-left transition ${
                    active
                      ? 'border-amber-200 bg-champagne-400/20 text-white shadow-md'
                      : 'border-white/12 bg-slate-900/75 text-slate-200 hover:border-amber-200/50 hover:bg-slate-900'
                  }`}
                >
                  <div className="relative h-11 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-950">
                    <img
                      src={getYoutubeThumbUrl(vid.youtubeId)}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover opacity-90 transition group-hover:scale-105 group-hover:opacity-100"
                    />
                    <span
                      className={`absolute inset-0 flex items-center justify-center ${
                        active ? 'bg-slate-950/45' : 'bg-slate-950/25'
                      }`}
                    >
                      <Play className="h-3.5 w-3.5 fill-champagne-300 text-champagne-300" />
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[9px] font-semibold uppercase tracking-wider text-champagne-300">
                      #{String(idx + 1).padStart(2, '0')}
                    </div>
                    <div className="line-clamp-2 text-[11px] font-semibold leading-tight text-white">
                      {lang === 'en' ? vid.titleEn : vid.titleEs}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Sleek Slide-Over YouTube Playlist & Patient Video Q&A Library Drawer       */
/* -------------------------------------------------------------------------- */

interface VideoLibraryDrawerProps {
  lang: Lang;
  open: boolean;
  onClose: () => void;
  onPlayVideo: (youtubeId: string) => void;
}

export function VideoLibraryDrawer({
  lang,
  open,
  onClose,
  onPlayVideo,
}: VideoLibraryDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const pressVideos = BARSKY_VIDEOS.filter((v) => v.category === 'press');
  const qaVideos = BARSKY_VIDEOS.filter((v) => v.category === 'qa');

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-[65] flex justify-end bg-slate-950/85 md:bg-slate-950/55 md:backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Dr. Barsky Official YouTube Playlist"
    >
      <aside
        className="luxury-glass flex h-full w-full max-w-[430px] flex-col border-l border-amber-200/20 p-5 sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-white/12 pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-champagne-300">
              <Film className="h-3.5 w-3.5 text-champagne-400" />
              <span>
                {lang === 'en'
                  ? `Official YouTube Playlist · 11 Videos`
                  : `Playlist Oficial de YouTube · 11 Videos`}
              </span>
            </span>
            <h3 className="mt-1 font-serif text-2xl font-semibold text-white">
              {lang === 'en'
                ? 'Dr. Barsky YouTube Playlist'
                : 'Playlist del Dr. Barsky'}
            </h3>
            <p className="mt-0.5 text-[11px] text-slate-300">
              {CLINIC_CONSTANTS.youtubeHandle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close video library"
            className="rounded-full border border-white/15 bg-slate-900/75 p-2 text-slate-200 hover:border-amber-200 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Top Quick Actions: Play All Playlist + Open Official YouTube Channel */}
        <div className="mt-3.5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              onClose();
              onPlayVideo(BARSKY_VIDEOS[0].youtubeId);
            }}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-champagne-300 via-champagne-400 to-champagne-500 px-3.5 py-2 text-xs font-semibold text-slate-950 shadow-md transition hover:brightness-110"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>
              {lang === 'en' ? 'Play All (11 Videos)' : 'Reproducir Todo (11)'}
            </span>
          </button>

          <a
            href={CLINIC_CONSTANTS.youtubeVideosUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-amber-200/35 bg-slate-950/65 px-3.5 py-2 text-xs font-semibold text-champagne-100 transition hover:border-amber-200/75 hover:text-white"
          >
            <span>{lang === 'en' ? 'YouTube Channel' : 'Canal YouTube'}</span>
            <ExternalLink className="h-3.5 w-3.5 text-champagne-400" />
          </a>
        </div>

        <div className="mt-4 flex-1 space-y-5 overflow-y-auto pr-1">
          {/* Featured Broadcast & Introductions */}
          <div>
            <div className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-champagne-300">
              <Tv className="h-3.5 w-3.5 text-champagne-400" />
              <span>
                {lang === 'en'
                  ? 'Broadcast Feature & Practice Intro (3)'
                  : 'Televisión e Introducción (3)'}
              </span>
            </div>
            <div className="space-y-2">
              {pressVideos.map((vid) => (
                <button
                  key={vid.youtubeId}
                  type="button"
                  onClick={() => {
                    onClose();
                    onPlayVideo(vid.youtubeId);
                  }}
                  className="group flex w-full items-start gap-3 rounded-2xl border border-amber-200/25 bg-amber-200/10 p-2.5 text-left transition hover:border-amber-200/60 hover:bg-amber-200/15"
                >
                  <div className="relative h-14 w-24 shrink-0 overflow-hidden rounded-xl border border-amber-200/30 bg-slate-950">
                    <img
                      src={getYoutubeThumbUrl(vid.youtubeId)}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover transition group-hover:scale-105"
                    />
                    <span className="absolute inset-0 flex items-center justify-center bg-slate-950/30">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-champagne-400 text-slate-950 shadow">
                        <Play className="h-3 w-3 fill-current" />
                      </span>
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-champagne-300">
                      {vid.durationHint}
                    </div>
                    <div className="text-xs font-semibold text-white group-hover:text-champagne-100">
                      {lang === 'en' ? vid.titleEn : vid.titleEs}
                    </div>
                    <div className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-slate-200">
                      {lang === 'en' ? vid.subtitleEn : vid.subtitleEs}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* 8 Clinical Prosthodontic Q&A Episodes */}
          <div>
            <div className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-300">
              {lang === 'en'
                ? 'Specialist Clinical Q&A Playlist (8 Episodes)'
                : 'Preguntas Frecuentes al Especialista (8)'}
            </div>
            <div className="space-y-2">
              {qaVideos.map((vid) => (
                <button
                  key={vid.youtubeId}
                  type="button"
                  onClick={() => {
                    onClose();
                    onPlayVideo(vid.youtubeId);
                  }}
                  className="group flex w-full items-start gap-3 rounded-2xl border border-white/12 bg-slate-950/55 p-2.5 text-left transition hover:border-amber-200/45 hover:bg-slate-900/80"
                >
                  <div className="relative h-14 w-24 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-slate-950">
                    <img
                      src={getYoutubeThumbUrl(vid.youtubeId)}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover transition group-hover:scale-105"
                    />
                    <span className="absolute inset-0 flex items-center justify-center bg-slate-950/30">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full border border-amber-200/50 bg-slate-950/80 text-champagne-300 group-hover:bg-champagne-400 group-hover:text-slate-950">
                        <Play className="h-2.5 w-2.5 fill-current" />
                      </span>
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-champagne-300">
                      {vid.durationHint}
                    </div>
                    <div className="text-xs font-semibold text-white">
                      {lang === 'en' ? vid.titleEn : vid.titleEs}
                    </div>
                    <div className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-slate-300">
                      {lang === 'en' ? vid.subtitleEn : vid.subtitleEs}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
