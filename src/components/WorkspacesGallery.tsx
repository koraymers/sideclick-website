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

interface WorkspacesGalleryProps {
  t: SiteTranslations['featuresPage'];
}

type FilterKey = 'all' | 'input' | 'windows' | 'text' | 'system';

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

  // Capture a search once typing pauses. The query text itself is not sent.
  useEffect(() => {
    if (!query.trim()) return;
    const timer = setTimeout(() => {
      window.posthog?.capture('workspace_searched', { result_count: filtered.length, filter });
    }, 1000);
    return () => clearTimeout(timer);
  }, [query]);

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
      window.posthog?.capture('workspace_screenshot_opened', { workspace_id: ws.id, category: ws.category });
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
    <div className="space-y-24">
      {/* Filter & Search Bar */}
      <div>
        <div className="flex flex-col md:flex-row gap-4 md:items-center justify-between mb-10">
          <div className="flex flex-wrap gap-2">
            {filters.map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => setFilter(f.key)}
                className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
                  filter === f.key
                    ? 'bg-[var(--inv)] text-[var(--invt)] border-[var(--inv)]'
                    : 'bg-[var(--card)] text-[var(--t2)] border-[var(--line)] hover:border-[var(--line2)] hover:text-[var(--ink)]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <div className="relative w-full md:w-80">
            <Search
              className="w-4 h-4 text-[var(--t3)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full h-11 rounded-full bg-[var(--card)] border border-[var(--line2)] pl-10 pr-4 text-sm text-[var(--ink)] placeholder:text-[var(--t3)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
        </div>

        {/* Workspace Cards */}
        {filtered.length === 0 ? (
          <div className="ld-card rounded-[28px] p-12 text-center text-[var(--t2)]">
            {t.noResults}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filtered.map((ws) => (
              <article
                key={ws.id}
                className="ld-card rounded-[32px] p-5 sm:p-6 flex flex-col gap-5 overflow-hidden"
              >
                {/* Screenshot trigger */}
                <button
                  type="button"
                  onClick={() => openLightboxFor(ws)}
                  className="group relative rounded-[20px] overflow-hidden border border-[var(--line)] bg-[var(--slot)] block text-left"
                  aria-label={`${t.openScreenshot}: ${ws.name}`}
                >
                  <img
                    src={getWorkspaceScreenshotPath(ws.screenshot)}
                    alt={ws.screenshotAlt}
                    loading="eager"
                    width={1400}
                    height={917}
                    className="w-full h-auto transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                  <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[rgba(17,18,22,0.78)] text-white text-xs font-medium backdrop-blur-md opacity-90 group-hover:opacity-100">
                    <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">{t.openScreenshot}</span>
                  </span>
                </button>

                <div className="flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="mono text-[11px] uppercase tracking-[0.16em] text-[var(--lavt)] font-semibold">
                        Workspace {ws.number}
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-[var(--slot)] border border-[var(--line)] text-[11px] text-[var(--t2)]">
                        {t.replacesLabel} {ws.replaces}
                      </span>
                    </div>
                    <h2 className="text-[22px] font-semibold tracking-tight text-[var(--ink)]">
                      {ws.name}
                    </h2>
                    <p className="mt-1.5 text-[15px] leading-relaxed text-[var(--t2)]">
                      {ws.tagline}
                    </p>
                  </div>

                  <ul className="space-y-1.5 pt-3 border-t border-[var(--line)]">
                    {ws.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2 text-[13px] text-[var(--t2)]">
                        <Check className="w-4 h-4 text-[var(--okt)] shrink-0 mt-0.5" aria-hidden="true" />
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

      {/* One App Instead of Ten — Comparison Matrix */}
      <section aria-labelledby="comparison-table-title">
        <div className="text-center max-w-[740px] mx-auto mb-10">
          <h2 id="comparison-table-title" className="ld-h2 text-[var(--ink)]">
            {t.comparisonTitle}
          </h2>
          <p className="mt-4 text-[17px] text-[var(--t2)]">{t.comparisonSubtitle}</p>
        </div>

        <div className="ld-card rounded-[28px] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[760px]">
              <thead>
                <tr className="border-b border-[var(--line)] bg-[var(--slot)]">
                  {t.comparisonHeaders.map((h) => (
                    <th
                      key={h}
                      className="px-5 py-4 mono text-[11px] uppercase tracking-wider text-[var(--t3)] font-semibold"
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
                    className="border-b border-[var(--line)] last:border-b-0 hover:bg-[var(--slot)] transition-colors"
                  >
                    <td className="px-5 py-4 text-[14px] font-semibold text-[var(--ink)]">
                      {row.workspace}
                    </td>
                    <td className="px-5 py-4 text-[13px] text-[var(--t2)]">{row.separateApps}</td>
                    <td className="px-5 py-4 mono text-[12px] text-[var(--t2)]">
                      {row.typicalCost}
                    </td>
                    <td className="px-5 py-4">
                      <span className="px-2.5 py-1 rounded-full bg-[var(--okw)] text-[var(--okt)] mono text-[11px] font-semibold">
                        {row.sideClickIncluded}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-[13px] text-[var(--ink)]">{row.localOnly}</td>
                    <td className="px-5 py-4 mono text-[11px] text-[var(--t2)]">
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
            className="fixed inset-0 z-[100] bg-[rgba(10,11,14,0.88)] backdrop-blur-md flex items-center justify-center p-4 sm:p-8 outline-none"
            onClick={() => setLightboxIdx(null)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setLightboxIdx(null);
            }}
            role="dialog"
            aria-modal="true"
            aria-label={activeShot.name}
          >
            <div
              className="relative max-w-[1200px] w-full flex flex-col gap-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between text-white">
                <div>
                  <span className="mono text-[11px] text-[#c8c0ff] uppercase tracking-wider">
                    {activeShot.number} / 11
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
                    className="w-10 h-10 rounded-full bg-[rgba(255,255,255,0.1)] hover:bg-[rgba(255,255,255,0.2)] flex items-center justify-center text-white"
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
                    className="w-10 h-10 rounded-full bg-[rgba(255,255,255,0.1)] hover:bg-[rgba(255,255,255,0.2)] flex items-center justify-center text-white"
                    aria-label="Next screenshot"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(null)}
                    className="w-10 h-10 rounded-full bg-[rgba(255,255,255,0.14)] hover:bg-[rgba(255,255,255,0.24)] flex items-center justify-center text-white"
                    aria-label="Close lightbox"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="rounded-[24px] overflow-hidden border border-[rgba(255,255,255,0.16)] bg-[#111216] shadow-2xl">
                <img
                  src={getWorkspaceScreenshotPath(activeShot.screenshot)}
                  alt={activeShot.screenshotAlt}
                  className="w-full h-auto max-h-[75vh] object-contain mx-auto"
                />
              </div>
              <p className="text-sm text-[#d5d9e2] text-center">{activeShot.tagline}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
