import React from 'react';

interface IconProps {
  className?: string;
}

/** Editorial thick-stroke (2px) Graphyn-style SVGs with SideClick Studio Violet accents */
export const SlotMouseIcon: React.FC<IconProps> = ({ className = 'slot-svg' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <rect x="13" y="6" width="22" height="36" rx="11" fill="#c8c0ff" stroke="#14161b" strokeWidth="2.4" />
    <path d="M24 6v14M13 20h22" stroke="#14161b" strokeWidth="2.4" strokeLinecap="round" />
    <rect x="22" y="10" width="4" height="7" rx="2" fill="#6d4aff" />
    <rect x="9" y="19" width="4" height="7" rx="2" fill="#28c840" stroke="#14161b" strokeWidth="1.8" />
    <rect x="9" y="28" width="4" height="6" rx="2" fill="#febc2e" stroke="#14161b" strokeWidth="1.8" />
  </svg>
);

export const SlotScrollIcon: React.FC<IconProps> = ({ className = 'slot-svg' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <rect x="14" y="5" width="20" height="38" rx="10" fill="#fbf7f0" stroke="#14161b" strokeWidth="2.4" />
    <rect x="20" y="12" width="8" height="14" rx="4" fill="#6d4aff" stroke="#14161b" strokeWidth="2" />
    <path d="M24 31v6M21 34l3 3 3-3" stroke="#28c840" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const SlotWindowsIcon: React.FC<IconProps> = ({ className = 'slot-svg' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <rect x="6" y="8" width="17" height="32" rx="4" fill="#c8c0ff" stroke="#14161b" strokeWidth="2.4" />
    <rect x="26" y="8" width="16" height="14" rx="4" fill="#28c840" stroke="#14161b" strokeWidth="2.4" />
    <rect x="26" y="26" width="16" height="14" rx="4" fill="#febc2e" stroke="#14161b" strokeWidth="2.4" />
  </svg>
);

export const SlotCmdTabIcon: React.FC<IconProps> = ({ className = 'slot-svg' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <rect x="5" y="14" width="38" height="22" rx="6" fill="#fbf7f0" stroke="#14161b" strokeWidth="2.4" />
    <rect x="10" y="19" width="8" height="12" rx="2.5" fill="#c8c0ff" stroke="#14161b" strokeWidth="2" />
    <rect x="20" y="19" width="8" height="12" rx="2.5" fill="#6d4aff" stroke="#14161b" strokeWidth="2" />
    <rect x="30" y="19" width="8" height="12" rx="2.5" fill="#28c840" stroke="#14161b" strokeWidth="2" />
  </svg>
);

export const CompareUtilitiesArt: React.FC<{ active: boolean }> = ({ active }) => (
  <svg viewBox="0 0 180 96" fill="none" className="w-full h-24 ico-sticker" aria-hidden="true">
    {active ? (
      <>
        <rect x="54" y="16" width="72" height="64" rx="16" fill="#c8c0ff" stroke="#14161b" strokeWidth="2.4" />
        <rect x="68" y="30" width="44" height="36" rx="8" fill="#6d4aff" stroke="#14161b" strokeWidth="2" />
        <path d="M80 48l6 6 14-14" stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="136" cy="22" r="9" fill="#28c840" stroke="#14161b" strokeWidth="2" />
      </>
    ) : (
      <>
        <rect x="16" y="18" width="40" height="26" rx="7" fill="#ffb4af" stroke="#14161b" strokeWidth="2.2" transform="rotate(-6 16 18)" />
        <rect x="64" y="14" width="44" height="28" rx="7" fill="#febc2e" stroke="#14161b" strokeWidth="2.2" transform="rotate(4 64 14)" />
        <rect x="118" y="20" width="42" height="26" rx="7" fill="#c8c0ff" stroke="#14161b" strokeWidth="2.2" transform="rotate(7 118 20)" />
        <rect x="34" y="50" width="46" height="28" rx="7" fill="#fbf7f0" stroke="#14161b" strokeWidth="2.2" transform="rotate(3 34 50)" />
        <rect x="92" y="52" width="48" height="26" rx="7" fill="#d9dce3" stroke="#14161b" strokeWidth="2.2" transform="rotate(-4 92 52)" />
      </>
    )}
  </svg>
);

export const CompareScrollArt: React.FC<{ active: boolean }> = ({ active }) => (
  <svg viewBox="0 0 180 96" fill="none" className="w-full h-24 ico-sticker" aria-hidden="true">
    <rect x="20" y="14" width="140" height="68" rx="14" fill={active ? '#efecff' : '#f3f2ee'} stroke="#14161b" strokeWidth="2.2" />
    {active ? (
      <path
        d="M32 64 C 58 64, 62 30, 90 30 C 118 30, 122 52, 148 26"
        stroke="#6d4aff"
        strokeWidth="4"
        strokeLinecap="round"
      />
    ) : (
      <path
        d="M32 66 H56 V50 H80 V36 H104 V48 H128 V26 H148"
        stroke="#ff5f57"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    )}
    <circle cx={active ? 148 : 104} cy={active ? 26 : 36} r="6.5" fill={active ? '#28c840' : '#febc2e'} stroke="#14161b" strokeWidth="2" />
  </svg>
);

export const CompareWindowsArt: React.FC<{ active: boolean }> = ({ active }) => (
  <svg viewBox="0 0 180 96" fill="none" className="w-full h-24 ico-sticker" aria-hidden="true">
    {active ? (
      <>
        <rect x="20" y="14" width="66" height="68" rx="10" fill="#c8c0ff" stroke="#14161b" strokeWidth="2.4" />
        <rect x="94" y="14" width="66" height="31" rx="10" fill="#4ade80" stroke="#14161b" strokeWidth="2.4" />
        <rect x="94" y="51" width="66" height="31" rx="10" fill="#febc2e" stroke="#14161b" strokeWidth="2.4" />
      </>
    ) : (
      <>
        <rect x="26" y="16" width="76" height="50" rx="8" fill="#fbf7f0" stroke="#14161b" strokeWidth="2.2" transform="rotate(-4 26 16)" />
        <rect x="64" y="26" width="84" height="50" rx="8" fill="#d9dce3" stroke="#14161b" strokeWidth="2.2" transform="rotate(5 64 26)" />
        <rect x="44" y="34" width="82" height="44" rx="8" fill="#ffb4af" stroke="#14161b" strokeWidth="2.2" />
      </>
    )}
  </svg>
);

export const ComparePrivacyArt: React.FC<{ active: boolean }> = ({ active }) => (
  <svg viewBox="0 0 180 96" fill="none" className="w-full h-24 ico-sticker" aria-hidden="true">
    {active ? (
      <>
        <path d="M90 12 L124 24 V48 C124 68 109 79 90 86 C71 79 56 68 56 48 V24 Z" fill="#4ade80" stroke="#14161b" strokeWidth="2.4" />
        <path d="M77 48 L86 57 L104 39" stroke="#14161b" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ) : (
      <>
        <path d="M52 60 H128 C137 60 144 53 144 45 C144 37 137 31 129 31 C126 19 115 12 103 12 C90 12 80 20 77 32 C64 31 54 40 52 50 Z" fill="#ffb4af" stroke="#14161b" strokeWidth="2.4" />
        <path d="M90 42 V78M78 66 L90 78 L102 66" stroke="#14161b" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      </>
    )}
  </svg>
);

export const PerkTemplatesIcon: React.FC<IconProps> = ({ className = 'w-11 h-11' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <rect x="6" y="10" width="36" height="28" rx="6" fill="#c8c0ff" stroke="#14161b" strokeWidth="2.2" />
    <path d="M6 19h36M18 19v19" stroke="#14161b" strokeWidth="2.2" />
    <circle cx="12" cy="14.5" r="1.7" fill="#ff5f57" />
    <circle cx="17" cy="14.5" r="1.7" fill="#febc2e" />
    <circle cx="22" cy="14.5" r="1.7" fill="#28c840" />
  </svg>
);

export const PerkMacrosIcon: React.FC<IconProps> = ({ className = 'w-11 h-11' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <rect x="7" y="8" width="14" height="14" rx="4" fill="#febc2e" stroke="#14161b" strokeWidth="2.2" />
    <rect x="27" y="26" width="14" height="14" rx="4" fill="#4ade80" stroke="#14161b" strokeWidth="2.2" />
    <path d="M21 15h8a4 4 0 0 1 4 4v7" stroke="#14161b" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M29 22l4 4 4-4" stroke="#14161b" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const PerkRamIcon: React.FC<IconProps> = ({ className = 'w-11 h-11' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <rect x="10" y="13" width="28" height="22" rx="5" fill="#4ade80" stroke="#14161b" strokeWidth="2.2" />
    <rect x="16" y="19" width="16" height="10" rx="2" fill="#fbf7f0" stroke="#14161b" strokeWidth="2" />
    <path d="M16 9v4M24 9v4M32 9v4M16 35v4M24 35v4M32 35v4" stroke="#14161b" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

export const PerkBackupIcon: React.FC<IconProps> = ({ className = 'w-11 h-11' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <path d="M11 10h20l8 8v20a4 4 0 0 1-4 4H11a4 4 0 0 1-4-4V14a4 4 0 0 1 4-4Z" fill="#fbf7f0" stroke="#14161b" strokeWidth="2.2" />
    <path d="M31 10v8h8" stroke="#14161b" strokeWidth="2.2" strokeLinejoin="round" />
    <rect x="14" y="25" width="20" height="11" rx="3" fill="#c8c0ff" stroke="#14161b" strokeWidth="2" />
  </svg>
);
