'use client';

import React from 'react';
import {
  Sparkles,
  CheckCircle2,
  Microscope,
  ShieldCheck,
  ArrowRight,
  Layers,
  Play,
} from 'lucide-react';
import FocusHudCard from './FocusHudCard';
import {
  SPECIALTY_CASES,
  UI_COPY,
  getVideoByYoutubeId,
  type Lang,
  type SpecialtyId,
} from '@/lib/clinicData';

interface CaseSimulatorSectionProps {
  lang: Lang;
  activeSpecialty: SpecialtyId;
  onSelectSpecialty: (id: SpecialtyId) => void;
  onSelectForConsult: (interestLabel: string) => void;
  onPlayVideo: (youtubeId: string) => void;
}

const INTEREST_MAP: Record<SpecialtyId, string> = {
  'full-mouth': 'Full-Mouth Restoration',
  implants: 'Dental Implants / Crowns',
  veneers: 'Porcelain Veneers',
  sedation: 'Sedation / General Care',
  invisalign: 'Invisalign / Cosmetic',
};

const SHORT_CHIP_LABELS: Record<string, { en: string; es: string }> = {
  edODwAuUrDk: { en: 'Dr. Barsky at Work', es: 'Dr. Barsky en Acción' },
  O5GxMnksXVk: { en: 'Dentures in a Day / Digital', es: 'Prótesis en un Día' },
  DopOykfBycA: { en: 'Dental Crowns Q&A', es: 'Coronas Dentales' },
  YyIrk74EkhA: { en: 'Tooth Structure Q&A', es: 'Estructura Dental' },
  BD4yH1EccDI: { en: 'Veneers Timeline Q&A', es: 'Tiempos de Carillas' },
  ayBFc68zGZk: { en: 'Suite 116 Intro', es: 'Intro Suite 116' },
};

export default function CaseSimulatorSection({
  lang,
  activeSpecialty,
  onSelectSpecialty,
  onSelectForConsult,
  onPlayVideo,
}: CaseSimulatorSectionProps) {
  const copy = UI_COPY[lang].caseLab;
  const current =
    SPECIALTY_CASES.find((c) => c.id === activeSpecialty) ?? SPECIALTY_CASES[0];
  const localized = current[lang];

  return (
    <section
      id="case-lab"
      className="pointer-events-none relative mx-auto w-full max-w-7xl px-4 pb-28 sm:px-6 lg:px-10"
    >
      {/* Compact Left 32% Floating HUD Rail — Center & Right 68% Completely Open for 3D Implant */}
      <FocusHudCard
        panToward="right"
        outerClassName="w-full max-w-[385px]"
        className="rounded-3xl p-5 sm:p-6"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/30 bg-amber-200/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-champagne-200">
            <Layers className="h-3 w-3 text-champagne-400" />
            <span>{lang === 'en' ? '3D Case Lab' : 'Laboratorio 3D'}</span>
          </span>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
            ● Live 3D Sync
          </span>
        </div>

        <h2 className="mt-2.5 font-serif text-2xl font-semibold leading-snug text-white">
          {copy.heading}
        </h2>

        {/* Compact Stacked Specialty Pill Selector */}
        <div className="mt-3 flex flex-wrap gap-1.5" role="tablist">
          {SPECIALTY_CASES.map((spec, idx) => {
            const isSelected = spec.id === activeSpecialty;
            return (
              <button
                key={spec.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => onSelectSpecialty(spec.id)}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                  isSelected
                    ? 'border-amber-200/80 bg-champagne-400 text-slate-950 shadow-md'
                    : 'border-white/15 bg-slate-950/45 text-slate-200 hover:border-amber-200/40 hover:text-champagne-200'
                }`}
              >
                0{idx + 1} · {spec[lang].tabLabel}
              </button>
            );
          })}
        </div>

        {/* Active Specialty Clinical Summary */}
        <div className="mt-3.5 border-t border-white/12 pt-3.5">
          <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-champagne-300">
            {localized.badge}
          </div>
          <h3 className="mt-0.5 font-serif text-xl font-semibold text-white">
            {localized.title}
          </h3>

          {/* Compact Dr. Barsky Video Trigger + Related Q&A Chips */}
          <div className="mt-2.5 space-y-1.5">
            <button
              type="button"
              onClick={() => onPlayVideo(current.primaryVideoId)}
              className="inline-flex w-full items-center justify-between gap-2 rounded-xl border border-amber-200/40 bg-amber-200/12 px-3 py-2 text-left text-xs font-semibold text-champagne-100 transition hover:border-amber-200/80 hover:bg-amber-200/20"
            >
              <span className="inline-flex items-center gap-2">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-champagne-400 text-slate-950">
                  <Play className="h-2.5 w-2.5 fill-current" />
                </span>
                <span className="hud-fast-read">
                  {localized.primaryVideoLabel}
                </span>
              </span>
              <span className="text-[10px] uppercase tracking-wider text-champagne-300">
                Video
              </span>
            </button>

            {current.secondaryVideoIds.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {current.secondaryVideoIds.map((vidId) => {
                  const chip = SHORT_CHIP_LABELS[vidId];
                  const fallback = getVideoByYoutubeId(vidId);
                  const text = chip
                    ? chip[lang]
                    : lang === 'en'
                    ? fallback.titleEn
                    : fallback.titleEs;
                  return (
                    <button
                      key={vidId}
                      type="button"
                      onClick={() => onPlayVideo(vidId)}
                      className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-slate-950/55 px-2.5 py-1 text-[10px] font-medium text-slate-200 transition hover:border-amber-200/50 hover:text-champagne-200"
                    >
                      <Play className="h-2.5 w-2.5 fill-champagne-300 text-champagne-300" />
                      <span>{text}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-3 space-y-2">
            <div className="rounded-xl border border-white/10 bg-slate-950/45 p-2.5">
              <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-champagne-300">
                <Microscope className="h-3.5 w-3.5 text-champagne-400" />
                <span>{copy.rootCauseLabel}</span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-100">
                {localized.rootCause}
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-slate-950/45 p-2.5">
              <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-sky-300">
                <Sparkles className="h-3.5 w-3.5 text-sky-400" />
                <span>{copy.approachLabel}</span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-100">
                {localized.clinicalApproach}
              </p>
            </div>

            <div className="rounded-xl border border-emerald-300/25 bg-emerald-950/35 p-2.5">
              <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                <span>{copy.proofLabel}</span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-100">
                “{localized.patientProof}”
              </p>
              <div className="mt-1 flex items-center gap-1 text-[10px] font-semibold text-champagne-200">
                <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                <span>{localized.proofAuthor}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onSelectForConsult(INTEREST_MAP[activeSpecialty])}
            className="mt-3.5 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-champagne-300 via-champagne-400 to-champagne-500 px-4 py-2.5 text-xs font-semibold text-slate-950 shadow-md transition hover:brightness-110"
          >
            <span>
              {lang === 'en'
                ? `Consult on ${localized.tabLabel}`
                : `Consultar: ${localized.tabLabel}`}
            </span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </FocusHudCard>
    </section>
  );
}
