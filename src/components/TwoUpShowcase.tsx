import React from 'react';
import type { SiteTranslations } from '../i18n/types';
import { getWorkspaceScreenshotPath } from '../lib/constants';

interface TwoUpShowcaseProps {
  workspaces: SiteTranslations['featuresPage']['workspaces'];
}

/**
 * Mirrors Clove's Section 3 two-up wallpaper showcase ("Find it, then run it." / "A menu bar with room in it.")
 * using SideClick's existing localized App Wheel (03_app_wheel) & Text Bar (09_text_bar) workspaces.
 */
export const TwoUpShowcase: React.FC<TwoUpShowcaseProps> = ({ workspaces }) => {
  const wheel = workspaces.find((w) => w.id === 'wheel') ?? workspaces[2];
  const textBar = workspaces.find((w) => w.id === 'textbar') ?? workspaces[8];

  if (!wheel || !textBar) return null;

  const cards = [
    {
      ws: wheel,
      wallClass: 'wall-mint',
      keys: ['Fn', 'M3'],
    },
    {
      ws: textBar,
      wallClass: 'wall-rose',
      keys: ['⌘', '⇧', 'T'],
    },
  ];

  return (
    <section aria-label="Quick launch and inline tools" className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-6 gap-y-12">
        {cards.map(({ ws, wallClass, keys }) => (
          <article key={ws.id} className="flex flex-col">
            <div
              className={`wallpaper ${wallClass} rounded-panel shadow-card p-5 sm:p-8 aspect-[5/4] flex items-center justify-center overflow-hidden group`}
            >
              <img
                src={getWorkspaceScreenshotPath(ws.screenshot)}
                alt={ws.screenshotAlt}
                loading="lazy"
                width={1400}
                height={917}
                className="w-full h-full object-contain drop-shadow-[0_24px_48px_rgba(0,0,0,0.3)] transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.025]"
              />
            </div>

            <div className="mt-5 px-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-[1.375rem]/7 sm:text-[1.5rem]/8 display tracking-[-0.03em] text-ink">
                  {ws.name}
                </h3>
                <div className="inline-flex items-center gap-1" aria-hidden="true">
                  {keys.map((k) => (
                    <kbd key={k} className="kbd">
                      {k}
                    </kbd>
                  ))}
                </div>
              </div>
              <p className="mt-2 text-[0.9375rem]/6 text-ink-secondary max-w-[52ch]">
                {ws.tagline}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};
