export interface PageMeta {
  title: string;
  description: string;
}

export interface HeroSlotItem {
  id: 'mouse' | 'scroll' | 'windows' | 'cmdtab';
  label: string;
  states: [string, string, string];
  statusLabel: string;
}

export interface ComparisonCardItem {
  id: 'utilities' | 'scroll' | 'windows' | 'privacy';
  title: string;
  beforeBadge: string;
  beforeDesc: string;
  afterBadge: string;
  afterDesc: string;
}

export interface AppProfileRule {
  key: string;
  action: string;
  status: string;
  feedback: string;
}

export interface AppProfileDemoItem {
  id: 'figma' | 'chrome' | 'spotify';
  name: string;
  shortBadge: string;
  accent: string;
  jobText: string;
  rules: [AppProfileRule, AppProfileRule, AppProfileRule];
  draftRule: {
    key: string;
    action: string;
    status: string;
    addPrompt: string;
    draftNotice: string;
    testedNotice: string;
    feedback: string;
  };
}

export interface WorkspaceDetail {
  id:
    | 'buttons'
    | 'scroll'
    | 'wheel'
    | 'windows'
    | 'cmdtab'
    | 'preview'
    | 'automations'
    | 'focus'
    | 'textbar'
    | 'system'
    | 'settings';
  number: string;
  category: 'input' | 'windows' | 'text' | 'system';
  name: string;
  replaces: string;
  tagline: string;
  highlights: string[];
  screenshot: string;
  screenshotAlt: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  command?: string;
}

export interface PermissionRow {
  name: string;
  scope: string;
  required: string;
  details: string;
}

export interface CompetitorRow {
  workspace: string;
  separateApps: string;
  typicalCost: string;
  sideClickIncluded: string;
  localOnly: string;
  permissions: string;
}

