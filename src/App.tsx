import {useEffect, useMemo, useRef, useState} from 'react';
import {
  Bell,
  Bookmark,
  BookOpen,
  Check,
  Compass,
  Download,
  ExternalLink,
  Globe,
  Headphones,
  Menu,
  Play,
  QrCode,
  Search,
  Share2,
  TrainFront,
  Trash2,
  Volume2,
  Wind,
  X,
} from 'lucide-react';
import {AudioStoryPlayer} from './components/AudioStoryPlayer';
import {ElevationProfile} from './components/ElevationProfile';
import {FactCheckerPanel} from './components/FactCheckerPanel';
import {HeritageImage} from './components/HeritageImage';
import {OfflineIndicator} from './components/OfflineIndicator';
import {PWAInstallButton} from './components/PWAInstallButton';
import {QrArrivalView} from './components/QrArrivalView';
import {QrCodeSvg, downloadStationQrSvg} from './components/QrCodeSvg';
import {StoryGeneratorPanel} from './components/StoryGeneratorPanel';
import {TicketMakerPanel} from './components/TicketMakerPanel';
import {
  ARCHIVAL_SOURCES,
  DHR_STATIONS,
  HERO_IMAGE_PATH,
  INITIAL_STORIES,
} from './data/dhrStationsAndStories';
import {
  LANGUAGE_OPTIONS,
  THEME_OPTIONS,
  UI_TRANSLATIONS,
} from './i18n/translations';
import {
  CustomTicketConfig,
  RailwayStory,
  StationStampRecord,
  StationStop,
  StoryCategory,
  StoryLanguage,
  ThemeId,
} from './types/railway';
import {playStationBell, playSteamWhistle} from './utils/railwaySoundEngine';

const CUSTOM_STORIES_KEY = 'dhr_voices_custom_stories_v1';
const SAVED_STORIES_KEY = 'dhr_voices_saved_v1';
const VISITED_STATIONS_KEY = 'dhr_voices_visited_v1';
const STAMPS_STORAGE_KEY = 'dhr_voices_stamps_v1';
const TICKET_CONFIG_KEY = 'dhr_voices_ticket_v1';
const QR_BASE_ORIGIN_KEY = 'dhr_voices_qr_origin_v1';
const THEME_STORAGE_KEY = 'dhr_voices_theme_v1';
const LANG_STORAGE_KEY = 'dhr_voices_lang_v1';

type CatalogueFilter = StoryCategory | 'All' | 'Saved';

const DEFAULT_TICKET_CONFIG: CustomTicketConfig = {
  passengerName: 'Heritage Traveler',
  originStationId: 'njp',
  destinationStationId: 'darjeeling',
  travelClass: 'Heritage Steam Coach',
  journeyDate: '2026-12-01',
  cardStyle: 'edmondson',
  keepsakeNote: 'Ascending 88 km on the two-foot gauge',
  serialNumber: 'DHR-2026-0881',
};

function loadTicketConfig(): CustomTicketConfig {
  try {
    const raw = window.localStorage.getItem(TICKET_CONFIG_KEY);
    if (!raw) return DEFAULT_TICKET_CONFIG;
    const parsed = JSON.parse(raw) as Partial<CustomTicketConfig>;
    return {
      ...DEFAULT_TICKET_CONFIG,
      ...parsed,
    };
  } catch {
    return DEFAULT_TICKET_CONFIG;
  }
}

