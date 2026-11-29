'use client';

import React, { useState } from 'react';
import { ChevronDown, ShieldCheck } from 'lucide-react';
import FocusHudCard from './FocusHudCard';
import { UI_COPY, type Lang } from '@/lib/clinicData';

interface TransparencySectionProps {
  lang: Lang;
}

export default function TransparencySection({
  lang,
}: TransparencySectionProps) {
  const [openIdx, setOpenIdx] = useState<number>(0);
  const t = UI_COPY[lang].transparency;

  return (
    <FocusHudCard
      panToward="right"
      outerClassName="w-full max-w-[395px]"
      className="rounded-3xl p-4 sm:p-6"
    >
      <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/30 bg-amber-200/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-champagne-200">
        <ShieldCheck className="h-3 w-3 text-champagne-400" />
        <span>{t.eyebrow}</span>
      </div>

      <h2 className="mt-2 font-serif text-xl font-semibold leading-snug text-white sm:text-2xl">
        {t.title}
      </h2>
      <p className="hud-read-16 mt-1.5 text-xs leading-relaxed text-slate-200">
        {t.subtitle}
      </p>

      {/* Compact 3-Item Accordion */}
      <div className="mt-auto space-y-2 pt-3.5">
        {t.pillars.map((pillar, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div
              key={pillar.step}
              className="overflow-hidden rounded-2xl border border-white/12 bg-slate-950/45 transition-colors duration-300 hover:border-amber-200/40"
            >
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left"
              >
                <div className="flex items-center gap-2.5">
                  <span className="font-serif text-base font-semibold text-champagne-300">
                    {pillar.step}
                  </span>
                  <span className="hud-read-16 text-xs font-semibold text-white">
                    {pillar.title}
                  </span>
                </div>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-champagne-300 transition-transform duration-300 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <div className="hud-read-16 border-t border-white/10 px-3.5 pb-3 pt-2 text-xs leading-relaxed text-slate-200">
                  {pillar.body}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </FocusHudCard>
  );
}