export interface SiteTranslations {
  meta: {
    home: PageMeta;
    features: PageMeta;
    download: PageMeta;
    privacy: PageMeta;
    support: PageMeta;
  };
  nav: {
    home: string;
    howItWorks: string;
    automations: string;
    features: string;
    download: string;
    privacy: string;
    support: string;
    downloadCta: string;
    switchToDark: string;
    switchToLight: string;
    languageLabel: string;
    openMenu: string;
    closeMenu: string;
  };
  heroLight: {
    h1Start: string;
    h1EndRegular: string;
    h1EndSerif: string;
    slots: [HeroSlotItem, HeroSlotItem, HeroSlotItem, HeroSlotItem];
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    badgeText: string;
    badgeSub: string;
    brewHint: string;
    copied: string;
    steps: [
      { title: string; desc: string },
      { title: string; desc: string; chips: string[] },
      { title: string; desc: string; promptTitle: string; promptAction: string }
    ];
  };
  heroDark: {
    eyebrow: string;
    cutoutWords: [string, string];
    h2Line1: string;
    h2Line2: string;
    subtitle: string;
    chips: string[];
    primaryCta: string;
    badgeText: string;
  };
  comparison: {
    h2Line1: string;
    h2Line2: string;
    toggleBefore: string;
    toggleAfter: string;
    cards: [ComparisonCardItem, ComparisonCardItem, ComparisonCardItem, ComparisonCardItem];
    punchlineBefore: string;
    punchlineAfter: string;
  };
  suite: {
    h2: string;
    subtitle: string;
    leftChips: [string, string, string, string];
    hubTitle: string;
    hubSubtitle: string;
    pillars: {
      input: {
        title: string;
        desc: string;
        eyebrow: string;
        panelTitle: string;
        panelBody: string;
        actionIdle: string;
        actionDone: string;
        resetLabel: string;
        slotSingle: string;
        slotDouble: string;
        slotHold: string;
        keysHint: string;
        keyBindings: Record<string, string>;
      };
      windows: {
        title: string;
        desc: string;
        eyebrow: string;
        panelTitle: string;
        panelBody: string;
        layouts: {
          halves: string;
          thirds: string;
          todo: string;
          stage: string;
        };
      };
      text: {
        title: string;
        desc: string;
        eyebrow: string;
        panelTitle: string;
        panelBody: string;
        editorHeader: string;
        sentenceParts: {
          beforeColor: string;
          betweenColorAndCurrency: string;
          betweenCurrencyAndWords: string;
          afterWords: string;
        };
        sampleColor: string;
        sampleCurrency: string;
        sampleWords: string;
        barLabel: string;
        colorChip: string;
        currencyChip: string;
        wordsChip: string;
        colorCopyValue: string;
        currencyCopyValue: string;
        wordsCopyValue: string;
        copyAction: string;
        copiedAction: string;
        telemetryLabel: string;
        keepAwake: string;
        hideDock: string;
        flashlight: string;
      };
    };
  };
  automations: {
    h2Line1: string;
    h2Line2: string;
    description: string;
    cardBadge: string;
    cardBadgeWithDraft: string;
    jobLabel: string;
    timelineLabel: string;
    testButton: string;
    resetButton: string;
    liveClickHint: string;
    profiles: [AppProfileDemoItem, AppProfileDemoItem, AppProfileDemoItem];
    perks: [
      { title: string; desc: string },
      { title: string; desc: string },
      { title: string; desc: string },
      { title: string; desc: string }
    ];
    languagesCaption: string;
  };
  receipt: {
    h2Line1: string;
    h2Line2: string;
    eyebrow: string;
    stamp: string;
    summary: string;
    rows: {
      version: string;
      platform: string;
      platformValue: string;
      installer: string;
      telemetry: string;
      telemetryValue: string;
    };
    guarantees: [string, string, string];
    downloadBtn: string;
    brewBtn: string;
    copied: string;
    gatekeeperToggle: string;
    gatekeeperNote: string;
    seeDownload: string;
    coffeeLink: string;
  };
  faq: {
    eyebrow: string;
    title: string;
    subtitle: string;
    items: FaqItem[];
  };
  feedback: {
    eyebrow: string;
    title: string;
    subtitle: string;
    categories: {
      bug: string;
      feature: string;
      feedback: string;
      question: string;
    };
    ratingLabel: string;
    ratingLabels: [string, string, string, string, string];
    messageLabel: string;
    messagePlaceholder: string;
    contactLabel: string;
    contactPlaceholder: string;
    openIssueBtn: string;
    copyBtn: string;
    copiedBtn: string;
    emptyWarning: string;
    communityTitle: string;
    pledgeTitle: string;
    pledgeBody: string;
    links: {
      issuesTitle: string;
      issuesDesc: string;
      prTitle: string;
      prDesc: string;
      xTitle: string;
      xDesc: string;
      coffeeTitle: string;
      coffeeDesc: string;
    };
  };
  featuresPage: {
    eyebrow: string;
    h1: string;
    subtitle: string;
    searchPlaceholder: string;
    filterAll: string;
    filterInput: string;
    filterWindows: string;
    filterText: string;
    filterSystem: string;
    replacesLabel: string;
    openScreenshot: string;
    noResults: string;
    comparisonTitle: string;
    comparisonSubtitle: string;
    comparisonHeaders: [string, string, string, string, string, string];
    comparisonRows: CompetitorRow[];
    workspaces: WorkspaceDetail[];
  };
  downloadPage: {
    eyebrow: string;
    h1: string;
    subtitle: string;
    latestLabel: string;
    dmgBtn: string;
    shaBtn: string;
    shaTitle: string;
    shaCopied: string;
    brewTitle: string;
    brewInstallLabel: string;
    brewUpgradeLabel: string;
    gatekeeperTitle: string;
    gatekeeperBody: string;
    requirementsTitle: string;
    requirementsItems: [string, string, string, string];
    intelWarning: string;
    changelogTitle: string;
    changelogEmpty: string;
    viewOnGithub: string;
  };
  privacyPage: {
    eyebrow: string;
    h1: string;
    subtitle: string;
    pillars: [
      { title: string; desc: string },
      { title: string; desc: string },
      { title: string; desc: string },
      { title: string; desc: string }
    ];
    permissionsTitle: string;
    permissionsSubtitle: string;
    permissionsHeaders: [string, string, string, string];
    permissionsRows: PermissionRow[];
    overrideDeepDiveTitle: string;
    overrideDeepDiveBody: string[];
    audioDeepDiveTitle: string;
    audioDeepDiveBody: string[];
    networkTitle: string;
    networkBody: string;
    auditCta: string;
    threatModelCta: string;
  };
  supportPage: {
    eyebrow: string;
    h1: string;
    subtitle: string;
    pledgeBadge: string;
    pledgeHeading: string;
    pledgeText: string;
    channelsTitle: string;
  };
  closing: {
    line1: string;
    line2: string;
    line3: string;
    primaryCta: string;
    secondaryCta: string;
    microcopy: string;
  };
  footer: {
    tagline: string;
    copyright: string;
    linksLabel: string;
    socialLabel: string;
    notAffiliated: string;
  };
}
