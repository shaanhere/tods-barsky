'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Accessibility,
  CreditCard,
  CalendarCheck,
  CheckCircle2,
  AlertCircle,
  Minus,
  Plus,
  SlidersHorizontal,
  UserCheck,
} from 'lucide-react';
import SouthMiamiMap from './SouthMiamiMap';
import FocusHudCard, { useHudCardExpanded } from './FocusHudCard';
import { CLINIC_CONSTANTS, UI_COPY, type Lang } from '@/lib/clinicData';

interface BookingMapFooterProps {
  lang: Lang;
  preselectedInterest: string | null;
}

interface FormErrors {
  fullName?: string;
  phone?: string;
  email?: string;
  date?: string;
  time?: string;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function toDateInputString(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

function getNextWeekday(from: Date): Date {
  const next = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const dow = next.getDay();
  if (dow === 6) {
    next.setDate(next.getDate() + 2);
  } else if (dow === 0) {
    next.setDate(next.getDate() + 1);
  }
  return next;
}

function parseTimeMins(hhmm: string): number {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return 600;
  return h * 60 + m;
}

function minsToHHMM(totalMins: number): string {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, Math.round(totalMins)));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${pad2(h)}:${pad2(m)}`;
}

function formatMins12h(totalMins: number): string {
  const h24 = Math.floor(totalMins / 60) % 24;
  const m = totalMins % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${pad2(m)} ${period}`;
}

