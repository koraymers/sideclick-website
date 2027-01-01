import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Copy, Plus } from 'lucide-react';
import type { SiteTranslations } from '../i18n/types';
import { trackEvent } from '../lib/analytics';

interface FaqSectionProps {
  t: SiteTranslations['faq'];
  id?: string;
}

export const FaqSection: React.FC<FaqSectionProps> = ({ t, id = 'faq' }) => {
  const [openId, setOpenId] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyCommand = async (itemId: string, cmd: string) => {
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedId(itemId);
      trackEvent('faq_command_copied', { faq_id: itemId });
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <section id={id} className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-20">
      {/* Exact Clove 2-Column Sticky FAQ Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] gap-10 lg:gap-16 items-start">
        <div className="lg:sticky lg:top-28">
          <h2 className="max-w-[12ch] text-[2rem]/[1.08] sm:text-[3rem]/[1.04] display tracking-[-0.042em] text-balance text-ink">
            {t.title}
          </h2>
          <p className="mt-3.5 text-[0.9375rem]/6 text-ink-secondary max-w-[32ch]">
            {t.subtitle}
          </p>
        </div>

        {/* Hairline Accordion Rows (+ smoothly rotates 45deg to x) */}
        <div>
          {t.items.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div key={item.id} className="clove-faq-item">
                <button
                  type="button"
                  onClick={() => {
                    const next = isOpen ? '' : item.id;
                    setOpenId(next);
                    if (next) trackEvent('faq_question_opened', { faq_id: item.id });
                  }}
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${item.id}`}
                  className="w-full py-5 text-left flex items-center justify-between gap-4 group"
                >
                  <span className="text-[1rem]/6 font-medium text-ink group-hover:opacity-75 transition-opacity">
                    {item.question}
                  </span>
                  <Plus
                    className={`w-4 h-4 text-ink-tertiary shrink-0 transition-transform duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                      isOpen ? 'rotate-45 text-ink' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`faq-panel-${item.id}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.26, ease: [0.23, 1, 0.32, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="pb-5 pr-6 text-[0.9375rem]/6 text-ink-secondary">
                        <p>{item.answer}</p>
                        {item.command && (
                          <div className="mt-3.5 flex items-center justify-between gap-2 rounded-[12px] bg-surface-muted border border-hairline px-3.5 py-2.5">
                            <code className="mono text-xs text-ink break-all">{item.command}</code>
                            <button
                              type="button"
                              onClick={() => copyCommand(item.id, item.command!)}
                              className="p-1.5 rounded-lg bg-surface shadow-card shrink-0 hover:opacity-80 transition-opacity"
                              aria-label="Copy command"
                            >
                              {copiedId === item.id ? (
                                <Check className="w-3.5 h-3.5 text-[var(--vivid-green)]" />
                              ) : (
                                <Copy className="w-3.5 h-3.5 text-ink-secondary" />
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
