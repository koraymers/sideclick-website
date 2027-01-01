import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, ChevronDown, Copy } from 'lucide-react';
import type { SiteTranslations } from '../i18n/types';
import { trackEvent } from '../lib/analytics';

interface FaqSectionProps {
  t: SiteTranslations['faq'];
  id?: string;
}

export const FaqSection: React.FC<FaqSectionProps> = ({ t, id = 'faq' }) => {
  const [openId, setOpenId] = useState<string>(t.items[3]?.id ?? t.items[0]?.id ?? '');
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
    <section id={id} className="py-20 sm:py-28 px-4 sm:px-6">
      <div className="max-w-[900px] mx-auto">
        <div className="text-center mb-12">
          <p className="mono text-[11px] uppercase tracking-[0.18em] text-[var(--lavt)] mb-3">
            {t.eyebrow}
          </p>
          <h2 className="ld-h2 text-[var(--ink)]">{t.title}</h2>
          <p className="mt-4 text-[17px] text-[var(--t2)] max-w-[620px] mx-auto">{t.subtitle}</p>
        </div>

        <div className="space-y-3">
          {t.items.map((item, idx) => {
            const isOpen = openId === item.id;
            return (
              <div
                key={item.id}
                className={`ld-card rounded-[24px] overflow-hidden transition-colors ${
                  isOpen ? 'border-[var(--lavr)]' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    const next = isOpen ? '' : item.id;
                    setOpenId(next);
                    if (next) trackEvent('faq_question_opened', { faq_id: item.id });
                  }}
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${item.id}`}
                  className="w-full px-5 sm:px-6 py-5 text-left flex items-center justify-between gap-4 hover:bg-[var(--slot)] transition-colors"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <span className="mono text-xs text-[var(--t3)] mt-1 shrink-0 w-6">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="text-[16px] sm:text-[17px] font-semibold tracking-tight text-[var(--ink)] leading-snug">
                      {item.question}
                    </span>
                  </div>
                  <ChevronDown
                    className={`w-5 h-5 text-[var(--t3)] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[var(--accent)]' : ''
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
                      transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 sm:px-6 pb-6 pt-1 pl-[54px] sm:pl-[60px] text-[15px] leading-relaxed text-[var(--t2)]">
                        <p>{item.answer}</p>
                        {item.command && (
                          <div className="mt-4 flex items-center justify-between gap-2 rounded-2xl bg-[var(--slot)] border border-[var(--line2)] px-4 py-3">
                            <code className="mono text-xs text-[var(--ink)] break-all">
                              {item.command}
                            </code>
                            <button
                              type="button"
                              onClick={() => copyCommand(item.id, item.command!)}
                              className="p-2 rounded-xl bg-[var(--card)] border border-[var(--line)] hover:border-[var(--accent)] shrink-0 transition-colors"
                              aria-label="Copy command"
                            >
                              {copiedId === item.id ? (
                                <Check className="w-3.5 h-3.5 text-[var(--okt)]" />
                              ) : (
                                <Copy className="w-3.5 h-3.5 text-[var(--t2)]" />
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
