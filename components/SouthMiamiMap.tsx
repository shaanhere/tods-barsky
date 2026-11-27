'use client';

import React from 'react';
import { CLINIC_CONSTANTS } from '@/lib/clinicData';

export default function SouthMiamiMap() {
  return (
    <div className="space-y-1.5">
      <iframe
        title="Todd Barsky DDS, 7600 SW 57th Ave, South Miami, FL 33143"
        src="https://maps.google.com/maps?q=Todd+Barsky+DDS,+7600+SW+57th+Ave,+South+Miami,+FL+33143&t=&z=15&ie=UTF8&iwloc=&output=embed"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
        className="h-48 w-full rounded-xl border border-white/10 bg-slate-950"
      />
      <div className="flex items-center justify-between gap-2 px-1 text-[11px] text-slate-300">
        <span>Suite 116 · 7600 SW 57th Ave, South Miami</span>
        <a
          href={CLINIC_CONSTANTS.googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-champagne-300 hover:underline"
        >
          Directions ↗
        </a>
      </div>
    </div>
  );
}