function formatReadableDate(yyyyMmDd: string, lang: Lang): string {
  if (!yyyyMmDd) return '';
  const parts = yyyyMmDd.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return yyyyMmDd;
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  return d.toLocaleDateString(lang === 'en' ? 'en-US' : 'es-ES', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function BookingCardContent({
  lang,
  preselectedInterest,
}: BookingMapFooterProps) {
  const isExpanded = useHudCardExpanded();
  const t = UI_COPY[lang].booking;

  const [panelTab, setPanelTab] = useState<'consult' | 'map'>('consult');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [interest, setInterest] = useState<string>(t.interests[0]);
  const [specialistIdx, setSpecialistIdx] = useState<number>(0);
  const [minDate, setMinDate] = useState<string>('');
  const [preferredDate, setPreferredDate] = useState<string>('');
  const [startTime, setStartTime] = useState<string>('10:00');
  const [durationMins, setDurationMins] = useState<30 | 45 | 60>(45);
  const [hasXrays, setHasXrays] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const now = new Date();
    const tomorrow = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + 1
    );
    setMinDate(toDateInputString(now));
    setPreferredDate(toDateInputString(getNextWeekday(tomorrow)));
  }, []);

  useEffect(() => {
    if (preselectedInterest) {
      setInterest(preselectedInterest);
      setPanelTab('consult');
    }
  }, [preselectedInterest]);

  const dayMeta = useMemo(() => {
    if (!preferredDate) {
      return {
        isWeekend: false,
        isFriday: false,
        openMins: 8 * 60 + 30,
        closeMins: 17 * 60 + 30,
      };
    }
    const [y, m, d] = preferredDate.split('-').map(Number);
    const dt = new Date(y, (m || 1) - 1, d || 1);
    const dow = dt.getDay();
    const isWeekend = dow === 0 || dow === 6;
    const isFriday = dow === 5;
    const openMins = isFriday ? 9 * 60 : 8 * 60 + 30;
    const closeMins = isFriday ? 12 * 60 : 17 * 60 + 30;
    return { isWeekend, isFriday, openMins, closeMins };
  }, [preferredDate]);

  const maxStartMins = Math.max(
    dayMeta.openMins,
    dayMeta.closeMins - durationMins
  );
  const startMins = parseTimeMins(startTime);
  const endMins = startMins + durationMins;

  useEffect(() => {
    if (dayMeta.isWeekend) return;
    if (startMins < dayMeta.openMins) {
      setStartTime(minsToHHMM(dayMeta.openMins));
    } else if (startMins > maxStartMins) {
      setStartTime(minsToHHMM(dayMeta.isFriday ? 10 * 60 : maxStartMins));
    }
  }, [
    dayMeta.isFriday,
    dayMeta.isWeekend,
    dayMeta.openMins,
    maxStartMins,
    startMins,
  ]);

  const quickSlots = useMemo(() => {
    if (dayMeta.isFriday) {
      return [9 * 60, 9 * 60 + 45, 10 * 60 + 30, 11 * 60].filter(
        (m) => m <= maxStartMins
      );
    }
    return [
      9 * 60,
      10 * 60 + 30,
      11 * 60 + 30,
      13 * 60 + 30,
      15 * 60,
      16 * 60 + 30,
    ].filter((m) => m <= maxStartMins);
  }, [dayMeta.isFriday, maxStartMins]);

  const adjustTimeBy = (deltaMins: number) => {
    const next = Math.max(
      dayMeta.openMins,
      Math.min(maxStartMins, startMins + deltaMins)
    );
    setStartTime(minsToHHMM(next));
    setTouched((p) => ({ ...p, time: true }));
  };

  const handleJumpNextWeekday = () => {
    const base = preferredDate
      ? (() => {
          const [y, m, d] = preferredDate.split('-').map(Number);
          return new Date(y, m - 1, d);
        })()
      : new Date();
    setPreferredDate(toDateInputString(getNextWeekday(base)));
  };

  const validate = (): FormErrors => {
    const errs: FormErrors = {};
    if (fullName.trim().length < 2) {
      errs.fullName =
        lang === 'en' ? 'Enter your full name.' : 'Ingrese su nombre completo.';
    }
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10) {
      errs.phone =
        lang === 'en'
          ? 'Enter a valid 10-digit phone.'
          : 'Ingrese un teléfono válido.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email =
        lang === 'en'
          ? 'Enter a valid email address.'
          : 'Ingrese un correo válido.';
    }
    if (dayMeta.isWeekend) {
      errs.date = t.weekendWarning;
    }
    if (startMins < dayMeta.openMins || startMins > maxStartMins) {
      errs.time =
        lang === 'en'
          ? `Select a start time between ${formatMins12h(
              dayMeta.openMins
            )} and ${formatMins12h(maxStartMins)}.`
          : `Elija una hora entre ${formatMins12h(
              dayMeta.openMins
            )} y ${formatMins12h(maxStartMins)}.`;
    }
    return errs;
  };

  const errors = validate();
  const isValid = Object.keys(errors).length === 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({
      fullName: true,
      phone: true,
      email: true,
      date: true,
      time: true,
    });
    if (!isValid) return;
    setSubmitted(true);
  };

  const handleReset = () => {
    setFullName('');
    setPhone('');
    setEmail('');
    setHasXrays(false);
    setTouched({});
    setSubmitted(false);
  };

  const selectedSpecialist =
    t.specialists[specialistIdx] ?? t.specialists[0];

  return (
    <div className="flex flex-1 flex-col">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-block rounded-full border border-amber-200/30 bg-amber-200/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-champagne-200">
            {t.eyebrow}
          </span>
          <div className="flex items-center gap-2 text-[11px] font-semibold text-champagne-300">
            <a href={CLINIC_CONSTANTS.phoneHref} className="hover:underline">
              {CLINIC_CONSTANTS.phoneDisplay}
            </a>
            <span className="text-slate-500">·</span>
            <a href={CLINIC_CONSTANTS.emailHref} className="hover:underline">
              {CLINIC_CONSTANTS.email}
            </a>
          </div>
        </div>

        <h2 className="mt-1 font-serif text-xl font-semibold leading-tight text-white sm:text-2xl">
          {t.heading}
        </h2>

        {/* Clean Toggle Tab: [Book Consult] | [Map & Hours] */}
        <div className="mt-2 grid grid-cols-2 gap-1.5 rounded-2xl border border-white/12 bg-slate-950/55 p-1">
          <button
            type="button"
            onClick={() => setPanelTab('consult')}
            className={`rounded-xl py-1 text-xs font-semibold transition ${
              panelTab === 'consult'
                ? 'bg-champagne-400 text-slate-950 shadow-sm'
                : 'text-slate-200 hover:bg-white/10'
            }`}
          >
            {lang === 'en' ? 'Book Consult' : 'Solicitar Cita'}
          </button>
          <button
            type="button"
            onClick={() => setPanelTab('map')}
            className={`rounded-xl py-1 text-xs font-semibold transition ${
              panelTab === 'map'
                ? 'bg-champagne-400 text-slate-950 shadow-sm'
                : 'text-slate-200 hover:bg-white/10'
            }`}
          >
            {lang === 'en' ? 'Map & Hours' : 'Mapa y Horario'}
          </button>
        </div>
      </div>

      {panelTab === 'consult' ? (
        submitted ? (
          <div className="mt-2.5 flex flex-1 flex-col justify-between rounded-2xl border border-emerald-400/35 bg-emerald-950/45 p-3.5 text-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                <h3 className="font-serif text-lg font-semibold text-white">
                  {t.successTitle}
                </h3>
              </div>
              <p className="hud-read-15 mt-1.5 text-xs leading-relaxed text-slate-200">
                {t.successBody}
              </p>
              <div className="mt-2.5 space-y-1 rounded-xl border border-white/10 bg-slate-950/65 p-2.5 text-xs text-slate-200">
                <div>
                  <strong className="text-champagne-200">Patient:</strong>{' '}
                  {fullName} ({phone})
                </div>
                <div>
                  <strong className="text-champagne-200">Consultant:</strong>{' '}
                  {selectedSpecialist}
                </div>
                <div>
                  <strong className="text-champagne-200">
                    Requested Slot:
                  </strong>{' '}
                  {formatReadableDate(preferredDate, lang)} ·{' '}
                  {formatMins12h(startMins)} – {formatMins12h(endMins)} (
                  {durationMins} min)
                </div>
                <div>
                  <strong className="text-champagne-200">Focus:</strong>{' '}
                  {interest}
                </div>
                <div>
                  <strong className="text-champagne-200">X-Rays:</strong>{' '}
                  {hasXrays ? 'Ready to share' : 'None noted'}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="mt-2.5 self-start rounded-full border border-amber-200/40 px-4 py-1 text-xs font-semibold text-champagne-200 hover:bg-white/10"
            >
              {t.resetBtn}
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="mt-2 flex flex-1 flex-col"
          >
            <div className="space-y-1.5">
              {/* Row 1: Name + Phone (+ Email in 3rd col when expanded to 46vw) — always stacked 1-col on mobile */}
              <div
                className={
                  isExpanded
                    ? 'grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-2'
                    : 'grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-2'
                }
              >
                <div>
                  <label
                    htmlFor="consult-name"
                    className="block truncate text-[9.5px] font-semibold uppercase tracking-wider text-slate-200"
                  >
                    {t.nameLabel} *
                  </label>
                  <input
                    id="consult-name"
                    type="text"
                    value={fullName}
                    onBlur={() => setTouched((p) => ({ ...p, fullName: true }))}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={t.namePlaceholder}
                    className="mt-0.5 h-8 w-full rounded-xl border border-white/15 bg-slate-950/65 px-2.5 text-xs text-white placeholder-slate-400 focus:border-amber-200 focus:outline-none"
                  />
                  {touched.fullName && errors.fullName && (
                    <p className="mt-0.5 flex items-center gap-1 text-[10px] text-rose-300">
                      <AlertCircle className="h-3 w-3 shrink-0" />
                      <span>{errors.fullName}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="consult-phone"
                    className="block truncate text-[9.5px] font-semibold uppercase tracking-wider text-slate-200"
                  >
                    {t.phoneLabel} *
                  </label>
                  <input
                    id="consult-phone"
                    type="tel"
                    value={phone}
                    onBlur={() => setTouched((p) => ({ ...p, phone: true }))}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={t.phonePlaceholder}
                    className="mt-0.5 h-8 w-full rounded-xl border border-white/15 bg-slate-950/65 px-2.5 text-xs text-white placeholder-slate-400 focus:border-amber-200 focus:outline-none"
                  />
                  {touched.phone && errors.phone && (
                    <p className="mt-0.5 flex items-center gap-1 text-[10px] text-rose-300">
                      <AlertCircle className="h-3 w-3 shrink-0" />
                      <span>{errors.phone}</span>
                    </p>
                  )}
                </div>

                {isExpanded && (
                  <div>
                    <label
                      htmlFor="consult-email"
                      className="block truncate text-[9.5px] font-semibold uppercase tracking-wider text-slate-200"
                    >
                      {t.emailLabel} *
                    </label>
                    <input
                      id="consult-email"
                      type="email"
                      value={email}
                      onBlur={() => setTouched((p) => ({ ...p, email: true }))}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t.emailPlaceholder}
                      className="mt-0.5 h-8 w-full rounded-xl border border-white/15 bg-slate-950/65 px-2.5 text-xs text-white placeholder-slate-400 focus:border-amber-200 focus:outline-none"
                    />
                    {touched.email && errors.email && (
                      <p className="mt-0.5 flex items-center gap-1 text-[10px] text-rose-300">
                        <AlertCircle className="h-3 w-3 shrink-0" />
                        <span>{errors.email}</span>
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Row 2: Email (when resting) + Specialist + Clinical Focus — always stacked 1-col on mobile */}
              <div
                className={
                  isExpanded
                    ? 'grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-2'
                    : 'grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-1.5'
                }
              >
                {!isExpanded && (
                  <div>
                    <label
                      htmlFor="consult-email"
                      className="block truncate text-[9.5px] font-semibold uppercase tracking-wider text-slate-200"
                    >
                      {t.emailLabel} *
                    </label>
                    <input
                      id="consult-email"
                      type="email"
                      value={email}
                      onBlur={() => setTouched((p) => ({ ...p, email: true }))}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t.emailPlaceholder}
                      className="mt-0.5 h-8 w-full rounded-xl border border-white/15 bg-slate-950/65 px-2 text-xs text-white placeholder-slate-400 focus:border-amber-200 focus:outline-none"
                    />
                    {touched.email && errors.email && (
                      <p className="mt-0.5 flex items-center gap-1 text-[10px] text-rose-300">
                        <AlertCircle className="h-3 w-3 shrink-0" />
                        <span>{errors.email}</span>
                      </p>
                    )}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="consult-specialist"
                    className="flex items-center gap-1 truncate text-[9.5px] font-semibold uppercase tracking-wider text-slate-200"
                  >
                    <UserCheck className="h-3 w-3 shrink-0 text-champagne-400" />
                    <span className="truncate">{t.specialistLabel}</span>
                  </label>
                  <select
                    id="consult-specialist"
                    value={specialistIdx}
                    onChange={(e) => setSpecialistIdx(Number(e.target.value))}
                    className="mt-0.5 h-8 w-full rounded-xl border border-white/15 bg-slate-950/80 px-2 text-xs text-white focus:border-amber-200 focus:outline-none"
                  >
                    {t.specialists.map((doc, idx) => (
                      <option key={doc} value={idx} className="bg-slate-900">
                        {doc}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="consult-interest"
                    className="block truncate text-[9.5px] font-semibold uppercase tracking-wider text-slate-200"
                  >
                    {t.interestLabel}
                  </label>
                  <select
                    id="consult-interest"
                    value={interest}
                    onChange={(e) => setInterest(e.target.value)}
                    className="mt-0.5 h-8 w-full rounded-xl border border-white/15 bg-slate-950/80 px-2 text-xs text-white focus:border-amber-200 focus:outline-none"
                  >
                    {t.interests.map((opt) => (
                      <option key={opt} value={opt} className="bg-slate-900">
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Adjustable Consultation Date, Exact Time & Duration Panel (Constant row structure = zero vertical shift!) */}
              <div className="space-y-1.5 rounded-2xl border border-amber-200/25 bg-slate-950/60 p-2.5">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-champagne-200">
                    <SlidersHorizontal className="h-3 w-3 text-champagne-400" />
                    <span>{t.timeLabel}</span>
                  </span>
                  <span className="rounded-full border border-amber-200/35 bg-amber-200/12 px-2 py-0.5 text-[10px] font-semibold text-champagne-100">
                    {formatMins12h(startMins)} – {formatMins12h(endMins)} EST
                  </span>
                </div>

                {/* Mobile: Clean stacked rows (Date, Time Stepper, Duration); Desktop: Constant 12-col row */}
                <div className="flex flex-col gap-3 md:grid md:grid-cols-12 md:gap-1.5">
                  <div className="md:col-span-4">
                    <label
                      htmlFor="consult-date"
                      className="block truncate text-[10px] font-medium text-slate-300 md:text-[9.5px]"
                    >
                      {t.dateLabel}
                    </label>
                    <input
                      id="consult-date"
                      type="date"
                      min={minDate}
                      value={preferredDate}
                      onChange={(e) => {
                        setPreferredDate(e.target.value);
                        setTouched((p) => ({ ...p, date: true }));
                      }}
                      className="mt-0.5 h-9 w-full rounded-lg border border-white/15 bg-slate-900/90 px-2 text-xs text-white [color-scheme:dark] focus:border-amber-200 focus:outline-none md:h-7 md:px-1.5 md:text-[11px]"
                    />
                  </div>

                  <div className="md:col-span-5">
                    <label
                      htmlFor="consult-time"
                      className="block truncate text-[10px] font-medium text-slate-300 md:text-[9.5px]"
                    >
                      {dayMeta.isFriday
                        ? t.fridayHoursHint
                        : t.weekdayHoursHint}
                    </label>
                    <div className="mt-0.5 flex items-center gap-1 md:gap-0.5">
                      <button
                        type="button"
                        onClick={() => adjustTimeBy(-15)}
                        disabled={startMins <= dayMeta.openMins}
                        aria-label="Earlier by 15 minutes"
                        title="-15 min"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-slate-900/90 text-champagne-200 transition hover:border-amber-200/60 hover:bg-white/10 disabled:opacity-35 md:h-7 md:w-6"
                      >
                        <Minus className="h-3.5 w-3.5 md:h-3 md:w-3" />
                      </button>

                      <input
                        id="consult-time"
                        type="time"
                        step={900}
                        min={minsToHHMM(dayMeta.openMins)}
                        max={minsToHHMM(maxStartMins)}
                        value={startTime}
                        onChange={(e) => {
                          setStartTime(e.target.value);
                          setTouched((p) => ({ ...p, time: true }));
                        }}
                        className="h-9 w-full min-w-0 flex-1 rounded-lg border border-white/15 bg-slate-900/90 px-2 text-center text-xs font-semibold text-white [color-scheme:dark] focus:border-amber-200 focus:outline-none md:h-7 md:px-1 md:text-[11px]"
                      />

                      <button
                        type="button"
                        onClick={() => adjustTimeBy(15)}
                        disabled={startMins >= maxStartMins}
                        aria-label="Later by 15 minutes"
                        title="+15 min"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-slate-900/90 text-champagne-200 transition hover:border-amber-200/60 hover:bg-white/10 disabled:opacity-35 md:h-7 md:w-6"
                      >
                        <Plus className="h-3.5 w-3.5 md:h-3 md:w-3" />
                      </button>
                    </div>
                  </div>

                  <div className="md:col-span-3">
                    <div className="truncate text-[10px] font-medium text-slate-300 md:text-[9.5px]">
                      {t.durationLabel}
                    </div>
                    <div className="mt-0.5 grid grid-cols-3 gap-1.5 md:gap-0.5">
                      {t.durations.map((dObj) => {
                        const active = durationMins === dObj.mins;
                        return (
                          <button
                            key={dObj.mins}
                            type="button"
                            onClick={() =>
                              setDurationMins(dObj.mins as 30 | 45 | 60)
                            }
                            className={`flex h-9 items-center justify-center rounded-lg border text-xs font-semibold transition md:h-7 md:text-[10px] ${
                              active
                                ? 'border-amber-200/80 bg-champagne-400/20 text-champagne-100'
                                : 'border-white/12 bg-slate-900/70 text-slate-300 hover:border-white/30'
                            }`}
                          >
                            {dObj.mins}m
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Weekend Warning + 1-Click Next Weekday Helper */}
                {dayMeta.isWeekend && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-300/40 bg-amber-950/45 px-2.5 py-1 text-[11px] text-amber-100">
                    <span className="flex items-center gap-1.5">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                      <span>{t.weekendWarning}</span>
                    </span>
                    <button
                      type="button"
                      onClick={handleJumpNextWeekday}
                      className="rounded-full bg-champagne-400 px-2.5 py-0.5 text-[10px] font-semibold text-slate-950 hover:brightness-110"
                    >
                      {t.nextWeekdayBtn}
                    </button>
                  </div>
                )}

                {/* Smooth Interactive Time Slider + Quick Slot Chips */}
                {!dayMeta.isWeekend && (
                  <div>
                    <input
                      type="range"
                      aria-label={t.timeLabel}
                      min={dayMeta.openMins}
                      max={maxStartMins}
                      step={15}
                      value={Math.max(
                        dayMeta.openMins,
                        Math.min(maxStartMins, startMins)
                      )}
                      onChange={(e) => {
                        setStartTime(minsToHHMM(Number(e.target.value)));
                        setTouched((p) => ({ ...p, time: true }));
                      }}
                      className="h-1.5 w-full cursor-pointer accent-champagne-400"
                    />
                    <div className="mt-1 flex flex-wrap gap-1">
                      {quickSlots.map((slotMins) => {
                        const isSelected = Math.abs(startMins - slotMins) < 8;
                        return (
                          <button
                            key={slotMins}
                            type="button"
                            onClick={() => {
                              setStartTime(minsToHHMM(slotMins));
                              setTouched((p) => ({ ...p, time: true }));
                            }}
                            className={`rounded-lg border px-1.5 py-0.5 text-[9.5px] font-semibold transition ${
                              isSelected
                                ? 'border-amber-200 bg-champagne-400 text-slate-950 shadow-sm'
                                : 'border-white/12 bg-slate-900/75 text-slate-300 hover:border-amber-200/45 hover:text-champagne-100'
                            }`}
                          >
                            {formatMins12h(slotMins)}
                          </button>
                        );
                      })}
                    </div>

                    {touched.time && errors.time && (
                      <p className="mt-0.5 flex items-center gap-1 text-[10px] text-rose-300">
                        <AlertCircle className="h-3 w-3 shrink-0" />
                        <span>{errors.time}</span>
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Bottom-Anchored X-Ray Checkbox + Submit Button (0px vertical shift on hover!) */}
            <div className="mt-auto space-y-1.5 pt-2">
              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/12 bg-slate-950/50 px-2.5 py-1.5 text-xs text-slate-200">
                <input
                  type="checkbox"
                  checked={hasXrays}
                  onChange={(e) => setHasXrays(e.target.checked)}
                  className="h-3.5 w-3.5 shrink-0 rounded accent-champagne-400"
                />
                <span className="truncate">{t.xraysLabel}</span>
              </label>

              <button
                type="submit"
                className="h-9 w-full rounded-full bg-gradient-to-r from-champagne-300 via-champagne-400 to-champagne-500 px-5 text-xs font-semibold tracking-wide text-slate-950 shadow-lg transition hover:brightness-110"
              >
                {t.submitBtn}
              </button>
            </div>
          </form>
        )
      ) : (
        <div
          className={
            isExpanded
              ? 'mt-2.5 grid flex-1 grid-cols-1 items-start gap-3 md:grid-cols-2'
              : 'mt-2.5 flex-1 space-y-2.5'
          }
        >
          <div className="space-y-2">
            <div className="hud-read-15 space-y-1.5 rounded-2xl border border-white/12 bg-slate-950/50 p-3 text-xs">
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-champagne-400" />
                <div>
                  <div className="font-semibold text-white">
                    {CLINIC_CONSTANTS.address}
                  </div>
                  <div className="text-[11px] text-slate-300">
                    {CLINIC_CONSTANTS.suiteNote}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 shrink-0 text-champagne-400" />
                  <a
                    href={CLINIC_CONSTANTS.phoneHref}
                    className="font-semibold text-white hover:text-champagne-300"
                  >
                    {CLINIC_CONSTANTS.phoneIntl}
                  </a>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 shrink-0 text-champagne-400" />
                  <a
                    href={CLINIC_CONSTANTS.emailHref}
                    className="font-semibold text-champagne-200 hover:underline"
                  >
                    {CLINIC_CONSTANTS.email}
                  </a>
                </span>
              </div>

              <div className="flex items-start gap-2">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-champagne-400" />
                <span className="text-[11px] text-slate-200">
                  Mon–Thu: 8:30 AM – 5:30 PM · Fri: 9:00 AM – 12:00 PM ·
                  Sat–Sun: Closed
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-1">
              <span className="inline-flex items-center gap-1 rounded-full border border-white/12 bg-slate-950/60 px-2 py-0.5 text-[10px] font-medium text-slate-100">
                <Accessibility className="h-3 w-3 text-emerald-400" />
                Wheelchair Accessible Entrance, Parking &amp; Restroom
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-white/12 bg-slate-950/60 px-2 py-0.5 text-[10px] font-medium text-slate-100">
                <CreditCard className="h-3 w-3 text-champagne-300" />
                Credit / Debit / NFC Tap-to-Pay
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-white/12 bg-slate-950/60 px-2 py-0.5 text-[10px] font-medium text-slate-100">
                <CalendarCheck className="h-3 w-3 text-sky-300" />
                Appointments Recommended
              </span>
            </div>
          </div>

          <SouthMiamiMap />
        </div>
      )}

      {/* Slim Verified Footer Line */}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2 text-[10px] text-slate-300">
        <span>
          © Todd Barsky, DDS, FACP ·{' '}
          <a
            href={CLINIC_CONSTANTS.emailHref}
            className="text-champagne-200 hover:underline"
          >
            {CLINIC_CONSTANTS.email}
          </a>
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              window.dispatchEvent(new CustomEvent('open-barsky-review-modal'))
            }
            className="font-semibold text-champagne-200 hover:underline"
          >
            {lang === 'en' ? 'Write a Review' : 'Escribir Reseña'}
          </button>
          <span className="text-slate-600">·</span>
          <a
            href={CLINIC_CONSTANTS.youtubeVideosUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-champagne-300 hover:underline"
          >
            YouTube Playlist ↗
          </a>
          <span className="text-slate-600">·</span>
          <a
            href="https://policies.google.com/privacy?utm_campaign=gmp_git_agentskills_v1"
            target="_blank"
            rel="noopener noreferrer"
            className="text-champagne-300 hover:underline"
          >
            Google Privacy
          </a>
        </div>
      </div>
    </div>
  );
}

export default function BookingMapFooter(props: BookingMapFooterProps) {
  return (
    <section
      id="consultation"
      className="pointer-events-none relative mx-auto w-full max-w-7xl scroll-mt-20 px-4 pb-28 sm:px-6 lg:px-10"
    >
      <FocusHudCard
        panToward="left"
        outerClassName="ml-auto w-full max-w-[435px]"
        className="rounded-3xl p-4"
      >
        <BookingCardContent {...props} />
      </FocusHudCard>
    </section>
  );
}
