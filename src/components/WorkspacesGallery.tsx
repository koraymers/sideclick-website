import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Search,
  X,
} from 'lucide-react';
import type { SiteTranslations, WorkspaceDetail } from '../i18n/types';
import { getWorkspaceScreenshotPath } from '../lib/constants';
import { trackEvent } from '../lib/analytics';

interface WorkspacesGalleryProps {
  t: SiteTranslations['featuresPage'];
}

type FilterKey = 'all' | 'input' | 'windows' | 'text' | 'system';

const CARD_WALLS = ['wallpaper', 'wall-lilac', 'wall-rose', 'wall-mint'] as const;

export const WorkspacesGallery: React.FC<WorkspacesGalleryProps> = ({ t }) => {
  const [filter, setFilter] = useState<FilterKey>('all');
  const [query, setQuery] = useState('');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return t.workspaces.filter((ws) => {
      if (filter !== 'all' && ws.category !== filter) return false;
      if (!q) return true;
      return (
        ws.name.toLowerCase().includes(q) ||
        ws.tagline.toLowerCase().includes(q) ||
        ws.replaces.toLowerCase().includes(q) ||
        ws.highlights.some((h) => h.toLowerCase().includes(q))
      );
    });
  }, [filter, query, t.workspaces]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) return;
    const tid = window.setTimeout(() => {
      trackEvent('features_search_used', {
        filter,
        result_count: filtered.length,
        query_length: trimmed.length,
      });
    }, 900);
    return () => window.clearTimeout(tid);
  }, [query, filter, filtered.length]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    dialogRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.code === 'Escape') {
        e.preventDefault();
        setLightboxIdx(null);
      }
      if (e.key === 'ArrowRight') {
        setLightboxIdx((i) => (i === null ? null : (i + 1) % t.workspaces.length));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIdx((i) =>
          i === null ? null : (i - 1 + t.workspaces.length) % t.workspaces.length
        );
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [lightboxIdx, t.workspaces.length]);

  const openLightboxFor = (ws: WorkspaceDetail) => {
    const idx = t.workspaces.findIndex((item) => item.id === ws.id);
    if (idx >= 0) {
      setLightboxIdx(idx);
      trackEvent('screenshot_lightbox_opened', {
        workspace_id: ws.id,
        workspace_number: ws.number,
        surface: 'features_page',
      });
    }
  };

  const filters: Array<{ key: FilterKey; label: string }> = [
    { key: 'all', label: t.filterAll },
    { key: 'input', label: t.filterInput },
    { key: 'windows', label: t.filterWindows },
    { key: 'text', label: t.filterText },
    { key: 'system', label: t.filterSystem },
  ];

  const activeShot = lightboxIdx !== null ? t.workspaces[lightboxIdx] : null;

  return (
    <div className="space-y-20">
      {/* Filter Pills & Search */}
      <div>
        <div className="flex flex-col md:flex-row gap-4 md:items-center justify-between mb-8">
          <div className="flex flex-wrap gap-1.5">
            {filters.map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => {
                  setFilter(f.key);
                  trackEvent('features_filter_selected', { filter: f.key });
                }}
                className={`px-3.5 py-1.5 rounded-full text-[0.875rem] font-medium transition-colors ${
                  filter === f.key
                    ? 'bg-solid text-on-solid'
                    : 'panel text-ink-secondary hover:text-ink'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => e.preventDefault()}
            toolname="search_sideclick_workspaces"
            tooldescription="Search and filter SideClick's 11 macOS workspaces by keyword (e.g. scroll, window, clipboard, text)."
            className="relative w-full md:w-80"
          >
            <Search
              className="w-4 h-4 text-ink-tertiary absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              name="query"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              toolparamdescription="Keyword to filter SideClick macOS workspaces by name, tagline, highlights, or replaced app."
              className="w-full h-10 rounded-full bg-surface shadow-card pl-10 pr-4 text-sm text-ink placeholder:text-ink-tertiary focus:outline-none"
            />
          </form>
        </div>

        {/* Workspace Cards framed on Clove macOS Wallpapers */}
        {filtered.length === 0 ? (
          <div className="panel rounded-panel p-12 text-center text-ink-secondary">
            {t.noResults}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filtered.map((ws, idx) => (
              <article
                key={ws.id}
                className="panel rounded-panel p-4 sm:p-5 flex flex-col gap-5 overflow-hidden"
              >
                {/* Clove Wallpaper-framed real transparent SideClick screenshot */}
                <button
                  type="button"
                  onClick={() => openLightboxFor(ws)}
                  className={`group relative wallpaper ${CARD_WALLS[idx % CARD_WALLS.length]} rounded-[20px] p-4 sm:p-6 aspect-[16/10] flex items-center justify-center overflow-hidden text-left`}
                  aria-label={`${t.openScreenshot}: ${ws.name}`}
                >
                  <img
                    src={getWorkspaceScreenshotPath(ws.screenshot)}
                    alt={ws.screenshotAlt}
                    loading="eager"
                    width={1400}
                    height={917}
                    className="w-full h-full object-contain drop-shadow-[0_20px_40px_rgba(0,0,0,0.34)] transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.025]"
                  />
                  <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/55 text-white text-xs font-medium backdrop-blur-md opacity-90 group-hover:opacity-100">
                    <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">{t.openScreenshot}</span>
                  </span>
                </button>

                <div className="flex-1 flex flex-col justify-between gap-4 px-1">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="mono text-[11px] uppercase tracking-[0.14em] text-[var(--accent)] font-semibold">
                        Workspace {ws.number}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-surface-muted text-[11px] text-ink-secondary">
                        {t.replacesLabel} {ws.replaces}
                      </span>
                    </div>
                    <h2 className="text-[1.3125rem]/7 font-semibold tracking-[-0.022em] text-ink">
                      {ws.name}
                    </h2>
                    <p className="mt-1.5 text-[0.9375rem]/6 text-ink-secondary">{ws.tagline}</p>
                  </div>

                  <ul className="space-y-1.5 pt-3 border-t border-hairline">
                    {ws.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2 text-[0.8125rem] text-ink-secondary">
                        <Check
                          className="w-4 h-4 text-[var(--vivid-green)] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Comparison Matrix */}
      <section aria-labelledby="comparison-table-title">
        <div className="max-w-2xl mb-8">
          <h2
            id="comparison-table-title"
            className="text-[2rem]/[1.12] sm:text-[3rem]/[1.06] display tracking-[-0.042em] text-balance text-ink"
          >
            {t.comparisonTitle}
          </h2>
          <p className="mt-3 text-[1.0625rem]/7 text-ink-secondary">{t.comparisonSubtitle}</p>
        </div>

        <div className="panel rounded-panel overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[760px]">
              <thead>
                <tr className="border-b border-hairline bg-surface-muted">
                  {t.comparisonHeaders.map((h) => (
                    <th
                      key={h}
                      className="px-5 py-3.5 mono text-[11px] uppercase tracking-wider text-ink-tertiary font-semibold"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {t.comparisonRows.map((row) => (
                  <tr
                    key={row.workspace}
                    className="border-b border-hairline last:border-b-0 hover:bg-surface-muted/60 transition-colors"
                  >
                    <td className="px-5 py-3.5 text-[0.875rem] font-semibold text-ink">
                      {row.workspace}
                    </td>
                    <td className="px-5 py-3.5 text-[0.8125rem] text-ink-secondary">
                      {row.separateApps}
                    </td>
                    <td className="px-5 py-3.5 mono text-[12px] text-ink-secondary">
                      {row.typicalCost}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="px-2.5 py-0.5 rounded-full bg-[color-mix(in_oklch,var(--vivid-green)_14%,transparent)] text-[var(--vivid-green)] mono text-[11px] font-semibold">
                        {row.sideClickIncluded}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-[0.8125rem] text-ink">{row.localOnly}</td>
                    <td className="px-5 py-3.5 mono text-[11px] text-ink-secondary">
                      {row.permissions}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Lightbox Modal */}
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
                    {activeShot.number} / {t.workspaces.length}
                  </span>
                  <h3 className="text-xl font-semibold">{activeShot.name}</h3>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIdx((i) =>
                        i === null ? null : (i - 1 + t.workspaces.length) % t.workspaces.length
                      )
                    }
                    className="size-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
                    aria-label="Previous screenshot"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIdx((i) =>
                        i === null ? null : (i + 1) % t.workspaces.length
                      )
                    }
                    className="size-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
                    aria-label="Next screenshot"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(null)}
                    className="size-10 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white"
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
    </div>
  );
};
