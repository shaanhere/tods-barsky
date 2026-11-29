'use client';

import React from 'react';
import { Compass, Eye, EyeOff, ZoomOut } from 'lucide-react';
import { UI_COPY, type CameraZoneId, type Lang } from '@/lib/clinicData';

interface TourDockProps {
  lang: Lang;
  activeZone: CameraZoneId | null;
  pure3dMode: boolean;
  isZoomed?: boolean;
  onSelectZone: (zone: CameraZoneId) => void;
  onTogglePure3d: () => void;
  onResetZoom?: () => void;
}

export default function TourDock({
  lang,
  activeZone,
  pure3dMode,
  isZoomed = false,
  onSelectZone,
  onTogglePure3d,
  onResetZoom,
}: TourDockProps) {
  const t = UI_COPY[lang].dock;

  const rooms: { id: CameraZoneId; label: string }[] = [
    { id: 'reception', label: t.reception },
    { id: 'suite', label: t.suite },
    { id: 'lab', label: t.lab },
    { id: 'consultation', label: t.consultation },
  ];

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-2 z-50 flex flex-col items-center px-2 md:bottom-3 md:px-3">
      {isZoomed ? (
        <button
          type="button"
          onClick={onResetZoom}
          className="luxury-glass-subtle pointer-events-auto mb-1 inline-flex items-center gap-1.5 rounded-full border border-amber-200/45 px-3 py-1 text-center text-[10px] font-semibold text-champagne-100 transition hover:border-amber-200 hover:bg-champagne-400 hover:text-slate-950 md:mb-1.5 md:px-3.5 md:text-[11px]"
        >
          <ZoomOut className="h-3.5 w-3.5 text-champagne-300" />
          <span>
            {lang === 'en'
              ? '2× Zoom Active · Double-tap or click to zoom out'
              : 'Zoom 2× Activo · Doble toque o clic para alejar'}
          </span>
        </button>
      ) : (
        pure3dMode && (
          <div className="luxury-glass-subtle pointer-events-auto mb-1 rounded-full px-3 py-1 text-center text-[10px] font-medium text-champagne-100 md:mb-1.5 md:px-3.5 md:text-[11px]">
            <span className="inline-flex items-center gap-1.5">
              <Compass className="h-3 w-3 animate-spin text-champagne-400" />
              {t.orbitHint}
            </span>
          </div>
        )
      )}

      {/* Mobile (<768px): ONE sleek h-11 single-row horizontal dock | Desktop (>=768px): Full wrapped dock */}
      <div className="luxury-glass-subtle no-scrollbar pointer-events-auto flex h-11 max-w-[96vw] flex-nowrap items-center justify-start gap-1 overflow-x-auto rounded-full px-2 py-1 shadow-xl md:h-auto md:max-w-full md:flex-wrap md:justify-center md:gap-1.5 md:overflow-visible md:px-2.5 md:py-1.5">
        {rooms.map((room) => {
          const isActive = activeZone === room.id;
          return (
            <button
              key={room.id}
              type="button"
              onClick={() => onSelectZone(room.id)}
              className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold tracking-wide transition md:text-[11px] ${
                isActive
                  ? 'bg-champagne-400 text-slate-950 shadow-sm'
                  : 'text-slate-200 hover:bg-white/10 hover:text-champagne-200'
              }`}
            >
              {room.label}
            </button>
          );
        })}

        <span className="mx-0.5 h-3.5 w-px shrink-0 bg-amber-200/20" />

        <button
          type="button"
          onClick={onTogglePure3d}
          className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-3 py-1 text-[10px] font-semibold tracking-wide transition md:text-[11px] ${
            pure3dMode
              ? 'bg-emerald-400 text-slate-950 shadow-md'
              : 'border border-amber-200/30 bg-slate-950/65 text-champagne-200 hover:border-amber-200/60'
          }`}
        >
          {pure3dMode ? (
            <>
              <Eye className="h-3 w-3" />
              <span>{t.exit3d}</span>
            </>
          ) : (
            <>
              <EyeOff className="h-3 w-3 text-champagne-400" />
              <span>{t.pure3d}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
