import React, { useEffect, useState } from 'react';
import type { LocaleCode } from '../i18n/config';
import {
  FALLBACK_RELEASES,
  SITE_BRAND,
  type ReleaseSummary,
} from '../lib/constants';
import { trackEvent } from '../lib/analytics';

interface ChangelogTimelineProps {
  locale: LocaleCode;
}

interface ParsedBullet {
  title: string;
  body: string;
}

const UI_COPY: Record<
  LocaleCode,
  {
    latest: string;
    download: string;
    onGithub: string;
    liveSynced: string;
    rssLabel: string;
    githubLabel: string;
    subtitleLead: string;
    subtitleMid: string;
    subtitleOr: string;
    subtitleEnd: string;
  }
> = {
  en: {
    latest: 'Latest',
    download: 'Download',
    onGithub: 'On GitHub',
    liveSynced: 'Synced live from koraymers/SideClick',
    rssLabel: 'RSS feed',
    githubLabel: 'releases on GitHub',
    subtitleLead: 'What’s new in SideClick, release by release — pulled live from the GitHub repository. Follow along with the ',
    subtitleMid: '',
    subtitleOr: ' or the ',
    subtitleEnd: '.',
  },
  tr: {
    latest: 'En Güncel',
    download: 'İndir',
    onGithub: 'GitHub’da Gör',
    liveSynced: 'koraymers/SideClick deposundan canlı güncellenir',
    rssLabel: 'RSS akışı',
    githubLabel: 'GitHub sürümleri',
    subtitleLead: 'SideClick’teki her yenilik, sürüm sürüm — doğrudan GitHub deposundan canlı çekilir. ',
    subtitleMid: '',
    subtitleOr: ' veya ',
    subtitleEnd: ' üzerinden takip edebilirsiniz.',
  },
  es: {
    latest: 'Última',
    download: 'Descargar',
    onGithub: 'En GitHub',
    liveSynced: 'Sincronizado en vivo desde koraymers/SideClick',
    rssLabel: 'feed RSS',
    githubLabel: 'lanzamientos en GitHub',
    subtitleLead: 'Novedades de SideClick, versión a versión — obtenidas en directo desde GitHub. Sigue los cambios mediante el ',
    subtitleMid: '',
    subtitleOr: ' o los ',
    subtitleEnd: '.',
  },
  'zh-hans': {
    latest: '最新',
    download: '下载',
    onGithub: 'GitHub 查看',
    liveSynced: '实时同步自 koraymers/SideClick',
    rssLabel: 'RSS 订阅',
    githubLabel: 'GitHub Releases',
    subtitleLead: 'SideClick 每个版本的更新记录，直接从 GitHub 仓库实时获取。你可以通过 ',
    subtitleMid: '',
    subtitleOr: ' 或 ',
    subtitleEnd: ' 持续关注。',
  },
  de: {
    latest: 'Aktuell',
    download: 'Laden',
    onGithub: 'Auf GitHub',
    liveSynced: 'Live synchronisiert mit koraymers/SideClick',
    rssLabel: 'RSS-Feed',
    githubLabel: 'Releases auf GitHub',
    subtitleLead: 'Was es Neues in SideClick gibt, Version für Version — live aus dem GitHub-Repository. Verfolge Updates über den ',
    subtitleMid: '',
    subtitleOr: ' oder die ',
    subtitleEnd: '.',
  },
  fr: {
    latest: 'Dernière',
    download: 'Télécharger',
    onGithub: 'Sur GitHub',
    liveSynced: 'Synchronisé en direct depuis koraymers/SideClick',
    rssLabel: 'flux RSS',
    githubLabel: 'versions sur GitHub',
    subtitleLead: 'Toutes les nouveautés de SideClick, version par version — synchronisées en direct depuis GitHub. Suivez le ',
    subtitleMid: '',
    subtitleOr: ' ou les ',
    subtitleEnd: '.',
  },
  it: {
    latest: 'Ultima',
    download: 'Scarica',
    onGithub: 'Su GitHub',
    liveSynced: 'Sincronizzato in diretta da koraymers/SideClick',
    rssLabel: 'feed RSS',
    githubLabel: 'release su GitHub',
    subtitleLead: 'Tutte le novità di SideClick, versione dopo versione — aggiornate in diretta da GitHub. Segui gli aggiornamenti via ',
    subtitleMid: '',
    subtitleOr: ' o le ',
    subtitleEnd: '.',
  },
  ru: {
    latest: 'Последняя',
    download: 'Скачать',
    onGithub: 'На GitHub',
    liveSynced: 'Синхронизируется в реальном времени с koraymers/SideClick',
    rssLabel: 'RSS-ленту',
    githubLabel: 'релизы на GitHub',
    subtitleLead: 'Что нового в SideClick, релиз за релизом — данные загружаются напрямую из GitHub. Подпишитесь на ',
    subtitleMid: '',
    subtitleOr: ' или смотрите ',
    subtitleEnd: '.',
  },
};

