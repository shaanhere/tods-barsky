'use client';

import React, { useEffect, useState } from 'react';

export default function Preloader() {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const t1 = window.setTimeout(() => setFading(true), 650);
    const t2 = window.setTimeout(() => setVisible(false), 1150);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-[60] flex flex-col items-center justify-center bg-[#080f1d] transition-opacity duration-500 ${
        fading ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="text-center px-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-champagne-300">
          Board-Certified Prosthodontics · South Miami
        </p>
        <h2 className="mt-3 font-serif text-3xl font-semibold tracking-[0.16em] text-champagne-50 sm:text-4xl">
          TODD BARSKY DDS
        </h2>
        <div className="mx-auto mt-6 h-[2px] w-48 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-full origin-left animate-pulse bg-gradient-to-r from-champagne-300 via-champagne-400 to-champagne-200" />
        </div>
      </div>
    </div>
  );
}
