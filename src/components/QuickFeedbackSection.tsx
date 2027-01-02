import React, { useState } from 'react';
import {
  Check,
  Coffee,
  Copy,
  ExternalLink,
  GitPullRequest,
  MessageSquarePlus,
  Star,
} from 'lucide-react';
import type { SiteTranslations } from '../i18n/types';
import { SITE_BRAND } from '../lib/constants';
import { trackEvent } from '../lib/analytics';

const GithubIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55 0-.27-.01-1.17-.02-2.12-3.2.69-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.02 1.76 2.69 1.25 3.34.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a10.97 10.97 0 0 1 5.76 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.24 2.76.12 3.05.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.39-5.25 5.67.41.35.78 1.05.78 2.13 0 1.54-.01 2.77-.01 3.15 0 .3.2.67.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
  </svg>
);

const XIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const LinkedInIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
  </svg>
);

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
    <section id={id} className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
      <div className="max-w-2xl mb-8 sm:mb-10">
        <h2 className="max-w-[20ch] text-[2rem]/[1.12] sm:text-[3rem]/[1.06] display tracking-[-0.042em] text-balance text-ink">
          {t.title}
        </h2>
        <p className="mt-3 text-[1.0625rem]/7 text-ink-secondary">{t.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Clove Panel Quick Feedback Composer (Declarative WebMCP Form) */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleOpenIssue();
          }}
          toolname="compose_sideclick_feedback"
          tooldescription="Compose a SideClick bug report, feature request, feedback note, or question and open a pre-filled GitHub issue on koraymers/SideClick."
          className="lg:col-span-7 panel rounded-panel p-6 sm:p-8"
        >
          {/* Category Pills */}
          <div className="flex flex-wrap gap-1.5 mb-6" role="radiogroup" aria-label="Feedback category">
            {categories.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-[0.875rem] font-medium transition-colors ${
                    active
                      ? 'bg-solid text-on-solid'
                      : 'bg-surface-muted text-ink-secondary hover:text-ink'
                  }`}
                >
                  {t.categories[cat]}
                </button>
              );
            })}
          </div>

          {/* 1–5 Tactile Rating */}
          <div className="mb-5">
            <div className="flex items-center justify-between mb-2">
              <label className="text-[0.875rem] font-medium text-ink">{t.ratingLabel}</label>
              <span className="mono text-xs text-ink-secondary">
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
                  className={`h-10 rounded-[12px] border flex items-center justify-center gap-1 text-sm font-medium transition-colors ${
                    rating >= num
                      ? 'bg-solid text-on-solid border-transparent'
                      : 'bg-surface-muted border-hairline text-ink-tertiary hover:text-ink'
                  }`}
                >
                  <Star
                    className="w-3.5 h-3.5"
                    fill={rating >= num ? 'currentColor' : 'none'}
                    aria-hidden="true"
                  />
                  <span className="mono text-xs">{num}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Message */}
          <div className="mb-4">
            <label htmlFor="sc-feedback-msg" className="block text-[0.875rem] font-medium text-ink mb-2">
              {t.messageLabel}
            </label>
            <textarea
              id="sc-feedback-msg"
              name="message"
              rows={4}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (warning) setWarning(false);
              }}
              placeholder={t.messagePlaceholder}
              toolparamdescription="The bug report, feature idea, question, or feedback message to include in the GitHub issue."
              className="w-full rounded-[14px] bg-surface-muted border border-hairline px-3.5 py-2.5 text-[0.9375rem] text-ink placeholder:text-ink-tertiary focus:border-[var(--accent)] focus:outline-none resize-y"
            />
            {warning && (
              <p className="mt-1.5 text-xs font-medium text-[var(--vivid-red)]">{t.emptyWarning}</p>
            )}
          </div>

          {/* Optional GitHub Handle */}
          <div className="mb-6">
            <label htmlFor="sc-feedback-contact" className="block text-[0.875rem] font-medium text-ink mb-2">
              {t.contactLabel}
            </label>
            <input
              id="sc-feedback-contact"
              name="github_handle"
              type="text"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder={t.contactPlaceholder}
              toolparamdescription="Optional GitHub username (e.g. @handle) for follow-up on the issue."
              className="w-full h-11 rounded-[14px] bg-surface-muted border border-hairline px-3.5 text-[0.9375rem] text-ink placeholder:text-ink-tertiary focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-2.5">
            <button
              type="submit"
              className="btn-solid h-11 rounded-[12px] px-5 text-[0.9375rem] flex-1 sm:flex-none"
            >
              <GithubIcon className="w-4 h-4" />
              <span>{t.openIssueBtn}</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-65" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="btn-panel h-11 rounded-[12px] px-4 text-[0.9375rem] flex-1 sm:flex-none"
            >
              {copied ? (
                <Check className="w-4 h-4 text-[var(--vivid-green)]" aria-hidden="true" />
              ) : (
                <Copy className="w-4 h-4 text-ink-secondary" aria-hidden="true" />
              )}
              <span>{copied ? t.copiedBtn : t.copyBtn}</span>
            </button>
          </div>
        </form>

        {/* Right: 1-Week Pledge + Community Links (Clove .stack / .lift) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="wall-card-surface rounded-panel p-6">
            <span className="mono text-[10.5px] uppercase tracking-[0.14em] text-[var(--accent)] font-semibold">
              {t.pledgeTitle}
            </span>
            <p className="mt-2 text-[0.9375rem]/6 text-ink">{t.pledgeBody}</p>
          </div>

          <div className="stack grid grid-cols-1 gap-3">
            {[
              {
                href: SITE_BRAND.issuesUrl,
                trackTarget: 'github_issues',
                color: 'var(--vivid-violet)',
                icon: <MessageSquarePlus className="w-5 h-5" />,
                title: t.links.issuesTitle,
                desc: t.links.issuesDesc,
              },
              {
                href: SITE_BRAND.pullsUrl,
                trackTarget: 'github_prs',
                color: 'var(--vivid-green)',
                icon: <GitPullRequest className="w-5 h-5" />,
                title: t.links.prTitle,
                desc: t.links.prDesc,
              },
              {
                href: SITE_BRAND.xUrl,
                trackTarget: 'x',
                color: 'var(--vivid-blue)',
                icon: <XIcon className="w-4 h-4" />,
                title: t.links.xTitle,
                desc: t.links.xDesc,
              },
              {
                href: SITE_BRAND.linkedinUrl,
                trackTarget: 'linkedin',
                color: '#0A66C2',
                icon: <LinkedInIcon className="w-4 h-4" />,
                title: 'LinkedIn',
                desc: 'linkedin.com/in/koraymersinli',
              },
              {
                href: SITE_BRAND.coffeeUrl,
                trackTarget: 'buymeacoffee',
                color: 'var(--vivid-orange)',
                icon: <Coffee className="w-5 h-5" />,
                title: t.links.coffeeTitle,
                desc: t.links.coffeeDesc,
              },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer nofollow"
                data-track-outbound={item.trackTarget}
                className="lift panel rounded-[20px] p-4 flex items-center gap-3.5"
              >
                <div
                  className="mark w-10 h-10 rounded-[12px] bg-surface-muted flex items-center justify-center shrink-0"
                  style={{ color: item.color }}
                >
                  {item.icon}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[0.9375rem] font-semibold text-ink">{item.title}</p>
                  <p className="text-[0.8125rem] text-ink-secondary truncate">{item.desc}</p>
                </div>
                <ExternalLink className="w-4 h-4 text-ink-tertiary shrink-0" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
