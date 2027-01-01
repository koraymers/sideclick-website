import React, { useState } from 'react';
import {
  Check,
  Coffee,
  Copy,
  ExternalLink,
  GitPullRequest,
  Mail,
  MessageSquarePlus,
  Star,
} from 'lucide-react';

const GithubIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55 0-.27-.01-1.17-.02-2.12-3.2.69-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.02 1.76 2.69 1.25 3.34.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a10.97 10.97 0 0 1 5.76 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.24 2.76.12 3.05.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.39-5.25 5.67.41.35.78 1.05.78 2.13 0 1.54-.01 2.77-.01 3.15 0 .3.2.67.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
  </svg>
);
import type { SiteTranslations } from '../i18n/types';
import { SITE_BRAND } from '../lib/constants';
import { trackEvent } from '../lib/analytics';

interface QuickFeedbackSectionProps {
  t: SiteTranslations['feedback'];
  id?: string;
}

type CategoryKey = 'bug' | 'feature' | 'feedback' | 'question';

const CATEGORY_LABELS_MAP: Record<CategoryKey, string> = {
  bug: 'bug',
  feature: 'enhancement',
  feedback: 'feedback',
  question: 'question',
};

export const QuickFeedbackSection: React.FC<QuickFeedbackSectionProps> = ({
  t,
  id = 'feedback',
}) => {
  const [category, setCategory] = useState<CategoryKey>('feedback');
  const [rating, setRating] = useState<number>(5);
  const [message, setMessage] = useState('');
  const [contact, setContact] = useState('');
  const [copied, setCopied] = useState(false);
  const [warning, setWarning] = useState(false);

  const buildFormattedBody = () => {
    const lines = [
      `**Category:** ${t.categories[category]}`,
      `**Rating:** ${rating}/5 (${t.ratingLabels[rating - 1]})`,
      '',
      '**Message:**',
      message.trim() || '(no message entered)',
    ];
    if (contact.trim()) {
      lines.push('', `**Contact:** ${contact.trim()}`);
    }
    lines.push('', '---', '*Submitted via SideClick website quick feedback*');
    return lines.join('\n');
  };

  const handleOpenIssue = () => {
    if (!message.trim()) {
      setWarning(true);
      return;
    }
    setWarning(false);
    trackEvent('feedback_submitted', { channel: 'github_issue', category, rating });
    const title = `[${t.categories[category]}] ${message.trim().slice(0, 64)}`;
    const params = new URLSearchParams({
      title,
      body: buildFormattedBody(),
      labels: CATEGORY_LABELS_MAP[category],
    });
    window.open(`${SITE_BRAND.newIssueUrl}?${params.toString()}`, '_blank', 'noopener,noreferrer');
  };

  const handleSendEmail = () => {
    if (!message.trim()) {
      setWarning(true);
      return;
    }
    setWarning(false);
    trackEvent('feedback_submitted', { channel: 'email', category, rating });
    const subject = `SideClick ${t.categories[category]} (${rating}/5)`;
    const body = buildFormattedBody().replaceAll('**', '');
    window.location.href = `mailto:${SITE_BRAND.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const handleCopy = async () => {
    if (!message.trim()) {
      setWarning(true);
      return;
    }
    setWarning(false);
    try {
      await navigator.clipboard.writeText(buildFormattedBody());
      trackEvent('feedback_submitted', { channel: 'copy', category, rating });
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const categories: CategoryKey[] = ['bug', 'feature', 'feedback', 'question'];

  return (
    <section id={id} className="py-20 sm:py-24 px-4 sm:px-6">
      <div className="max-w-[1180px] mx-auto">
        <div className="text-center max-w-[680px] mx-auto mb-12">
          <p className="mono text-[11px] uppercase tracking-[0.18em] text-[var(--lavt)] mb-3">
            {t.eyebrow}
          </p>
          <h2 className="ld-h2 text-[var(--ink)]">{t.title}</h2>
          <p className="mt-4 text-[17px] text-[var(--t2)]">{t.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Quick Feedback Composer (Option C — Zero DB, Pre-filled Issue / Email / Copy) */}
          <div className="lg:col-span-7 ld-card rounded-[32px] p-6 sm:p-8">
            {/* Category Pills */}
            <div className="flex flex-wrap gap-2 mb-6" role="radiogroup" aria-label="Feedback category">
              {categories.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setCategory(cat)}
                    className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
                      active
                        ? 'bg-[var(--inv)] text-[var(--invt)] border-[var(--inv)]'
                        : 'bg-[var(--slot)] text-[var(--t2)] border-[var(--line)] hover:border-[var(--line2)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {t.categories[cat]}
                  </button>
                );
              })}
            </div>

            {/* Quick 1–5 Tactile Rating */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-[var(--ink)]">{t.ratingLabel}</label>
                <span className="mono text-xs text-[var(--lavt)]">
                  {rating}/5 · {t.ratingLabels[rating - 1]}
                </span>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {[1, 2, 3, 4, 5].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setRating(num)}
                    aria-label={`${num} of 5: ${t.ratingLabels[num - 1]}`}
                    className={`h-11 rounded-2xl border flex items-center justify-center gap-1 text-sm font-semibold transition-all ${
                      rating >= num
                        ? 'bg-[var(--lavw)] border-[var(--accent)] text-[var(--lavt)]'
                        : 'bg-[var(--slot)] border-[var(--line)] text-[var(--t3)]'
                    }`}
                  >
                    <Star
                      className="w-4 h-4"
                      fill={rating >= num ? 'currentColor' : 'none'}
                      aria-hidden="true"
                    />
                    <span className="mono text-xs">{num}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Message */}
            <div className="mb-5">
              <label htmlFor="sc-feedback-msg" className="block text-sm font-medium text-[var(--ink)] mb-2">
                {t.messageLabel}
              </label>
              <textarea
                id="sc-feedback-msg"
                rows={4}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (warning) setWarning(false);
                }}
                placeholder={t.messagePlaceholder}
                className="w-full rounded-2xl bg-[var(--slot)] border border-[var(--line2)] px-4 py-3 text-[15px] text-[var(--ink)] placeholder:text-[var(--t3)] focus:border-[var(--accent)] focus:outline-none resize-y"
              />
              {warning && (
                <p className="mt-1.5 text-xs font-medium text-[var(--failt)]">{t.emptyWarning}</p>
              )}
            </div>

            {/* Optional Contact */}
            <div className="mb-6">
              <label htmlFor="sc-feedback-contact" className="block text-sm font-medium text-[var(--ink)] mb-2">
                {t.contactLabel}
              </label>
              <input
                id="sc-feedback-contact"
                type="text"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder={t.contactPlaceholder}
                className="w-full h-11 rounded-2xl bg-[var(--slot)] border border-[var(--line2)] px-4 text-[14px] text-[var(--ink)] placeholder:text-[var(--t3)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleOpenIssue}
                className="ld-btn-primary h-11 px-5 text-sm flex-1 sm:flex-none"
              >
                <GithubIcon className="w-4 h-4" />
                <span>{t.openIssueBtn}</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-70" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleSendEmail}
                className="ld-btn-secondary h-11 px-5 text-sm flex-1 sm:flex-none"
              >
                <Mail className="w-4 h-4" aria-hidden="true" />
                <span>{t.sendEmailBtn}</span>
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="ld-btn-secondary h-11 px-4 text-sm"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-[var(--okt)]" aria-hidden="true" />
                ) : (
                  <Copy className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{copied ? t.copiedBtn : t.copyBtn}</span>
              </button>
            </div>
          </div>

          {/* Right Community Channels & 1-Week Pledge */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-[28px] p-6 bg-[var(--lavw)] border border-[var(--lavr)]">
              <span className="mono text-[10px] uppercase tracking-[0.16em] text-[var(--lavt)] font-semibold">
                {t.pledgeTitle}
              </span>
              <p className="mt-2 text-[15px] leading-relaxed text-[var(--ink)]">{t.pledgeBody}</p>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {[
                {
                  href: SITE_BRAND.issuesUrl,
                  trackTarget: 'github_issues',
                  icon: <MessageSquarePlus className="w-5 h-5 text-[var(--accent)]" />,
                  title: t.links.issuesTitle,
                  desc: t.links.issuesDesc,
                },
                {
                  href: SITE_BRAND.pullsUrl,
                  trackTarget: 'github_prs',
                  icon: <GitPullRequest className="w-5 h-5 text-[var(--okt)]" />,
                  title: t.links.prTitle,
                  desc: t.links.prDesc,
                },
                {
                  href: `mailto:${SITE_BRAND.email}`,
                  trackTarget: 'email',
                  icon: <Mail className="w-5 h-5 text-[var(--lavt)]" />,
                  title: t.links.emailTitle,
                  desc: t.links.emailDesc,
                },
                {
                  href: SITE_BRAND.coffeeUrl,
                  trackTarget: 'buymeacoffee',
                  icon: <Coffee className="w-5 h-5 text-[#d98a00]" />,
                  title: t.links.coffeeTitle,
                  desc: t.links.coffeeDesc,
                },
              ].map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  target={item.href.startsWith('http') ? '_blank' : undefined}
                  rel={item.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                  data-track-outbound={item.trackTarget}
                  className="ld-card rounded-[22px] p-4 flex items-center gap-3.5 hover:border-[var(--lavr)] transition-colors"
                >
                  <div className="w-11 h-11 rounded-2xl bg-[var(--slot)] border border-[var(--line)] flex items-center justify-center shrink-0">
                    {item.icon}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[15px] font-semibold text-[var(--ink)]">{item.title}</p>
                    <p className="text-[13px] text-[var(--t2)] truncate">{item.desc}</p>
                  </div>
                  <ExternalLink className="w-4 h-4 text-[var(--t3)] shrink-0" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
