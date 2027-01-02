import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import type { SiteTranslations } from '../i18n/types';
import { getWorkspaceScreenshotPath } from '../lib/constants';
import { trackDemoEngaged, trackEvent } from '../lib/analytics';

interface WorkspacesShowcaseCarouselProps {
  t: SiteTranslations['featuresPage'];
  perks: SiteTranslations['automations']['perks'];
}

const SLIDE_WALLS = ['wallpaper', 'wall-rose', 'wall-lilac', 'wall-mint'] as const;
const GLOW_CLASSES = ['surface-glow-blue', 'surface-glow-pink', 'surface-glow-green'] as const;

export const WorkspacesShowcaseCarousel: React.FC<WorkspacesShowcaseCarouselProps> = ({
  t,
  perks,
}) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<Array<HTMLDivElement | null>>([]);
  const dialogRef = useRef<HTMLDivElement>(null);

  const workspaces = t.workspaces;

  const scrollToSlide = (idx: number) => {
    const clamped = (idx + workspaces.length) % workspaces.length;
    setActiveIdx(clamped);
    const el = slideRefs.current[clamped];
    if (el && trackRef.current) {
      el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
    const wsId = workspaces[clamped]?.id;
    trackEvent('workspace_carousel_selected', {
      workspace_id: wsId,
    });
    trackDemoEngaged('workspace_carousel', 'slide_selected', { workspace_id: wsId });
  };

  useEffect(() => {
    if (lightboxIdx === null) return;
    dialogRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setLightboxIdx(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIdx((i) => (i === null ? null : (i + 1) % workspaces.length));
      } else if (e.key === 'ArrowLeft') {
        setLightboxIdx((i) =>
          i === null ? null : (i - 1 + workspaces.length) % workspaces.length
        );
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [lightboxIdx, workspaces.length]);

  const activeShot = lightboxIdx !== null ? workspaces[lightboxIdx] : null;

  return (
    <section id="workspaces" className="py-12 sm:py-16 overflow-x-clip">
      {/* Header + Clove Pill Tab Bar + Prev/Next Circular Arrows */}
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="max-w-2xl">
          <h2 className="max-w-[22ch] text-[2rem]/[1.12] sm:text-[3rem]/[1.06] display tracking-[-0.042em] text-balance text-ink">
            {t.h1}
          </h2>
          <p className="mt-3 text-[1.0625rem]/7 text-ink-secondary">{t.subtitle}</p>
        </div>

        <div className="mt-6 flex items-center justify-between gap-4">
          {/* Scrollable Clove Pill Tabs with soft right fade */}
          <div
            className="flex items-center gap-1 overflow-x-auto no-scrollbar py-1 pr-6 -mx-1 px-1 [mask-image:linear-gradient(to_right,#000_0%,#000_90%,transparent_100%)]"
            role="tablist"
            aria-label="SideClick workspaces"
          >
            {workspaces.map((ws, idx) => {
              const selected = idx === activeIdx;
              return (
                <button
                  key={ws.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => scrollToSlide(idx)}
                  className={`px-3.5 py-1.5 rounded-full text-[0.875rem] font-medium whitespace-nowrap transition-colors ${
                    selected
                      ? 'bg-solid text-on-solid'
                      : 'text-ink-secondary hover:text-ink hover:bg-surface-muted'
                  }`}
                >
                  {ws.name}
                </button>
              );
            })}
          </div>

          {/* Exact Clove Circular Prev/Next Buttons */}
          <div className="hidden sm:flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => scrollToSlide(activeIdx - 1)}
              aria-label="Previous workspace"
              className="size-9 rounded-full panel text-ink hover:opacity-75 inline-flex items-center justify-center transition-opacity"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollToSlide(activeIdx + 1)}
              aria-label="Next workspace"
              className="size-9 rounded-full panel text-ink hover:opacity-75 inline-flex items-center justify-center transition-opacity"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Exact Clove Full-Bleed Horizontal Snap-Scroll App Screenshot Carousel */}
      <div
        ref={trackRef}
        className="mt-6 flex gap-5 sm:gap-6 overflow-x-auto snap-x snap-mandatory no-scrollbar scroll-smooth px-5 sm:px-[max(2rem,calc((100vw-72rem)/2+2rem))] pb-2"
      >
        {workspaces.map((ws, idx) => (
          <div
            key={ws.id}
            ref={(el) => {
              slideRefs.current[idx] = el;
            }}
            className="shrink-0 w-[86vw] sm:w-[76vw] max-w-[54rem] snap-center"
          >
            {/* Wallpaper-framed real transparent SideClick app screenshot */}
            <button
              type="button"
              onClick={() => {
                setActiveIdx(idx);
                setLightboxIdx(idx);
                trackEvent('screenshot_lightbox_opened', {
                  workspace_id: ws.id,
                  workspace_number: ws.number,
                  surface: 'home_carousel',
                });
              }}
              aria-label={`${t.openScreenshot}: ${ws.name}`}
              className={`group relative w-full wallpaper ${SLIDE_WALLS[idx % SLIDE_WALLS.length]} rounded-panel shadow-card p-4 sm:p-8 lg:p-10 aspect-[16/10] flex items-center justify-center text-left overflow-hidden`}
            >
              <img
                src={getWorkspaceScreenshotPath(ws.screenshot)}
                alt={ws.screenshotAlt}
                loading={idx < 3 ? 'eager' : 'lazy'}
                width={1400}
                height={917}
                className="w-full h-full object-contain drop-shadow-[0_24px_48px_rgba(0,0,0,0.32)] transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.02]"
              />
              <span className="absolute right-4 bottom-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/55 text-white text-xs font-medium backdrop-blur-md opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity">
                <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.openScreenshot}</span>
              </span>
            </button>

            {/* Clove-style clean single-line caption below each slide */}
            <div className="mt-3.5 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1.5 px-1">
              <p className="text-[0.9375rem]/6 text-ink-secondary">
                <span className="font-semibold text-ink mr-1.5">{ws.name}.</span>
                {ws.tagline}
              </p>
              <span className="mono text-[11px] text-ink-tertiary shrink-0">
                {t.replacesLabel} {ws.replaces}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Exact Clove 3-Up Soft-Glow Surface Cards Below Carousel (mirrors Clean / Apps / Optimize) */}
      <div className="mx-auto max-w-6xl px-5 sm:px-8 mt-10 sm:mt-12">
        <div className="stack grid grid-flow-col auto-cols-[min(84%,21rem)] overflow-x-auto snap-x snap-mandatory no-scrollbar gap-4 pb-2 lg:grid-flow-row lg:grid-cols-3 lg:auto-cols-auto lg:overflow-visible lg:gap-6">
          {perks.slice(0, 3).map((perk, idx) => (
            <div
              key={perk.title}
              className={`lift snap-start rounded-panel shadow-card p-6 sm:p-7 flex flex-col justify-between min-h-[220px] ${GLOW_CLASSES[idx]}`}
            >
              <div>
                <h3 className="text-[1.25rem]/7 font-semibold tracking-[-0.022em] text-ink">
                  {perk.title}
                </h3>
                <p className="mt-2 text-[0.9375rem]/6 text-ink-secondary">{perk.desc}</p>
              </div>
              <div className="mt-5 pt-3 border-t border-hairline flex items-center justify-between mono text-[11px] text-ink-tertiary">
                <span>0{idx + 1}</span>
                <span>Swift 6 · Native</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Fullscreen Lightbox Modal */}
      <AnimatePresence>
        {activeShot && (
          <motion.div
            ref={dialogRef}
            tabIndex={-1}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-8 outline-none"
            onClick={() => setLightboxIdx(null)}
            role="dialog"
            aria-modal="true"
            aria-label={activeShot.name}
          >
            <div
              className="relative max-w-[1160px] w-full flex flex-col gap-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between text-white">
                <div>
                  <span className="mono text-[11px] text-white/60 uppercase tracking-wider">
                    {activeShot.number} / {workspaces.length}
                  </span>
                  <h3 className="text-xl font-semibold">{activeShot.name}</h3>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIdx((i) =>
                        i === null ? null : (i - 1 + workspaces.length) % workspaces.length
                      )
                    }
                    className="size-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
                    aria-label="Previous screenshot"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIdx((i) => (i === null ? null : (i + 1) % workspaces.length))
                    }
                    className="size-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
                    aria-label="Next screenshot"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(null)}
                    className="size-10 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors"
                    aria-label="Close lightbox"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="wallpaper rounded-panel p-4 sm:p-8 flex items-center justify-center">
                <img
                  src={getWorkspaceScreenshotPath(activeShot.screenshot)}
                  alt={activeShot.screenshotAlt}
                  className="w-full h-auto max-h-[72vh] object-contain mx-auto drop-shadow-[0_28px_60px_rgba(0,0,0,0.45)]"
                />
              </div>
              <p className="text-sm text-white/80 text-center">{activeShot.tagline}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
