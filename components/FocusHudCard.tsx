'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useIsMobile } from '@/hooks/useMobile';

const HudCardExpandedContext = createContext<boolean>(false);

export function useHudCardExpanded(): boolean {
  return useContext(HudCardExpandedContext);
}

interface FocusHudCardProps {
  children: React.ReactNode;
  /**
   * Direction to pan inward toward viewport center:
   * - 'right': Left-rail card anchored to left-0, pans +18px inward
   * - 'left': Right-rail card anchored to right-0, pans -18px inward
   */
  panToward?: 'right' | 'left';
  /** Fixed-dimension resting rail classes (e.g. "w-full max-w-[410px]" or "ml-auto w-full max-w-[435px]") */
  outerClassName?: string;
  /** Inner glass card padding/radius classes */
  className?: string;
  id?: string;
}

export default function FocusHudCard({
  children,
  panToward = 'right',
  outerClassName = 'w-full max-w-[410px]',
  className = '',
  id,
}: FocusHudCardProps) {
  const isMobileCard = useIsMobile();
  const outerRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const leaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const retractCleanupTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );
  const lastPointerTypeRef = useRef<string>('mouse');

  const [isActive, setIsActive] = useState(false);
  const [isElevatedZ, setIsElevatedZ] = useState(false);
  const [lockedHeight, setLockedHeight] = useState<number | null>(null);

  const clearLeaveTimer = useCallback(() => {
    if (leaveTimerRef.current !== null) {
      clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
  }, []);

  const clearRetractTimer = useCallback(() => {
    if (retractCleanupTimerRef.current !== null) {
      clearTimeout(retractCleanupTimerRef.current);
      retractCleanupTimerRef.current = null;
    }
  }, []);

  // Track resting rail width in pixels so width: var(--rest-w) -> 46vw / 92vw interpolates smoothly
  useEffect(() => {
    const outerEl = outerRef.current;
    if (!outerEl) return;

    const syncRestingWidth = () => {
      if (!outerRef.current) return;
      const w = outerRef.current.clientWidth;
      if (w > 0) {
        outerRef.current.style.setProperty('--rest-w', `${w}px`);
      }
    };

    syncRestingWidth();

    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      syncRestingWidth();
    });
    ro.observe(outerEl);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    return () => {
      clearLeaveTimer();
      clearRetractTimer();
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [clearLeaveTimer, clearRetractTimer]);

  const activateCard = useCallback(() => {
    clearLeaveTimer();
    clearRetractTimer();

    if (!isActive) {
      const outerEl = outerRef.current;
      const cardEl = cardRef.current;
      if (outerEl) {
        const measuredH = Math.max(
          outerEl.offsetHeight,
          cardEl ? cardEl.offsetHeight : 0
        );
        if (measuredH > 0) {
          setLockedHeight(measuredH);
        }
        const w = outerEl.clientWidth;
        if (w > 0) {
          outerEl.style.setProperty('--rest-w', `${w}px`);
        }
      }
      setIsElevatedZ(true);
      setIsActive(true);
    }
  }, [clearLeaveTimer, clearRetractTimer, isActive]);

  const deactivateCardImmediate = useCallback(() => {
    clearLeaveTimer();
    clearRetractTimer();
    setIsActive(false);

    // Hold locked height & z-40 during the 320ms retract animation so zero layout shift occurs
    retractCleanupTimerRef.current = setTimeout(() => {
      retractCleanupTimerRef.current = null;
      setIsElevatedZ(false);
      setLockedHeight(null);
    }, 330);
  }, [clearLeaveTimer, clearRetractTimer]);

  const scheduleDeactivate = useCallback(
    (delayMs = 150) => {
      clearLeaveTimer();
      leaveTimerRef.current = setTimeout(() => {
        leaveTimerRef.current = null;
        // Keep open if user is actively typing/selecting inside a form control within this card
        const outerEl = outerRef.current;
        const activeEl =
          typeof document !== 'undefined' ? document.activeElement : null;
        if (
          outerEl &&
          activeEl &&
          outerEl.contains(activeEl) &&
          activeEl.matches('input, select, textarea')
        ) {
          return;
        }
        deactivateCardImmediate();
      }, delayMs);
    },
    [clearLeaveTimer, deactivateCardImmediate]
  );

  // Clean reset on Escape, outside tap/click, or page scroll
  useEffect(() => {
    if (!isActive) return;

    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        const activeEl = document.activeElement as HTMLElement | null;
        if (activeEl && outerRef.current?.contains(activeEl)) {
          activeEl.blur();
        }
        deactivateCardImmediate();
      }
    };

    const onDocPointerDown = (ev: PointerEvent) => {
      const outerEl = outerRef.current;
      if (outerEl && !outerEl.contains(ev.target as Node)) {
        deactivateCardImmediate();
      }
    };

    const onWindowScroll = () => {
      const outerEl = outerRef.current;
      const activeEl = document.activeElement;
      if (
        outerEl &&
        activeEl &&
        outerEl.contains(activeEl) &&
        activeEl.matches('input, select, textarea')
      ) {
        return;
      }
      // On desktop, if cursor is still inside the outer wrapper/card, don't abruptly collapse mid-hover
      if (
        lastPointerTypeRef.current === 'mouse' &&
        outerEl?.matches(':hover')
      ) {
        return;
      }
      deactivateCardImmediate();
    };

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onDocPointerDown, {
      passive: true,
    });
    window.addEventListener('scroll', onWindowScroll, { passive: true });

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onDocPointerDown);
      window.removeEventListener('scroll', onWindowScroll);
    };
  }, [isActive, deactivateCardImmediate]);

  // Attach onMouseEnter and onMouseLeave to the OUTER fixed-height wrapper container
  const handleMouseEnter = () => {
    if (lastPointerTypeRef.current !== 'mouse') return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(hover: none) and (pointer: coarse)').matches
    ) {
      return;
    }
    activateCard();
  };

  const handleMouseLeave = () => {
    if (lastPointerTypeRef.current !== 'mouse') return;
    // 150ms exit buffer prevents edge flicker
    scheduleDeactivate(150);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    lastPointerTypeRef.current = e.pointerType || 'mouse';
    if (e.pointerType !== 'mouse') return;

    clearLeaveTimer();
    if (!isActive) {
      activateCard();
    }

    const clientX = e.clientX;
    const clientY = e.clientY;

    if (rafRef.current !== null) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      const node = cardRef.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const relX = clientX - rect.left;
      const relY = clientY - rect.top;
      node.style.setProperty('--sheen-x', `${relX.toFixed(1)}px`);
      node.style.setProperty('--sheen-y', `${relY.toFixed(1)}px`);
    });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    lastPointerTypeRef.current = e.pointerType || 'mouse';
    if (e.pointerType === 'mouse') return;

    const node = cardRef.current;
    if (node) {
      const rect = node.getBoundingClientRect();
      node.style.setProperty(
        '--sheen-x',
        `${(e.clientX - rect.left).toFixed(1)}px`
      );
      node.style.setProperty(
        '--sheen-y',
        `${(e.clientY - rect.top).toFixed(1)}px`
      );
    }

    const target = e.target as HTMLElement | null;
    const tappedInteractiveChild = Boolean(
      target?.closest(
        'button, a, input, select, textarea, label, [role="tab"]'
      )
    );

    if (!isActive) {
      activateCard();
    } else if (!tappedInteractiveChild) {
      deactivateCardImmediate();
    }
  };

  const handleFocusCapture = () => {
    clearLeaveTimer();
    if (!isActive) {
      activateCard();
    }
  };

  const handleBlurCapture = (e: React.FocusEvent<HTMLDivElement>) => {
    const nextFocused = e.relatedTarget as Node | null;
    if (
      outerRef.current &&
      nextFocused &&
      outerRef.current.contains(nextFocused)
    ) {
      return;
    }
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
      outerRef.current?.matches(':hover')
    ) {
      return;
    }
    scheduleDeactivate(150);
  };

  const isRightRail = panToward === 'left';
  const anchorClass = isRightRail ? 'justify-end' : 'justify-start';
  const dirClass = isRightRail
    ? 'hud-focus-card--from-right'
    : 'hud-focus-card--from-left';

  // ───── MOBILE: Completely bypass hover-zoom / lockedHeight / specular sheen ─────
  if (isMobileCard) {
    return (
      <HudCardExpandedContext.Provider value={false}>
        <div
          id={id}
          className="pointer-events-auto relative z-10 mx-auto mb-6 w-[92vw] max-w-full overflow-x-hidden"
        >
          <div
            className={`relative flex flex-col border border-amber-200/20 bg-slate-950/88 p-4 shadow-[0_18px_48px_rgba(4,9,20,0.34)] backdrop-blur-none ${className}`}
          >
            <div className="relative z-10 flex flex-1 flex-col">{children}</div>
          </div>
        </div>
      </HudCardExpandedContext.Provider>
    );
  }

  // ───── DESKTOP: Full hover-zoom + specular sheen behavior (unchanged) ─────
  return (
    <HudCardExpandedContext.Provider value={isActive}>
      <div
        ref={outerRef}
        id={id}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerDown}
        onFocusCapture={handleFocusCapture}
        onBlurCapture={handleBlurCapture}
        style={
          lockedHeight !== null ? { height: `${lockedHeight}px` } : undefined
        }
        className={`pointer-events-auto relative flex items-stretch ${anchorClass} ${
          isElevatedZ ? 'z-40' : 'z-10'
        } ${outerClassName}`}
      >
        <div
          ref={cardRef}
          data-lenis-prevent={isActive ? '' : undefined}
          data-hud-expanded={isActive ? 'true' : 'false'}
          style={
            lockedHeight !== null
              ? { minHeight: `${lockedHeight}px` }
              : undefined
          }
          className={`hud-focus-card ${dirClass} ${
            isActive ? 'hud-focus-card--active' : ''
          } pointer-events-auto relative flex min-h-full shrink-0 flex-col ${className}`}
        >
          {/* Specular Champagne Border Light-Sheen Follow Layer */}
          <div
            aria-hidden="true"
            className="hud-focus-card__border-sheen pointer-events-none absolute inset-0 rounded-[inherit]"
          />
          <div
            aria-hidden="true"
            className="hud-focus-card__surface-sheen pointer-events-none absolute inset-0 rounded-[inherit]"
          />

          <div className="relative z-10 flex flex-1 flex-col">{children}</div>
        </div>
      </div>
    </HudCardExpandedContext.Provider>
  );
}
