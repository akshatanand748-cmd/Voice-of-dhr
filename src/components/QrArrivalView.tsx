import {useEffect, useState} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Check,
  ChevronLeft,
  Compass,
  Headphones,
  MapPin,
  Printer,
  Share2,
  Wind,
} from 'lucide-react';
import {LANGUAGE_OPTIONS} from '../i18n/translations';
import {
  RailwayStory,
  StationStop,
  StoryLanguage,
} from '../types/railway';
import {playStationBell, playSteamWhistle} from '../utils/railwaySoundEngine';
import {HeritageImage} from './HeritageImage';
import {QrCodeSvg} from './QrCodeSvg';

interface QrArrivalViewProps {
  station: StationStop;
  story: RailwayStory;
  stations: StationStop[];
  activeLanguage: StoryLanguage;
  appOrigin: string;
  onLanguageChange: (lang: StoryLanguage) => void;
  onSelectStation: (stationId: string) => void;
  onListenNow: () => void;
  onOpenFullArchive: () => void;
}

export function QrArrivalView({
  station,
  story,
  stations,
  activeLanguage,
  appOrigin,
  onLanguageChange,
  onSelectStation,
  onListenNow,
  onOpenFullArchive,
}: QrArrivalViewProps) {
  const [copiedLink, setCopiedLink] = useState(false);
  const [expandedTranscript, setExpandedTranscript] = useState(false);

  useEffect(() => {
    setExpandedTranscript(false);
  }, [station.id]);

  const currentIndex = stations.findIndex((s) => s.id === station.id);
  const prevStation = currentIndex > 0 ? stations[currentIndex - 1] : null;
  const nextStation =
    currentIndex >= 0 && currentIndex < stations.length - 1
      ? stations[currentIndex + 1]
      : null;

  const localized =
    story.language === activeLanguage
      ? story
      : (story.translations?.[activeLanguage] ?? story);

  const deepLink = `${appOrigin}/?station=${station.slug}`;

  const handleCopyDeepLink = async () => {
    try {
      await navigator.clipboard.writeText(deepLink);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2400);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  return (
    <section
      aria-label={`${station.name} QR Arrival Plaque`}
      className="mx-auto max-w-5xl space-y-5 sm:space-y-6"
    >
      {/* Top Return & Language Bar */}
      <div className="no-print flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenFullArchive}
            className="inline-flex min-h-[44px] items-center gap-2 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] sm:min-h-[38px]"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>Enter Full 88 km Archive</span>
          </button>

          <button
            type="button"
            onClick={() => void handleCopyDeepLink()}
            className="inline-flex min-h-[44px] items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)] sm:min-h-[38px]"
          >
            {copiedLink ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-700" />
                <span>Link Copied</span>
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5" />
                <span>Copy QR Link</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[44px] items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)] sm:min-h-[38px]"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print Plaque</span>
          </button>
        </div>

        <div
          role="group"
          aria-label="Choose QR audio language"
          className="flex flex-wrap items-center border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-0.5"
        >
          {LANGUAGE_OPTIONS.map((opt) => {
            const active = activeLanguage === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onLanguageChange(opt.id)}
                style={
                  active
                    ? {
                        backgroundColor: 'var(--accent-primary)',
                        color: 'var(--accent-primary-fg)',
                      }
                    : undefined
                }
                className={`min-h-[40px] flex-1 whitespace-nowrap px-3 py-1 text-xs font-medium transition-colors sm:min-h-[34px] sm:flex-initial ${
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

      {/* Ceremonial Victorian Railway Brass Plaque & Ticket */}
      <div className="ornate-frame overflow-hidden border-2 border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="heritage-stripe h-1.5 w-full" />

        {/* Engraved Cast-Iron Station Header */}
        <div
          style={{backgroundColor: 'var(--bg-ink-panel)'}}
          className="relative border-b border-stone-800 px-5 py-6 text-[#FBF9F5] sm:px-10 sm:py-7"
        >
          {/* Corner Rivets */}
          <span
            aria-hidden="true"
            className="absolute left-3 top-3 h-2 w-2 rounded-full border border-amber-400/50 bg-amber-500/40"
          />
          <span
            aria-hidden="true"
            className="absolute right-3 top-3 h-2 w-2 rounded-full border border-amber-400/50 bg-amber-500/40"
          />
          <span
            aria-hidden="true"
            className="absolute bottom-3 left-3 h-2 w-2 rounded-full border border-amber-400/50 bg-amber-500/40"
          />
          <span
            aria-hidden="true"
            className="absolute bottom-3 right-3 h-2 w-2 rounded-full border border-amber-400/50 bg-amber-500/40"
          />

          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 space-y-2">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-amber-400">
                Darjeeling Himalayan Railway · Station Audio Plaque
              </p>
              <h1 className="font-plaque text-3xl font-semibold tracking-wider text-white sm:text-5xl">
                {station.name}
              </h1>
              <p className="font-editorial text-lg italic text-amber-200/90 sm:text-xl">
                {station.localScript} — {station.plaqueTagline}
              </p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 font-mono text-xs tabular-nums text-stone-300">
                <span>ALTITUDE: {station.elevationMeters} M</span>
                <span aria-hidden="true">·</span>
                <span>KM {station.kmMarker.toFixed(1)}</span>
                <span aria-hidden="true">·</span>
                <span>EST. {station.yearOpened}</span>
              </div>
            </div>

            <div className="flex flex-row items-center gap-3 sm:flex-col sm:items-end sm:gap-2">
              <div className="shrink-0 border-2 border-amber-500/40 bg-[#FBF9F5] p-1.5">
                <QrCodeSvg
                  value={deepLink}
                  size={88}
                  label={`QR link for ${station.name}`}
                />
              </div>
              <span className="font-mono text-[10px] tracking-wider text-stone-400">
                SCAN AT PLATFORM · {story.accessionCode}
              </span>
            </div>
          </div>
        </div>

        {/* Photographic & Story Welcome Split */}
        <div className="grid grid-cols-1 gap-6 p-5 sm:gap-8 sm:p-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <HeritageImage
              src={station.imagePath || story.imagePath}
              alt={`${station.name} — ${station.plaqueTagline}`}
              caption={station.imageCaption || story.imageCaption}
              aspectClass="aspect-[4/3]"
            />

            <div className="space-y-1.5 border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-4 text-xs text-[var(--text-secondary)]">
              <div className="flex items-center gap-1.5 font-mono uppercase tracking-wider text-[var(--text-muted)]">
                <MapPin className="h-3.5 w-3.5 text-[var(--accent-secondary)]" />
                <span>{station.coordinates}</span>
              </div>
              <p className="leading-relaxed">{station.summary}</p>
            </div>
          </div>

          <div className="flex flex-col justify-between space-y-6 lg:col-span-7">
            <div className="space-y-4">
              <div className="font-mono text-xs uppercase tracking-widest text-[var(--accent-secondary)]">
                Featured Platform Oral History · {activeLanguage}
              </div>
              <h2 className="font-serif text-2xl font-semibold leading-tight text-[var(--text-primary)] sm:text-4xl">
                {localized.title}
              </h2>
              <p className="font-editorial text-lg italic text-[var(--text-secondary)] sm:text-xl">
                {localized.subtitle}
              </p>

              <div className="border-y border-[var(--border-subtle)] py-3 text-sm text-[var(--text-secondary)]">
                <span className="font-semibold text-[var(--text-primary)]">
                  {story.narratorName}
                </span>
                <span
                  aria-hidden="true"
                  className="mx-2 text-[var(--text-muted)]"
                >
                  /
                </span>
                <span>{localized.narratorRole}</span>
              </div>

              <div className="space-y-2">
                <p
                  className={`font-prose text-[15px] leading-[1.85] text-[var(--text-primary)] ${
                    expandedTranscript ? '' : 'line-clamp-5'
                  }`}
                >
                  {localized.transcript}
                </p>
                <button
                  type="button"
                  onClick={() => setExpandedTranscript((prev) => !prev)}
                  className="font-mono text-xs font-medium text-[var(--accent-primary)] hover:underline"
                >
                  {expandedTranscript
                    ? 'Show Shorter Excerpt'
                    : 'Read Full Transcript'}
                </button>
              </div>
            </div>

            <div className="space-y-4 border-t border-[var(--border-subtle)] pt-5">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onListenNow}
                  style={{
                    backgroundColor: 'var(--accent-primary)',
                    color: 'var(--accent-primary-fg)',
                  }}
                  className="inline-flex min-h-[44px] items-center gap-2.5 whitespace-nowrap px-5 py-3 text-sm font-semibold transition-opacity hover:opacity-90"
                >
                  <Headphones className="h-4 w-4" />
                  <span>Listen to Voice ({activeLanguage})</span>
                </button>

                <button
                  type="button"
                  onClick={() => playSteamWhistle('departure')}
                  className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap border border-[var(--border-hairline)] bg-[var(--bg-muted)] px-4 py-3 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent-secondary)]"
                >
                  <Wind className="h-4 w-4 text-[var(--accent-secondary)]" />
                  <span>Steam Whistle</span>
                </button>

                <button
                  type="button"
                  onClick={() => playStationBell()}
                  className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap border border-[var(--border-hairline)] bg-[var(--bg-muted)] px-4 py-3 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent-secondary)]"
                >
                  <Bell className="h-4 w-4 text-[var(--accent-secondary)]" />
                  <span>Bell</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Adjacent Station Navigation Footer */}
        <div className="flex flex-col gap-3 border-t border-[var(--border-hairline)] bg-[var(--bg-muted)] px-5 py-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-10">
          <div>
            {prevStation ? (
              <button
                type="button"
                onClick={() => onSelectStation(prevStation.id)}
                className="inline-flex min-h-[44px] items-center gap-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] sm:min-h-[36px]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>
                  Downhill: {prevStation.name} ({prevStation.elevationMeters} m)
                </span>
              </button>
            ) : (
              <span className="font-mono text-xs text-[var(--text-muted)]">
                Plains Terminus · KM 0.0
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onListenNow}
            className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-xs font-medium text-[var(--accent-primary)] hover:underline sm:min-h-[36px]"
          >
            <Compass className="h-3.5 w-3.5" />
            <span>Open Full Audio Studio &amp; Transcript</span>
          </button>

          <div>
            {nextStation ? (
              <button
                type="button"
                onClick={() => onSelectStation(nextStation.id)}
                className="inline-flex min-h-[44px] items-center gap-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] sm:min-h-[36px]"
              >
                <span>
                  Uphill: {nextStation.name} ({nextStation.elevationMeters} m)
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <span className="font-mono text-xs text-[var(--text-muted)]">
                Mountain Terminus · KM 87.4
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