function loadStampsMap(): Record<string, StationStampRecord> {
  try {
    const raw = window.localStorage.getItem(STAMPS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, StationStampRecord>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function loadCustomStories(): RailwayStory[] {
  try {
    const raw = window.localStorage.getItem(CUSTOM_STORIES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as RailwayStory[]) : [];
  } catch {
    return [];
  }
}

function loadStringArray(key: string): string[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as string[]) : [];
  } catch {
    return [];
  }
}

function loadQrOriginOverride(): string {
  try {
    return window.localStorage.getItem(QR_BASE_ORIGIN_KEY) ?? '';
  } catch {
    return '';
  }
}

function loadTheme(): ThemeId {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY) as ThemeId;
    if (
      saved === 'parchment' ||
      saved === 'heritage' ||
      saved === 'mist' ||
      saved === 'night'
    ) {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'parchment';
}

function loadLanguage(): StoryLanguage {
  try {
    const saved = window.localStorage.getItem(
      LANG_STORAGE_KEY,
    ) as StoryLanguage;
    if (
      saved === 'English' ||
      saved === 'Nepali' ||
      saved === 'Bengali' ||
      saved === 'Hindi' ||
      saved === 'Tibetan' ||
      saved === 'Lepcha'
    ) {
      return saved;
    }
  } catch {
    // Ignore
  }
  return 'English';
}

function HeritageDivider() {
  return (
    <div
      aria-hidden="true"
      className="flex items-center justify-center gap-4 py-2 text-[var(--border-hairline)]"
    >
      <span className="h-px flex-1 bg-[var(--border-hairline)]" />
      <TrainFront className="h-4 w-4 text-[var(--accent-secondary)]" />
      <span className="font-plaque text-[10px] tracking-[0.28em] text-[var(--text-muted)]">
        DHR · 1881
      </span>
      <TrainFront className="h-4 w-4 text-[var(--accent-secondary)]" />
      <span className="h-px flex-1 bg-[var(--border-hairline)]" />
    </div>
  );
}

function findStationBySlugOrQuery(rawSlug: string | null): StationStop | null {
  if (!rawSlug) return null;
  const clean = rawSlug.trim().toLowerCase();
  const normalized = clean.replace(/[^a-z0-9]/g, '');
  return (
    DHR_STATIONS.find((s) => {
      const sSlugNorm = s.slug.replace(/[^a-z0-9]/g, '');
      const sNameNorm = s.name.toLowerCase().replace(/[^a-z0-9]/g, '');
      return (
        s.slug.toLowerCase() === clean ||
        s.id.toLowerCase() === clean ||
        sSlugNorm === normalized ||
        sNameNorm === normalized ||
        (normalized.includes('jalpaiguri') && s.id === 'njp') ||
        (normalized.includes('jalapiguri') && s.id === 'njp') ||
        (normalized.includes('sukna') && s.id === 'sukna') ||
        ((normalized.includes('rangtong') || normalized.includes('rongtong')) &&
          s.id === 'rangtong') ||
        (normalized.includes('tindharia') && s.id === 'tindharia') ||
        (normalized.includes('kurseong') && s.id === 'kurseong') ||
        (normalized.includes('ghum') && s.id === 'ghum') ||
        (normalized.includes('batasia') && s.id === 'batasia') ||
        (normalized.includes('darjeeling') && s.id === 'darjeeling')
      );
    }) ?? null
  );
}

export default function App() {
  const [theme, setTheme] = useState<ThemeId>(loadTheme);
  const [language, setLanguage] = useState<StoryLanguage>(loadLanguage);
  const [customStories, setCustomStories] =
    useState<RailwayStory[]>(loadCustomStories);
  const [savedStoryIds, setSavedStoryIds] = useState<string[]>(() =>
    loadStringArray(SAVED_STORIES_KEY),
  );
  const [visitedStationIds, setVisitedStationIds] = useState<string[]>(() =>
    loadStringArray(VISITED_STATIONS_KEY),
  );
  const [ticketConfig, setTicketConfig] =
    useState<CustomTicketConfig>(loadTicketConfig);
  const [stamps, setStamps] =
    useState<Record<string, StationStampRecord>>(loadStampsMap);
  const [qrOriginOverride, setQrOriginOverride] = useState<string>(
    loadQrOriginOverride,
  );
  const [whistleActive, setWhistleActive] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [copiedStationId, setCopiedStationId] = useState<string | null>(null);
  const [autoAdvanceLine, setAutoAdvanceLine] = useState(false);

  const allStories = useMemo(
    () => [...customStories, ...INITIAL_STORIES],
    [customStories],
  );

  const initialMatchedStation = useMemo(() => {
    if (typeof window === 'undefined') return null;
    const slug = new URLSearchParams(window.location.search).get('station');
    return findStationBySlugOrQuery(slug);
  }, []);

  const [qrModeActive, setQrModeActive] = useState<boolean>(
    Boolean(initialMatchedStation),
  );

  const [activeStationId, setActiveStationId] = useState<string>(
    () => initialMatchedStation?.id ?? 'ghum',
  );

  const [activeStoryId, setActiveStoryId] = useState<string>(
    () => initialMatchedStation?.featuredStoryId ?? 'story-ghum-curzon',
  );

  const [categoryFilter, setCategoryFilter] = useState<CatalogueFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [playSignal, setPlaySignal] = useState(0);
  const [guidedRideSignal, setGuidedRideSignal] = useState(0);
  const [qrScanNotice, setQrScanNotice] = useState<string | null>(null);

  const playerSectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.classList.toggle('dark', theme === 'night');
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute(
        'content',
        theme === 'night'
          ? '#101318'
          : theme === 'heritage'
            ? '#7F1D1D'
            : '#1E3A8A',
      );
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore
    }
  }, [theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, language);
    } catch {
      // Ignore
    }
  }, [language]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        CUSTOM_STORIES_KEY,
        JSON.stringify(customStories),
      );
    } catch {
      // Ignore
    }
  }, [customStories]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        SAVED_STORIES_KEY,
        JSON.stringify(savedStoryIds),
      );
    } catch {
      // Ignore
    }
  }, [savedStoryIds]);

  useEffect(() => {
    setVisitedStationIds((prev) =>
      prev.includes(activeStationId) ? prev : [...prev, activeStationId],
    );
    setStamps((prev) => {
      if (prev[activeStationId]) return prev;
      return {
        ...prev,
        [activeStationId]: {
          stationId: activeStationId,
          stampedAt: new Date().toISOString(),
          method: qrModeActive ? 'qr' : 'visited',
        },
      };
    });
  }, [activeStationId, qrModeActive]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        VISITED_STATIONS_KEY,
        JSON.stringify(visitedStationIds),
      );
    } catch {
      // Ignore
    }
  }, [visitedStationIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STAMPS_STORAGE_KEY, JSON.stringify(stamps));
    } catch {
      // Ignore
    }
  }, [stamps]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        TICKET_CONFIG_KEY,
        JSON.stringify(ticketConfig),
      );
    } catch {
      // Ignore
    }
  }, [ticketConfig]);

  useEffect(() => {
    try {
      window.localStorage.setItem(QR_BASE_ORIGIN_KEY, qrOriginOverride);
    } catch {
      // Ignore
    }
  }, [qrOriginOverride]);

  useEffect(() => {
    const handlePopState = () => {
      const slug = new URLSearchParams(window.location.search).get('station');
      const matched = findStationBySlugOrQuery(slug);
      if (matched) {
        setActiveStationId(matched.id);
        setActiveStoryId(matched.featuredStoryId);
        setQrModeActive(!window.location.hash);
        return;
      }
      setQrModeActive(false);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const t = UI_TRANSLATIONS[language];

  const activeStory = useMemo(
    () => allStories.find((s) => s.id === activeStoryId) ?? allStories[0],
    [allStories, activeStoryId],
  );

  const activeStation = useMemo(
    () =>
      DHR_STATIONS.find((s) => s.id === activeStationId) ?? DHR_STATIONS[4],
    [activeStationId],
  );

  const activeStationIndex = useMemo(
    () => DHR_STATIONS.findIndex((s) => s.id === activeStation.id),
    [activeStation.id],
  );

  const prevStation =
    activeStationIndex > 0 ? DHR_STATIONS[activeStationIndex - 1] : null;
  const nextStation =
    activeStationIndex >= 0 && activeStationIndex < DHR_STATIONS.length - 1
      ? DHR_STATIONS[activeStationIndex + 1]
      : null;

  const qrStationFeaturedStory = useMemo(
    () =>
      allStories.find((s) => s.id === activeStation.featuredStoryId) ??
      allStories[0],
    [allStories, activeStation.featuredStoryId],
  );

  const filteredStories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allStories.filter((story) => {
      if (categoryFilter === 'Saved') {
        if (!savedStoryIds.includes(story.id)) return false;
      } else if (
        categoryFilter !== 'All' &&
        story.category !== categoryFilter
      ) {
        return false;
      }
      if (q) {
        const loc = story.translations?.[language];
        const hit =
          story.title.toLowerCase().includes(q) ||
          story.stationName.toLowerCase().includes(q) ||
          story.narratorName.toLowerCase().includes(q) ||
          story.subtitle.toLowerCase().includes(q) ||
          (loc?.title.toLowerCase().includes(q) ?? false) ||
          (loc?.subtitle.toLowerCase().includes(q) ?? false) ||
          (loc?.narratorRole.toLowerCase().includes(q) ?? false);
        if (!hit) return false;
      }
      return true;
    });
  }, [allStories, categoryFilter, language, savedStoryIds, searchQuery]);

  const rawOrigin = typeof window !== 'undefined' ? window.location.origin : '';
  const cleanedOverride = qrOriginOverride.trim().replace(/\/+$/, '');
  const appOrigin =
    cleanedOverride && /^https?:\/\//i.test(cleanedOverride)
      ? cleanedOverride
      : rawOrigin;

  const exitQrModeCleanly = (hash?: string) => {
    setQrModeActive(false);
    setMobileMenuOpen(false);
    if (window.location.search.includes('station=')) {
      window.history.pushState(
        null,
        '',
        window.location.pathname + (hash || ''),
      );
    }
  };

  const triggerWhistle = () => {
    setWhistleActive(true);
    playSteamWhistle('departure');
    window.setTimeout(() => setWhistleActive(false), 1600);
  };

  const stampStation = (
    stationId: string,
    method: StationStampRecord['method'] = 'manual',
  ) => {
    setVisitedStationIds((prev) =>
      prev.includes(stationId) ? prev : [...prev, stationId],
    );
    setStamps((prev) => ({
      ...prev,
      [stationId]: {
        stationId,
        stampedAt: new Date().toISOString(),
        method,
      },
    }));
  };

  const resetStamps = () => {
    setStamps({});
  };

  const startGuidedRide = () => {
    const firstStop = DHR_STATIONS[0];
    setMobileMenuOpen(false);
    setQrModeActive(false);
    setActiveStationId(firstStop.id);
    setActiveStoryId(firstStop.featuredStoryId);
    setCategoryFilter('All');
    setSearchQuery('');
    setAutoAdvanceLine(true);
    if (window.location.search.includes('station=')) {
      window.history.pushState(null, '', `${window.location.pathname}#stories`);
    }
    window.setTimeout(() => {
      playerSectionRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 30);
    setGuidedRideSignal((n) => n + 1);
  };

  const toggleBookmark = (storyId: string) => {
    setSavedStoryIds((prev) =>
      prev.includes(storyId)
        ? prev.filter((id) => id !== storyId)
        : [storyId, ...prev],
    );
  };

  const deleteCustomStory = (storyId: string) => {
    setCustomStories((prev) => prev.filter((s) => s.id !== storyId));
    setSavedStoryIds((prev) => prev.filter((id) => id !== storyId));
    if (activeStoryId === storyId) {
      setActiveStoryId(INITIAL_STORIES[0].id);
      setActiveStationId(INITIAL_STORIES[0].stationId);
    }
  };

  const handleShareStation = async (stationId: string) => {
    const station = DHR_STATIONS.find((s) => s.id === stationId);
    if (!station) return;
    const shareUrl = `${appOrigin}/?station=${station.slug}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${station.name} — Voices of the Himalayan Railway`,
          text: `Listen to ${station.name} (${station.elevationMeters} m) oral histories along the Darjeeling Himalayan Railway.`,
          url: shareUrl,
        });
      } else {
        await navigator.clipboard.writeText(shareUrl);
      }
      setCopiedStationId(stationId);
      window.setTimeout(() => setCopiedStationId(null), 2200);
    } catch {
      // User dismissed share sheet or clipboard restricted
    }
  };

  const openStationStory = (
    stationId: string,
    triggerPlay = false,
    showQrWelcome = false,
  ) => {
    const station = DHR_STATIONS.find((s) => s.id === stationId);
    if (!station) return;

    setMobileMenuOpen(false);
    setActiveStationId(station.id);
    setActiveStoryId(station.featuredStoryId);
    setCategoryFilter('All');
    setSearchQuery('');

    if (showQrWelcome) {
      setQrModeActive(true);
      const nextUrl = `${window.location.pathname}?station=${station.slug}`;
      window.history.pushState(null, '', nextUrl);
      window.scrollTo({top: 0, behavior: 'smooth'});
      return;
    }

    setQrModeActive(false);
    const nextUrl = `${window.location.pathname}?station=${station.slug}#stories`;
    window.history.pushState(null, '', nextUrl);

    setQrScanNotice(
      `Loaded ${station.name} (${station.elevationMeters} m) plaque story`,
    );
    window.setTimeout(() => setQrScanNotice(null), 4000);

    window.setTimeout(() => {
      playerSectionRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 30);

    if (triggerPlay) {
      setPlaySignal((n) => n + 1);
    }
  };

  const handleStoryCreated = (newStory: RailwayStory, autoPlay: boolean) => {
    setQrModeActive(false);
    setCustomStories((prev) => [newStory, ...prev]);
    setActiveStationId(newStory.stationId);
    setActiveStoryId(newStory.id);
    setCategoryFilter('All');
    setSearchQuery('');
    window.setTimeout(() => {
      playerSectionRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 30);
    if (autoPlay) {
      setPlaySignal((n) => n + 1);
    }
  };

  const navigateToSection = (sectionId: string) => {
    exitQrModeCleanly(`#${sectionId}`);
    window.setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({behavior: 'smooth'});
    }, 20);
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Woven Cultural Heritage Top Band */}
      <div className="no-print heritage-stripe h-1 w-full" />

      {/* Top Bar Contract: [Brand wordmark] — [4 nav links] — [1 primary CTA] */}
      <header className="no-print sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:h-16 sm:gap-8 sm:px-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              exitQrModeCleanly();
              window.scrollTo({top: 0, behavior: 'smooth'});
            }}
            className="min-w-0 truncate font-plaque text-base font-semibold tracking-wider text-[var(--text-primary)] sm:text-xl"
          >
            {t.brand}
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 text-sm font-medium text-[var(--text-secondary)] md:flex"
          >
            <a
              href="#stories"
              onClick={() => exitQrModeCleanly('#stories')}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[var(--text-primary)] hover:underline underline-offset-4"
            >
              {t.navStories}
            </a>
            <a
              href="#stations"
              onClick={() => exitQrModeCleanly('#stations')}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[var(--text-primary)] hover:underline underline-offset-4"
            >
              {t.navStations}
            </a>
            <a
              href="#ticket"
              onClick={() => exitQrModeCleanly('#ticket')}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[var(--text-primary)] hover:underline underline-offset-4"
            >
              {t.navTicket}
            </a>
            <a
              href="#fact-check"
              onClick={() => exitQrModeCleanly('#fact-check')}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[var(--text-primary)] hover:underline underline-offset-4"
            >
              {t.navFactCheck}
            </a>
            <a
              href="#narrate"
              onClick={() => exitQrModeCleanly('#narrate')}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[var(--text-primary)] hover:underline underline-offset-4"
            >
              {t.navNarrate}
            </a>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => openStationStory('ghum', true, false)}
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-primary-fg)',
              }}
              className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap shrink-0 px-3 py-2 text-xs font-semibold transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)] sm:min-h-[36px] sm:gap-2 sm:px-4"
            >
              <Volume2 className="h-3.5 w-3.5 shrink-0" />
              <span>{t.ctaListenGhum}</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              aria-expanded={mobileMenuOpen}
              aria-label={
                mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'
              }
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] md:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Compact Mobile Navigation Drawer */}
        {mobileMenuOpen ? (
          <nav
            aria-label="Mobile navigation"
            className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 md:hidden"
          >
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => navigateToSection('stories')}
                className="min-h-[44px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-left text-xs font-medium text-[var(--text-primary)]"
              >
                {t.navStories}
              </button>
              <button
                type="button"
                onClick={() => navigateToSection('stations')}
                className="min-h-[44px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-left text-xs font-medium text-[var(--text-primary)]"
              >
                {t.navStations}
              </button>
              <button
                type="button"
                onClick={() => navigateToSection('ticket')}
                className="min-h-[44px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-left text-xs font-medium text-[var(--text-primary)]"
              >
                {t.navTicket}
              </button>
              <button
                type="button"
                onClick={() => navigateToSection('fact-check')}
                className="min-h-[44px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-left text-xs font-medium text-[var(--text-primary)]"
              >
                {t.navFactCheck}
              </button>
              <button
                type="button"
                onClick={() => navigateToSection('narrate')}
                className="min-h-[44px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-left text-xs font-medium text-[var(--text-primary)]"
              >
                {t.navNarrate}
              </button>
              <button
                type="button"
                onClick={() => navigateToSection('sources')}
                className="min-h-[44px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-left text-xs font-medium text-[var(--text-primary)]"
              >
                {t.navSources}
              </button>
            </div>
          </nav>
        ) : null}
      </header>

      {/* Curatorial Theme, Language, Sound & PWA Install Ribbon */}
      <div className="no-print border-b border-[var(--border-subtle)] bg-[var(--bg-muted)]">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:px-8 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between">
          {/* 4-Language Switcher */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              {t.languageLabel}:
            </span>
            <div
              role="group"
              aria-label="Select display and narration language"
              className="flex flex-wrap items-center border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-0.5"
            >
              {LANGUAGE_OPTIONS.map((opt) => {
                const active = language === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setLanguage(opt.id)}
                    style={
                      active
                        ? {
                            backgroundColor: 'var(--accent-primary)',
                            color: 'var(--accent-primary-fg)',
                          }
                        : undefined
                    }
                    className={`min-h-[38px] whitespace-nowrap px-3 py-1 text-xs font-medium transition-colors sm:min-h-[30px] sm:px-2.5 ${
                      active
                        ? ''
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {opt.nativeLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4-Theme Selector + Whistle / Bell + Install App */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                {t.themeLabel}:
              </span>
              <div
                role="group"
                aria-label="Select archival theme"
                className="flex flex-wrap items-center gap-1"
              >
                {THEME_OPTIONS.map((opt) => {
                  const active = theme === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setTheme(opt.id)}
                      className={`inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap border px-2.5 py-1 text-xs transition-colors sm:min-h-[30px] ${
                        active
                          ? 'border-[var(--accent-primary)] bg-[var(--bg-surface)] font-semibold text-[var(--text-primary)]'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        style={{
                          background: `linear-gradient(135deg, ${opt.swatchBg} 55%, ${opt.swatchAccent} 55%)`,
                        }}
                        className="h-3 w-3 shrink-0 border border-stone-400/50"
                      />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 sm:border-l sm:border-[var(--border-hairline)] sm:pl-2.5">
              <button
                type="button"
                onClick={triggerWhistle}
                className={`inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap border px-3 py-1 text-xs font-medium transition-colors sm:min-h-[32px] ${
                  whistleActive
                    ? 'border-[#D97706] bg-[#D97706] text-stone-950'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-secondary)]'
                }`}
              >
                <Wind className="h-3.5 w-3.5" />
                <span>{t.whistleBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => playStationBell()}
                className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-secondary)] hover:text-[var(--text-primary)] sm:min-h-[32px]"
              >
                <Bell className="h-3.5 w-3.5" />
                <span>{t.bellBtn}</span>
              </button>
              <PWAInstallButton />
            </div>
          </div>
        </div>
      </div>

      <main
        id="top"
        className="mx-auto max-w-6xl space-y-12 px-4 py-8 sm:space-y-14 sm:px-8 sm:py-12"
      >
        {/* Starting Area Project Attribution */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
          <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
            Darjeeling Himalayan Railway · Project Showcase
          </div>
          <div className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-right">
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
              Made by
            </div>
            <div className="font-plaque text-xs font-semibold leading-snug tracking-[0.14em] text-[var(--text-primary)] sm:text-sm">
              AKSHAT ANAND &amp;
              <br />
              ETASH BHOWMICK
            </div>
          </div>
        </div>

        {qrModeActive ? (
          <QrArrivalView
            station={activeStation}
            story={qrStationFeaturedStory}
            stations={DHR_STATIONS}
            activeLanguage={language}
            appOrigin={appOrigin}
            onLanguageChange={setLanguage}
            onSelectStation={(id) => openStationStory(id, false, true)}
            onListenNow={() => openStationStory(activeStation.id, true, false)}
            onOpenFullArchive={() => exitQrModeCleanly()}
          />
        ) : (
          <>
            {/* Cinematic Exhibition Hero Banner */}
            <section
              aria-labelledby="hero-title"
              className="space-y-6 sm:space-y-8"
            >
              <div className="ornate-frame relative overflow-hidden border-2 border-[var(--border-hairline)] bg-stone-950">
                <img
                  src={HERO_IMAGE_PATH}
                  alt="Darjeeling Himalayan Railway B-Class steam locomotive climbing toward Ghum with Kanchenjunga peaks behind"
                  referrerPolicy="no-referrer"
                  className="h-60 w-full object-cover opacity-90 sm:h-80 lg:h-[400px]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-10">
                  <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-amber-300 sm:text-xs">
                    {t.heroKicker}
                  </p>
                  <h1
                    id="hero-title"
                    className="mt-1.5 max-w-3xl font-serif text-2xl font-semibold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-[3.5rem]"
                  >
                    {t.heroTitle}
                  </h1>
                  <p className="mt-2 font-editorial text-base italic text-amber-100/90 sm:text-xl">
                    Preserving Heritage · Enriching Experiences · Two-Foot Gauge
                    Since 1881
                  </p>
                </div>
              </div>

              {/* Editorial Intro + Featured Ghum Plaque Split */}
              <div className="grid grid-cols-1 items-stretch gap-6 sm:gap-8 lg:grid-cols-12">
                <div className="ornate-frame flex flex-col justify-between space-y-6 border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-8 lg:col-span-7">
                  <div className="space-y-4">
                    <p className="font-plaque text-xs uppercase tracking-[0.2em] text-[var(--accent-secondary)]">
                      UNESCO World Heritage · Est. 1881
                    </p>
                    <p className="font-prose text-base leading-[1.8] text-[var(--text-secondary)] sm:text-[17px]">
                      {t.heroLead}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 border-t border-[var(--border-subtle)] pt-5">
                    <button
                      type="button"
                      onClick={startGuidedRide}
                      style={{
                        backgroundColor: 'var(--accent-primary)',
                        color: 'var(--accent-primary-fg)',
                      }}
                      className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap shrink-0 px-5 py-3 text-sm font-semibold transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]"
                    >
                      <Play className="h-4 w-4 shrink-0 fill-current" />
                      <span>{t.heroBeginRide}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openStationStory('ghum', true, false)}
                      className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap shrink-0 border border-[var(--border-hairline)] bg-[var(--bg-muted)] px-4 py-3 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)]"
                    >
                      <Headphones className="h-4 w-4 shrink-0 text-[var(--accent-primary)]" />
                      <span>{t.heroPlayCurzon}</span>
                    </button>
                    <a
                      href="#stations"
                      className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap shrink-0 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-3 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)]"
                    >
                      <QrCode className="h-4 w-4 shrink-0" />
                      <span>{t.heroExploreQr}</span>
                    </a>
                    <button
                      type="button"
                      onClick={triggerWhistle}
                      className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap shrink-0 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-3 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-secondary)]"
                    >
                      <Wind className="h-4 w-4 shrink-0 text-[var(--accent-secondary)]" />
                      <span>{t.whistleBtn}</span>
                    </button>
                  </div>
                </div>

                {/* Featured Ghum Brass Plaque */}
                <div
                  style={{backgroundColor: 'var(--bg-ink-panel)'}}
                  className="relative flex flex-col justify-between border-2 border-[var(--border-hairline)] p-5 text-[#FBF9F5] sm:p-6 lg:col-span-5"
                >
                  <span
                    aria-hidden="true"
                    className="absolute left-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-amber-400/60"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-amber-400/60"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute bottom-2.5 left-2.5 h-1.5 w-1.5 rounded-full bg-amber-400/60"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute bottom-2.5 right-2.5 h-1.5 w-1.5 rounded-full bg-amber-400/60"
                  />

                  <div className="flex items-start justify-between gap-4 border-b border-stone-800 pb-5">
                    <div className="min-w-0">
                      <p className="font-mono text-[11px] uppercase tracking-widest text-amber-400">
                        Station Plaque · Featured Stop
                      </p>
                      <h2 className="mt-1.5 font-plaque text-xl font-semibold tracking-wider text-white sm:text-2xl">
                        Ghum · घूम · ঘুম
                      </h2>
                      <p className="mt-1 font-mono text-xs tabular-nums text-stone-300">
                        ALTITUDE: 2258 M · KM 80.8 · EST. 1881
                      </p>
                    </div>
                    <div className="shrink-0 border border-stone-700 bg-[#FBF9F5] p-1">
                      <QrCodeSvg
                        value={`${appOrigin}/?station=ghum`}
                        size={80}
                        label="QR code for Ghum Station audio story"
                      />
                    </div>
                  </div>

                  <div className="my-5 space-y-2">
                    <div className="font-mono text-xs uppercase tracking-wider text-stone-400">
                      Plaque Audio Story
                    </div>
                    <div className="font-serif text-xl font-medium text-amber-100">
                      Curzon&apos;s Legacy
                    </div>
                    <p className="text-sm leading-relaxed text-stone-300">
                      Retired station master Tenzing Sherpa recalls 32 winters at
                      India&apos;s highest narrow-gauge crest—coal smoke, thawed
                      water columns, and brass tokens at dawn.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-800 pt-4">
                    <button
                      type="button"
                      onClick={() => openStationStory('ghum', false, true)}
                      className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap bg-[#D97706] px-4 py-2 text-xs font-semibold text-stone-950 transition-colors hover:bg-amber-400 sm:min-h-[36px]"
                    >
                      <QrCode className="h-3.5 w-3.5" />
                      <span>Open QR Landing Page</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openStationStory('ghum', true, false)}
                      className="min-h-[44px] font-mono text-xs text-amber-300 hover:underline sm:min-h-[36px]"
                    >
                      Listen Now →
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Operational Heritage Strip */}
            <section aria-label="DHR heritage overview">
              <div className="grid grid-cols-2 divide-x divide-y divide-[var(--border-hairline)] border border-[var(--border-hairline)] bg-[var(--bg-muted)] sm:grid-cols-4 sm:divide-y-0">
                <div className="px-4 py-4 sm:px-5">
                  <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)] sm:text-xs">
                    Mountain Line
                  </div>
                  <div className="mt-1 font-plaque text-xl font-semibold tabular-nums text-[var(--text-primary)] sm:text-2xl">
                    88 km
                  </div>
                  <div className="mt-0.5 text-xs text-[var(--text-secondary)]">
                    2 ft narrow-gauge track
                  </div>
                </div>
                <div className="px-4 py-4 sm:px-5">
                  <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)] sm:text-xs">
                    Summit Altitude
                  </div>
                  <div className="mt-1 font-plaque text-xl font-semibold tabular-nums text-[var(--text-primary)] sm:text-2xl">
                    2,258 m
                  </div>
                  <div className="mt-0.5 text-xs text-[var(--text-secondary)]">
                    Ghum crest station
                  </div>
                </div>
                <div className="px-4 py-4 sm:px-5">
                  <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)] sm:text-xs">
                    Inaugurated
                  </div>
                  <div className="mt-1 font-plaque text-xl font-semibold tabular-nums text-[var(--text-primary)] sm:text-2xl">
                    1881
                  </div>
                  <div className="mt-0.5 text-xs text-[var(--text-secondary)]">
                    UNESCO Ref. 944 (1999)
                  </div>
                </div>
                <div className="px-4 py-4 sm:px-5">
                  <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)] sm:text-xs">
                    Archive Collection
                  </div>
                  <div className="mt-1 font-plaque text-xl font-semibold tabular-nums text-[var(--text-primary)] sm:text-2xl">
                    {allStories.length} Stories
                  </div>
                  <div className="mt-0.5 text-xs text-[var(--text-secondary)]">
                    {LANGUAGE_OPTIONS.length} Languages · {visitedStationIds.length}/{DHR_STATIONS.length}{' '}
                    explored
                  </div>
                </div>
              </div>
            </section>

            {/* Editorial Pull Quote */}
            <blockquote className="mx-auto max-w-3xl border-y border-[var(--border-hairline)] py-5 text-center sm:py-6">
              <p className="font-editorial text-xl italic leading-relaxed text-[var(--text-primary)] sm:text-3xl">
                &ldquo;Engines change and paint fades, yet every time a blue
                carriage rounds the curve into Ghum, the mountain remembers every
                foot of iron laid up this slope.&rdquo;
              </p>
              <footer className="mt-2 font-mono text-[11px] uppercase tracking-widest text-[var(--text-muted)] sm:text-xs">
                — Tenzing Sherpa, Ghum Station Master (1984–2016)
              </footer>
            </blockquote>

            {/* Section 1: Oral History Archive & Audio Story Player */}
            <section
              id="stories"
              ref={playerSectionRef}
              aria-labelledby="archive-heading"
              className="scroll-mt-20 space-y-6"
            >
              <div className="flex flex-col gap-4 border-b border-[var(--border-hairline)] pb-5 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <p className="font-mono text-xs uppercase tracking-widest text-[var(--text-muted)]">
                    {t.archiveKicker}
                  </p>
                  <h2
                    id="archive-heading"
                    className="mt-1 font-serif text-2xl font-medium text-[var(--text-primary)] sm:text-3xl"
                  >
                    {t.archiveHeading}
                  </h2>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div
                    role="tablist"
                    aria-label="Filter stories by theme"
                    className="flex flex-wrap items-center gap-1 border border-[var(--border-hairline)] bg-[var(--bg-muted)] p-1"
                  >
                    {(
                      ['All', 'People', 'Places', 'History', 'Saved'] as const
                    ).map((category) => {
                      const active = categoryFilter === category;
                      const label =
                        category === 'Saved'
                          ? `Saved (${savedStoryIds.length})`
                          : category;
                      return (
                        <button
                          key={category}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setCategoryFilter(category)}
                          className={`min-h-[38px] whitespace-nowrap shrink-0 px-3 py-1.5 text-xs font-medium transition-colors sm:min-h-[32px] ${
                            active
                              ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search narrator or station..."
                      aria-label="Search oral history stories"
                      className="min-h-[42px] w-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none sm:min-h-[36px] sm:w-56"
                    />
                  </div>
                </div>
              </div>

              {qrScanNotice ? (
                <div
                  role="status"
                  className="border border-[var(--accent-primary)]/40 bg-[var(--bg-muted)] px-4 py-2.5 font-mono text-xs text-[var(--accent-primary)]"
                >
                  {qrScanNotice}
                </div>
              ) : null}

              <div className="grid grid-cols-1 items-start gap-6 sm:gap-8 lg:grid-cols-12">
                {/* Story Catalogue List */}
                <div className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] lg:col-span-5">
                  <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-muted)] px-5 py-3 font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                    Catalogue ({filteredStories.length}) · {language}
                  </div>

                  {filteredStories.length === 0 ? (
                    <div className="px-6 py-10 text-center">
                      <p className="text-sm text-[var(--text-secondary)]">
                        {categoryFilter === 'Saved'
                          ? 'No bookmarked stories yet. Tap Save on any story to keep it here.'
                          : 'No oral histories matched your search.'}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setCategoryFilter('All');
                          setSearchQuery('');
                        }}
                        className="mt-3 min-h-[40px] border border-[var(--border-hairline)] px-4 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
                      >
                        Reset Filters
                      </button>
                    </div>
                  ) : (
                    <ul className="divide-y divide-[var(--border-subtle)]">
                      {filteredStories.map((story) => {
                        const isSelected = story.id === activeStory.id;
                        const isSaved = savedStoryIds.includes(story.id);
                        const locTitle =
                          story.language === language
                            ? story.title
                            : (story.translations?.[language]?.title ??
                              story.title);
                        return (
                          <li key={story.id} className="flex items-stretch">
                            <button
                              type="button"
                              onClick={() => {
                                setActiveStoryId(story.id);
                                setActiveStationId(story.stationId);
                              }}
                              className={`block min-w-0 flex-1 px-4 py-4 text-left transition-colors sm:px-5 ${
                                isSelected
                                  ? 'bg-[var(--bg-muted)]'
                                  : 'hover:bg-[var(--bg-canvas)]'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-[var(--text-muted)]">
                                <span className="truncate">
                                  {story.accessionCode} · {story.stationName} (
                                  {story.elevationMeters} m)
                                </span>
                                <span className="shrink-0 tabular-nums">
                                  {story.durationLabel}
                                </span>
                              </div>
                              <div
                                className={`mt-1 font-serif text-lg font-medium leading-snug ${
                                  isSelected
                                    ? 'text-[var(--accent-primary)]'
                                    : 'text-[var(--text-primary)]'
                                }`}
                              >
                                {locTitle}
                              </div>
                              <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                                <span>{story.narratorName}</span>
                                <span aria-hidden="true">·</span>
                                <span>{story.category}</span>
                                {story.isGenerated ? (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="font-medium text-[var(--accent-secondary)]">
                                      AI Custom
                                    </span>
                                  </>
                                ) : null}
                              </div>
                            </button>

                            <div className="flex shrink-0 border-l border-[var(--border-subtle)]">
                              <button
                                type="button"
                                onClick={() => toggleBookmark(story.id)}
                                aria-label={
                                  isSaved
                                    ? `Remove ${locTitle} from saved`
                                    : `Bookmark ${locTitle}`
                                }
                                aria-pressed={isSaved}
                                className={`flex min-w-[44px] items-center justify-center px-2 transition-colors ${
                                  isSaved
                                    ? 'bg-[var(--bg-muted)] text-[var(--accent-secondary)]'
                                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                                }`}
                              >
                                <Bookmark
                                  className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`}
                                />
                              </button>

                              {story.isGenerated ? (
                                <button
                                  type="button"
                                  onClick={() => deleteCustomStory(story.id)}
                                  aria-label={`Delete custom story ${locTitle}`}
                                  className="flex min-w-[44px] items-center justify-center border-l border-[var(--border-subtle)] px-2 text-[var(--text-muted)] transition-colors hover:text-red-700"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              ) : null}
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>

                {/* Active Story Player */}
                <div className="lg:col-span-7">
                  <AudioStoryPlayer
                    story={activeStory}
                    activeLanguage={language}
                    autoTriggerPlaySignal={playSignal}
                    guidedRideSignal={guidedRideSignal}
                    autoAdvanceLine={autoAdvanceLine}
                    onToggleAutoAdvanceLine={() =>
                      setAutoAdvanceLine((prev) => !prev)
                    }
                    onStartGuidedRide={startGuidedRide}
                    isBookmarked={savedStoryIds.includes(activeStory.id)}
                    onToggleBookmark={toggleBookmark}
                    isStationStamped={Boolean(stamps[activeStory.stationId])}
                    onStampStation={stampStation}
                    onPrevStop={
                      prevStation
                        ? () => openStationStory(prevStation.id, false, false)
                        : undefined
                    }
                    onNextStop={
                      nextStation
                        ? (autoPlay = false) =>
                            openStationStory(nextStation.id, autoPlay, false)
                        : undefined
                    }
                    prevStopLabel={
                      prevStation
                        ? `${prevStation.name} (${prevStation.elevationMeters} m)`
                        : undefined
                    }
                    nextStopLabel={
                      nextStation
                        ? `${nextStation.name} (${nextStation.elevationMeters} m)`
                        : undefined
                    }
                    onShareStation={(id) => void handleShareStation(id)}
                    shareCopied={copiedStationId === activeStory.stationId}
                  />
                </div>
              </div>
            </section>

            <HeritageDivider />

            {/* Section 2: Route Elevation Profile & QR Plaques */}
            <section
              id="stations"
              aria-labelledby="stations-heading"
              className="scroll-mt-20 space-y-6 sm:space-y-8"
            >
              <div className="flex flex-col gap-4 border-b border-[var(--border-hairline)] pb-5 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <p className="font-mono text-xs uppercase tracking-widest text-[var(--text-muted)]">
                    {t.stationsKicker}
                  </p>
                  <h2
                    id="stations-heading"
                    className="mt-1 font-serif text-2xl font-medium text-[var(--text-primary)] sm:text-3xl"
                  >
                    {t.stationsHeading}
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
                    {t.stationsLead}
                  </p>
                </div>

                {/* Optional Public Base URL Input for Printable Station QR Plaques */}
                <div className="w-full max-w-sm border border-[var(--border-hairline)] bg-[var(--bg-muted)] p-3">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="qr-base-url"
                      className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]"
                    >
                      <Globe className="h-3 w-3 text-[var(--accent-primary)]" />
                      <span>Public QR Target URL</span>
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setQrOriginOverride(
                          'https://ais-pre-y2exu6aux3yxxqy6cdpicg-606813430384.asia-east1.run.app',
                        )
                      }
                      className="text-[10px] font-medium underline text-[var(--accent-secondary)] hover:text-[var(--text-primary)]"
                      title="Set to public shared link"
                    >
                      Set Public Link
                    </button>
                  </div>
                  <div className="mt-1.5 flex items-center gap-2">
                    <input
                      id="qr-base-url"
                      type="url"
                      value={qrOriginOverride}
                      onChange={(e) => setQrOriginOverride(e.target.value)}
                      placeholder={
                        rawOrigin ||
                        'https://ais-pre-y2exu6aux3yxxqy6cdpicg-606813430384.asia-east1.run.app'
                      }
                      className="min-h-[38px] w-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 font-mono text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
                    />
                    {qrOriginOverride ? (
                      <button
                        type="button"
                        onClick={() => setQrOriginOverride('')}
                        className="min-h-[38px] shrink-0 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      >
                        Reset
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>

              <ElevationProfile
                stations={DHR_STATIONS}
                activeStationId={activeStation.id}
                visitedStationIds={visitedStationIds}
                onSelectStation={(id) => openStationStory(id, false, false)}
              />

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {DHR_STATIONS.map((station) => {
                  const deepLink = `${appOrigin}/?station=${station.slug}`;
                  const isCurrent = station.id === activeStation.id;
                  const isCopied = copiedStationId === station.id;
                  return (
                    <div
                      key={station.id}
                      className={`ornate-frame flex flex-col justify-between border p-5 transition-colors ${
                        isCurrent
                          ? 'border-[var(--accent-primary)] bg-[var(--bg-surface)]'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-surface)]'
                      }`}
                    >
                      <div className="space-y-4">
                        <HeritageImage
                          src={station.imagePath || HERO_IMAGE_PATH}
                          alt={`${station.name} station on the Darjeeling Himalayan Railway`}
                          aspectClass="aspect-[16/9]"
                        />

                        <div className="flex items-start justify-between gap-4">
                          <div className="min-w-0">
                            <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent-secondary)]">
                              KM {station.kmMarker.toFixed(1)} ·{' '}
                              {station.elevationMeters} M
                            </div>
                            <h3 className="mt-1 font-plaque text-xl font-semibold tracking-wide text-[var(--text-primary)]">
                              {station.name}
                            </h3>
                            <p className="text-xs text-[var(--text-muted)]">
                              {station.localScript} · Est. {station.yearOpened}
                            </p>
                          </div>

                          <QrCodeSvg
                            value={deepLink}
                            size={80}
                            label={`Scannable QR code for ${station.name} station`}
                          />
                        </div>

                        <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                          {station.summary}
                        </p>
                      </div>

                      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[var(--border-subtle)] pt-4">
                        <button
                          type="button"
                          onClick={() => openStationStory(station.id, false, true)}
                          style={{
                            backgroundColor: 'var(--accent-primary)',
                            color: 'var(--accent-primary-fg)',
                          }}
                          className="inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap px-3.5 py-2 text-xs font-medium transition-opacity hover:opacity-90 sm:min-h-[34px]"
                        >
                          <QrCode className="h-3.5 w-3.5" />
                          <span>QR Page</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => openStationStory(station.id, true, false)}
                          className="inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap border border-[var(--border-hairline)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] sm:min-h-[34px]"
                        >
                          <Compass className="h-3.5 w-3.5" />
                          <span>Listen</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => void handleShareStation(station.id)}
                          aria-label={`Copy share link for ${station.name}`}
                          className="inline-flex min-h-[42px] items-center gap-1 whitespace-nowrap border border-[var(--border-hairline)] px-2.5 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--text-primary)] hover:text-[var(--text-primary)] sm:min-h-[34px]"
                        >
                          {isCopied ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-700" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Share2 className="h-3.5 w-3.5" />
                              <span>Share</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            void downloadStationQrSvg(
                              deepLink,
                              `dhr-${station.slug}-qr.svg`,
                            )
                          }
                          aria-label={`Download QR SVG for ${station.name}`}
                          className="inline-flex min-h-[42px] items-center gap-1 whitespace-nowrap border border-[var(--border-hairline)] px-2.5 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--text-primary)] hover:text-[var(--text-primary)] sm:min-h-[34px]"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>SVG</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <HeritageDivider />

            {/* Section 3: Custom Edmondson Ticket Maker & Station Stamps */}
            <section
              id="ticket"
              aria-labelledby="ticket-heading"
              className="scroll-mt-20 space-y-5"
            >
              <div>
                <p className="font-mono text-xs uppercase tracking-widest text-[var(--text-muted)]">
                  {t.ticketKicker}
                </p>
                <h2
                  id="ticket-heading"
                  className="mt-1 font-serif text-2xl font-medium text-[var(--text-primary)] sm:text-3xl"
                >
                  {t.ticketHeading}
                </h2>
              </div>
              <TicketMakerPanel
                stations={DHR_STATIONS}
                activeStationId={activeStation.id}
                ticketConfig={ticketConfig}
                stamps={stamps}
                onUpdateTicket={setTicketConfig}
                onStampStation={stampStation}
                onResetStamps={resetStamps}
                onOpenStation={(id) => openStationStory(id, false, false)}
              />
            </section>

            <HeritageDivider />

            {/* Section 4: Grounded DHR Historical Fact Checker */}
            <section
              id="fact-check"
              aria-labelledby="fact-check-heading"
              className="scroll-mt-20 space-y-5"
            >
              <div>
                <p className="font-mono text-xs uppercase tracking-widest text-[var(--text-muted)]">
                  {t.factCheckKicker}
                </p>
                <h2
                  id="fact-check-heading"
                  className="mt-1 font-serif text-2xl font-medium text-[var(--text-primary)] sm:text-3xl"
                >
                  {t.factCheckHeading}
                </h2>
              </div>
              <FactCheckerPanel
                stations={DHR_STATIONS}
                activeLanguage={language}
              />
            </section>

            <HeritageDivider />

            {/* Section 5: Ask & Narrate (Gemini AI Storyteller) */}
            <section
              id="narrate"
              aria-label="Ask the Railway AI Storyteller"
              className="scroll-mt-20 space-y-5"
            >
              <div>
                <p className="font-mono text-xs uppercase tracking-widest text-[var(--text-muted)]">
                  {t.narrateKicker}
                </p>
              </div>
              <StoryGeneratorPanel
                stations={DHR_STATIONS}
                activeStationId={activeStation.id}
                activeLanguage={language}
                onStoryCreated={handleStoryCreated}
              />
            </section>

            {/* Section 4: Primary Provenance & Historical Sources */}
            <section
              id="sources"
              aria-labelledby="sources-heading"
              className="scroll-mt-20 space-y-6 border-t border-[var(--border-hairline)] pt-12"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="font-mono text-xs uppercase tracking-widest text-[var(--text-muted)]">
                    {t.sourcesKicker}
                  </p>
                  <h2
                    id="sources-heading"
                    className="mt-1 font-serif text-2xl font-medium text-[var(--text-primary)] sm:text-3xl"
                  >
                    {t.sourcesHeading}
                  </h2>
                </div>
                <p className="max-w-md text-xs leading-relaxed text-[var(--text-secondary)]">
                  {t.sourcesLead}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {ARCHIVAL_SOURCES.map((source) => (
                  <div
                    key={source.id}
                    className="flex flex-col justify-between border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-[var(--accent-secondary)]">
                        <span>{source.refCode}</span>
                        <span className="tabular-nums">{source.year}</span>
                      </div>
                      <h3 className="mt-2 font-serif text-lg font-medium leading-snug text-[var(--text-primary)]">
                        {source.title}
                      </h3>
                      <p className="mt-1 text-xs font-medium text-[var(--text-muted)]">
                        {source.authorOrInstitution}
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                        {source.summary}
                      </p>
                    </div>

                    <div className="mt-4 border-t border-[var(--border-subtle)] pt-3">
                      {source.url ? (
                        <a
                          href={source.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-[var(--accent-primary)] hover:underline"
                        >
                          <BookOpen className="h-3.5 w-3.5" />
                          <span>Consult Official Archive</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--text-muted)]">
                          <BookOpen className="h-3.5 w-3.5" />
                          <span>Primary Print &amp; Survey Record</span>
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </main>

      <footer className="no-print mt-14 border-t border-[var(--border-hairline)] bg-[var(--bg-muted)] sm:mt-16">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-xs text-[var(--text-secondary)] sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div className="font-plaque text-sm font-medium tracking-wider text-[var(--text-primary)]">
            {t.footerTitle}
          </div>
          <div>{t.footerSub}</div>
        </div>
        <div className="heritage-stripe h-1 w-full" />
      </footer>

      <OfflineIndicator />
    </div>
  );
}
