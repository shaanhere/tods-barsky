'use client';

import React, { useState } from 'react';
import { Phone, Globe, Menu, X, CalendarCheck, ListVideo } from 'lucide-react';
import { CLINIC_CONSTANTS, UI_COPY, type Lang } from '@/lib/clinicData';

interface NavbarProps {
  lang: Lang;
  onToggleLang: () => void;
  hiddenForTour: boolean;
  onNavigateSection: (sectionId: string) => void;
  onOpenVideoDrawer: () => void;
}

export default function Navbar({
  lang,
  onToggleLang,
  hiddenForTour,
  onNavigateSection,
  onOpenVideoDrawer,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = UI_COPY[lang].nav;

  const navItems = [
    { label: t.specialties, id: 'case-lab' },
    { label: t.team, id: 'doctors-team' },
    { label: t.stories, id: 'patient-stories' },
    { label: t.consultation, id: 'consultation' },
  ];

  const handleNav = (id: string) => {
    setMobileOpen(false);
    onNavigateSection(id);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        hiddenForTour
          ? 'pointer-events-none -translate-y-full opacity-0'
          : 'pointer-events-auto translate-y-0 opacity-100'
      }`}
    >
      <nav
        aria-label="Primary Navigation"
        className="flex h-14 w-full items-center justify-between gap-2 border-b border-amber-200/15 bg-slate-950/90 px-3 sm:px-6 md:bg-slate-950/55 md:backdrop-blur-md lg:px-8"
      >
        {/* Slim Brand Lockup (single-line tightened on mobile so it never wraps into two tall lines) */}
        <button
          type="button"
          onClick={() => handleNav('hero')}
          className="flex min-w-0 items-baseline gap-2.5 text-left focus:outline-none"
        >
          <span className="truncate whitespace-nowrap font-serif text-sm font-semibold tracking-[0.06em] text-champagne-100 sm:text-lg sm:tracking-[0.12em]">
            {CLINIC_CONSTANTS.name}
          </span>
          <span className="hidden text-[10px] font-medium uppercase tracking-[0.18em] text-champagne-300/85 2xl:inline">
            {CLINIC_CONSTANTS.subtitle}
          </span>
        </button>

        {/* Slim Desktop Links + Patient Video Library Trigger */}
        <div className="hidden items-center gap-4 xl:flex">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className="text-[11px] font-medium tracking-wide text-slate-200 transition-colors hover:text-champagne-300"
            >
              {item.label}
            </button>
          ))}

          <button
            type="button"
            onClick={onOpenVideoDrawer}
            className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/35 bg-amber-200/10 px-3 py-1 text-[11px] font-semibold text-champagne-100 transition hover:border-amber-200/70 hover:bg-amber-200/20"
          >
            <ListVideo className="h-3.5 w-3.5 text-champagne-300" />
            <span>{t.videoLibrary}</span>
          </button>
        </div>

        {/* Compact Actions */}
        <div className="hidden items-center gap-2 lg:flex">
          <button
            type="button"
            onClick={onOpenVideoDrawer}
            className="inline-flex items-center gap-1 rounded-full border border-amber-200/35 bg-amber-200/10 px-2.5 py-1 text-[11px] font-semibold text-champagne-100 xl:hidden"
          >
            <ListVideo className="h-3.5 w-3.5 text-champagne-300" />
            <span>YT Playlist (11)</span>
          </button>

          <button
            type="button"
            onClick={onToggleLang}
            aria-label="Toggle English or Spanish language"
            className="inline-flex items-center gap-1 rounded-full border border-amber-200/25 bg-slate-950/50 px-2.5 py-1 text-[11px] font-semibold tracking-wider text-champagne-200 transition hover:border-amber-200/60"
          >
            <Globe className="h-3 w-3 text-champagne-400" />
            <span>{lang === 'en' ? 'EN / ES' : 'ES / EN'}</span>
          </button>

          <a
            href={CLINIC_CONSTANTS.phoneHref}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-medium text-slate-100 transition hover:border-amber-200/40 hover:text-champagne-200"
          >
            <Phone className="h-3 w-3 text-champagne-400" />
            <span>{CLINIC_CONSTANTS.phoneDisplay}</span>
          </a>

          <button
            type="button"
            onClick={() => handleNav('consultation')}
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-champagne-300 via-champagne-400 to-champagne-500 px-3.5 py-1.5 text-[11px] font-semibold tracking-wide text-slate-950 shadow-md transition hover:brightness-110"
          >
            <CalendarCheck className="h-3.5 w-3.5" />
            <span>{t.cta}</span>
          </button>
        </div>

        {/* Mobile Controls */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2 lg:hidden">
          <button
            type="button"
            onClick={onOpenVideoDrawer}
            className="inline-flex items-center gap-1 rounded-full border border-amber-200/35 bg-amber-200/10 px-2.5 py-1 text-[10px] font-semibold text-champagne-100"
          >
            <ListVideo className="h-3 w-3 text-champagne-300" />
            <span>YT (11)</span>
          </button>
          <button
            type="button"
            onClick={onToggleLang}
            className="rounded-full border border-amber-200/25 bg-slate-950/60 px-2.5 py-1 text-[10px] font-semibold text-champagne-200"
          >
            {lang === 'en' ? 'EN/ES' : 'ES/EN'}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle Menu"
            className="rounded-lg border border-white/15 bg-slate-950/60 p-1.5 text-slate-100"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </nav>

      {/* Compact Mobile Dropdown */}
      {mobileOpen && (
        <div className="luxury-glass mx-3 mt-2 rounded-2xl p-3.5 lg:hidden">
          <div className="flex flex-col gap-1.5">
            {navItems.map((item) => (
              <button
                key={`${item.id}-m`}
                type="button"
                onClick={() => handleNav(item.id)}
                className="rounded-lg px-3 py-1.5 text-left text-xs font-medium text-slate-100 hover:bg-white/10"
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenVideoDrawer();
              }}
              className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-left text-xs font-semibold text-champagne-200 hover:bg-white/10"
            >
              <ListVideo className="h-3.5 w-3.5 text-champagne-300" />
              <span>{t.videoLibrary}</span>
            </button>
            <div className="mt-2 flex gap-2 border-t border-white/10 pt-2.5">
              <a
                href={CLINIC_CONSTANTS.phoneHref}
                className="flex-1 rounded-lg border border-white/15 bg-white/5 py-2 text-center text-xs font-semibold text-slate-100"
              >
                {CLINIC_CONSTANTS.phoneDisplay}
              </a>
              <button
                type="button"
                onClick={() => handleNav('consultation')}
                className="flex-1 rounded-lg bg-gradient-to-r from-champagne-300 to-champagne-500 py-2 text-center text-xs font-semibold text-slate-950"
              >
                {t.cta}
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