const CloverMark: React.FC = () => (
  <svg
    viewBox="0 0 16 16"
    fill="currentColor"
    className="mark size-3.5 shrink-0 mt-[0.3rem]"
    style={{ ['--mark-turn' as string]: '45deg' }}
    aria-hidden="true"
  >
    <circle cx="5.2" cy="5.2" r="2.6" />
    <circle cx="10.8" cy="5.2" r="2.6" />
    <circle cx="5.2" cy="10.8" r="2.6" />
    <circle cx="10.8" cy="10.8" r="2.6" />
  </svg>
);

function formatDate(iso: string, locale: LocaleCode): string {
  const bcp = locale === 'zh-hans' ? 'zh-CN' : locale;
  try {
    return new Intl.DateTimeFormat(bcp, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

function cleanMarkdownInline(raw: string): string {
  return raw
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1')
    .replace(/https?:\/\/github\.com\/koraymers\/SideClick\/pull\/(\d+)/g, 'PR #$1')
    .replace(/\s+by\s+@[\w-]+\s+in\s+PR\s+#(\d+)/gi, ' (PR #$1)')
    .replace(/`/g, '')
    .replace(/\*\*/g, '')
    .replace(/\*(?!\s)/g, '')
    .trim();
}

function parseReleaseNotes(body: string, fallbackSummary: string): { summary: string; bullets: ParsedBullet[] } {
  const lines = body
    .replace(/\r/g, '')
    .split('\n')
    .map((l) => l.trim());

  let summary = '';
  const bullets: ParsedBullet[] = [];
  let inCodeBlock = false;

  for (const line of lines) {
    if (line.startsWith('```')) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (inCodeBlock || !line) continue;
    if (/^#{1,6}\s/.test(line)) continue;
    if (/^\*\*SHA-256/i.test(line) || /^SHA-256/i.test(line)) continue;
    if (/^[0-9a-f]{64}\b/i.test(line)) continue;
    if (/^Full Changelog:/i.test(line)) continue;

    const bulletMatch = line.match(/^[-*]\s+(.+)$/);
    if (bulletMatch) {
      const content = bulletMatch[1];
      const boldColon = content.match(/^\*\*([^*]+?)(?::)?\*\*\s*:?\s*(.*)$/);
      if (boldColon) {
        const title = cleanMarkdownInline(boldColon[1]).replace(/:$/, '');
        const rest = cleanMarkdownInline(boldColon[2]);
        bullets.push({ title, body: rest });
      } else {
        const conventional = content.match(/^(?:feat|fix|chore|perf|refactor|security|docs)(?:\(([^)]+)\))?:\s+(.+)$/i);
        if (conventional) {
          const scope = conventional[1]
            ? conventional[1].charAt(0).toUpperCase() + conventional[1].slice(1)
            : 'Update';
          const desc = cleanMarkdownInline(conventional[2]);
          bullets.push({ title: scope, body: desc });
        } else {
          const colonSplit = content.match(/^([^:]{3,42}):\s+(.+)$/);
          if (colonSplit) {
            bullets.push({
              title: cleanMarkdownInline(colonSplit[1]),
              body: cleanMarkdownInline(colonSplit[2]),
            });
          } else {
            const cleaned = cleanMarkdownInline(content);
            if (cleaned) bullets.push({ title: cleaned, body: '' });
          }
        }
      }
      continue;
    }

    if (!summary && line.length > 20) {
      summary = cleanMarkdownInline(line);
    }
  }

  if (bullets.length === 0) {
    if (summary) {
      const parts = summary
        .split(/,\s+(?=[A-Z0-9])|;\s+|\.\s+/)
        .map((s) => s.replace(/\.$/, '').trim())
        .filter((s) => s.length > 4);
      if (parts.length > 1) {
        for (const p of parts.slice(0, 5)) {
          bullets.push({ title: p, body: '' });
        }
      } else {
        bullets.push({ title: fallbackSummary, body: summary });
      }
    } else {
      bullets.push({ title: fallbackSummary, body: '' });
    }
  }

  return {
    summary:
      summary ||
      (bullets[0]?.body ? `${bullets[0].title}: ${bullets[0].body}` : bullets[0]?.title) ||
      fallbackSummary,
    bullets: bullets.slice(0, 7),
  };
}

export const ChangelogTimeline: React.FC<ChangelogTimelineProps> = ({ locale }) => {
  const [releases, setReleases] = useState<ReleaseSummary[]>(FALLBACK_RELEASES);
  const [liveSynced, setLiveSynced] = useState(false);
  const copy = UI_COPY[locale] ?? UI_COPY.en;

  useEffect(() => {
    let active = true;
    fetch('/api/releases')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: ReleaseSummary[] | null) => {
        if (active && Array.isArray(data) && data.length > 0) {
          setReleases(data);
          setLiveSynced(true);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      {/* Clove subtitle with inline dotted-underline RSS & GitHub links */}
      <p className="mt-5 max-w-[54ch] text-[1.0625rem]/7 text-pretty text-ink-secondary">
        {copy.subtitleLead}
        <a href="/changelog/rss.xml" className="clove-link">
          {copy.rssLabel}
        </a>
        {copy.subtitleOr}
        <a
          href={SITE_BRAND.allReleasesUrl}
          target="_blank"
          rel="noopener noreferrer nofollow"
          data-track-outbound="github_releases"
          className="clove-link"
        >
          {copy.githubLabel}
        </a>
        {copy.subtitleEnd}
      </p>

      {liveSynced && (
        <p className="mt-3 inline-flex items-center gap-2 mono text-[11px] text-ink-tertiary">
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--vivid-green)] clove-pulse-anim" aria-hidden="true" />
          <span>{copy.liveSynced}</span>
        </p>
      )}

      {/* Exact Clove 5fr / 7fr Split Release Cards */}
      <ol role="list" className="stack mt-12 sm:mt-14 flex flex-col gap-3">
        {releases.map((rel, idx) => {
          const anchorId = rel.tagName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
          const cleanVersion = rel.tagName.replace(/^v/i, '');
          const displayTitle = rel.name.toLowerCase().includes('sideclick')
            ? rel.name
            : `SideClick ${rel.tagName}`;
          const parsed = parseReleaseNotes(rel.body, displayTitle);
          const dmgHref =
            idx === 0
              ? '/api/download'
              : `https://github.com/koraymers/SideClick/releases/download/${rel.tagName}/SideClick-${cleanVersion}.dmg`;
          const isExternalDmg = idx !== 0;

          return (
            <li
              key={rel.tagName}
              id={anchorId}
              className="grid scroll-mt-28 gap-1.5 rounded-card bg-surface-muted shadow-card p-1.5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
            >
              {/* Left Metadata Column (.card-side — dims/blurs when hovering feature card) */}
              <article className="card-side flex flex-col p-5 sm:p-6">
                <div className="flex flex-wrap items-center gap-2.5 text-ink-secondary">
                  <span className="rounded-[7px] bg-[#19191a] px-2 py-0.5 mono text-xs font-medium text-[#f4f4f5]">
                    {cleanVersion}
                  </span>
                  <time dateTime={rel.publishedAt.slice(0, 10)} className="mono text-xs">
                    {formatDate(rel.publishedAt, locale)}
                  </time>
                  {idx === 0 && (
                    <span className="mono text-xs font-medium text-[var(--vivid-green)]">
                      {copy.latest}
                    </span>
                  )}
                </div>

                <h2 className="mt-5 text-2xl/8 display tracking-[-0.03em] text-ink">
                  <a href={`#${anchorId}`} className="hover:opacity-80 transition-opacity">
                    {displayTitle}
                  </a>
                </h2>

                <p className="mt-2 max-w-[52ch] text-[0.9375rem]/6 text-pretty text-ink-secondary">
                  {parsed.summary}
                </p>

                <div className="mt-6 flex flex-wrap gap-2 lg:mt-auto lg:pt-8">
                  <a
                    href={dmgHref}
                    target={isExternalDmg ? '_blank' : undefined}
                    rel={isExternalDmg ? 'noopener noreferrer nofollow' : undefined}
                    data-track-download={idx === 0 ? 'changelog_latest' : undefined}
                    data-track-outbound={isExternalDmg ? 'github_release_dmg' : undefined}
                    onClick={() =>
                      trackEvent('changelog_download_clicked', {
                        version: rel.tagName,
                        is_latest: idx === 0,
                        locale,
                      })
                    }
                    className="btn-panel h-8 rounded-[9px] px-3 text-sm"
                  >
                    {copy.download} {cleanVersion}
                  </a>
                  <a
                    href={rel.htmlUrl}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    data-track-outbound="github_releases"
                    className="btn-panel h-8 rounded-[9px] px-3 text-sm"
                  >
                    {copy.onGithub}
                  </a>
                </div>
              </article>

              {/* Right Inset White Feature List Card (.lift .marks — exact Clove interaction) */}
              <dl className="lift marks flex flex-col gap-4 rounded-[18px] panel p-5 sm:p-6">
                {parsed.bullets.map((item, bIdx) => (
                  <div key={`${rel.tagName}-${bIdx}`} className="flex gap-3">
                    <CloverMark />
                    <div className="min-w-0">
                      <dt className="text-[0.9375rem]/6 font-medium text-ink">{item.title}</dt>
                      {item.body && (
                        <dd className="mt-0.5 max-w-[60ch] text-[0.9375rem]/6 text-pretty text-ink-secondary">
                          {item.body}
                        </dd>
                      )}
                    </div>
                  </div>
                ))}
              </dl>
            </li>
          );
        })}
      </ol>
    </div>
  );
};
