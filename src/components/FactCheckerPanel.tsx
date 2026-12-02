import {FormEvent, useEffect, useRef, useState} from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Info,
  Loader2,
  Pause,
  SearchCheck,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  FactCheckResult,
  FactCheckVerdict,
  StationStop,
  StoryLanguage,
} from '../types/railway';
import {unlockRailwayAudio} from '../utils/railwaySoundEngine';

interface FactCheckerPanelProps {
  stations: StationStop[];
  activeLanguage: StoryLanguage;
}

const PRESET_CLAIMS = [
  'Ghum is the highest railway station in the world.',
  'The Darjeeling Himalayan Railway reached Darjeeling in July 1881 on a two-foot narrow gauge.',
  'Batasia Loop was part of the original 1881 track alignment.',
  'DHR B-Class 0-4-0ST locomotives were designed in Glasgow by Sharp, Stewart & Co.',
];

function getVerdictMeta(verdict: FactCheckVerdict) {
  switch (verdict) {
    case 'Verified':
      return {
        Icon: CheckCircle2,
        textClass: 'text-emerald-800 dark:text-emerald-300',
        borderClass: 'border-emerald-700/40 bg-emerald-950/5 dark:bg-emerald-950/30',
      };
    case 'Partially Accurate':
      return {
        Icon: AlertTriangle,
        textClass: 'text-amber-800 dark:text-amber-300',
        borderClass: 'border-amber-700/40 bg-amber-950/5 dark:bg-amber-950/25',
      };
    case 'Inaccurate':
      return {
        Icon: XCircle,
        textClass: 'text-red-800 dark:text-red-300',
        borderClass: 'border-red-700/40 bg-red-950/5 dark:bg-red-950/30',
      };
    default:
      return {
        Icon: Info,
        textClass: 'text-[var(--accent-primary)]',
        borderClass: 'border-[var(--accent-primary)]/40 bg-[var(--bg-muted)]',
      };
  }
}

function isSafeHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function FactCheckerPanel({
  stations,
  activeLanguage,
}: FactCheckerPanelProps) {
  const [claim, setClaim] = useState(PRESET_CLAIMS[0]);
  const [stationId, setStationId] = useState<string>('general');
  const [isChecking, setIsChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<FactCheckResult | null>(null);

  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);

  const clearAudio = () => {
    setIsPlayingAudio(false);
    setAudioError(null);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.removeAttribute('src');
      audioRef.current.load();
    }
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
  };

  useEffect(() => {
    clearAudio();
  }, [activeLanguage]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore
        }
      }
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, []);

  const runFactCheck = async (targetClaim: string) => {
    const trimmed = targetClaim.trim();
    if (!trimmed) {
      setError('Enter a historical claim or question to verify.');
      return;
    }

    clearAudio();
    setIsChecking(true);
    setError(null);

    const selectedStation = stations.find((s) => s.id === stationId);

    try {
      const response = await fetch('/api/fact-check', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          claim: trimmed,
          stationName: selectedStation?.name,
          language: activeLanguage,
        }),
      });

      const data = (await response.json()) as FactCheckResult & {error?: string};
      if (!response.ok || !data.explanation) {
        throw new Error(
          data.error || 'Unable to complete DHR historical verification.',
        );
      }
      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Fact check request failed.',
      );
    } finally {
      setIsChecking(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void runFactCheck(claim);
  };

  const handleSpeakResult = async () => {
    if (!result) return;
    await unlockRailwayAudio();

    if (audioRef.current && objectUrlRef.current) {
      if (isPlayingAudio) {
        audioRef.current.pause();
      } else {
        if (audioRef.current.ended) {
          audioRef.current.currentTime = 0;
        }
        await audioRef.current.play().catch(() => {});
      }
      return;
    }

    if (
      isPlayingAudio &&
      typeof window !== 'undefined' &&
      'speechSynthesis' in window
    ) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
      return;
    }

    const spokenText = `${result.verdictLabel}. ${result.summary} ${result.explanation}`;

    const speakFallback = () => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        return false;
      }
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(spokenText);
      const langCodeMap: Record<StoryLanguage, string> = {
        English: 'en-IN',
        Nepali: 'ne-NP',
        Bengali: 'bn-IN',
        Hindi: 'hi-IN',
        Tibetan: 'bo-CN',
        Lepcha: 'hi-IN',
      };
      utterance.lang = langCodeMap[activeLanguage] || 'en-US';
      utterance.onstart = () => setIsPlayingAudio(true);
      utterance.onend = () => setIsPlayingAudio(false);
      utterance.onerror = () => setIsPlayingAudio(false);
      window.speechSynthesis.speak(utterance);
      return true;
    };

    setIsLoadingAudio(true);
    setAudioError(null);
    try {
      const res = await fetch('/api/audio/narrate', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          text: spokenText,
          voiceName: 'Fenrir',
          language: activeLanguage,
          emotion: 'nostalgic',
          style: 'Clear, authoritative museum railway archivist',
        }),
      });
      const data = (await res.json()) as {
        audioBase64?: string;
        mimeType?: string;
        error?: string;
      };
      if (!res.ok || !data.audioBase64) {
        if (speakFallback()) return;
        throw new Error(data.error || 'Could not synthesize verdict audio.');
      }

      const binary = atob(data.audioBase64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const blob = new Blob([bytes], {type: data.mimeType || 'audio/wav'});
      const url = URL.createObjectURL(blob);
      objectUrlRef.current = url;
      if (audioRef.current) {
        audioRef.current.src = url;
        await audioRef.current.play().catch(() => {});
      }
    } catch (err) {
      if (speakFallback()) return;
      setAudioError(
        err instanceof Error ? err.message : 'Audio narration failed.',
      );
    } finally {
      setIsLoadingAudio(false);
    }
  };

  const verdictMeta = result ? getVerdictMeta(result.verdict) : null;

  return (
    <div className="ornate-frame grid grid-cols-1 gap-8 border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-8 lg:grid-cols-12">
      <audio
        ref={audioRef}
        onPlay={() => setIsPlayingAudio(true)}
        onPause={() => setIsPlayingAudio(false)}
        onEnded={() => setIsPlayingAudio(false)}
      />

      {/* Left Column: Claim Input & Popular Myths */}
      <div className="space-y-5 lg:col-span-5">
        <div className="space-y-2">
          <h3 className="font-serif text-2xl font-medium leading-tight text-[var(--text-primary)] sm:text-3xl">
            Verify DHR Facts &amp; Rail Lore
          </h3>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            Test any claim about the Darjeeling Himalayan Railway&apos;s
            opening dates, UNESCO status, summit altitude, or steam locomotives
            against live web records in {activeLanguage}.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label
              htmlFor="fc-station"
              className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
            >
              Related Station (Optional)
            </label>
            <select
              id="fc-station"
              value={stationId}
              onChange={(e) => setStationId(e.target.value)}
              className="min-h-[44px] w-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none sm:min-h-[40px]"
            >
              <option value="general">All DHR Line &amp; Rolling Stock</option>
              {stations.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.elevationMeters} m)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="fc-claim"
              className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
            >
              Historical Claim or Question
            </label>
            <textarea
              id="fc-claim"
              rows={3}
              value={claim}
              onChange={(e) => {
                setClaim(e.target.value);
                if (error) setError(null);
              }}
              placeholder="e.g., Ghum is the highest railway station in the world..."
              className="w-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={isChecking}
            style={{
              backgroundColor: 'var(--accent-primary)',
              color: 'var(--accent-primary-fg)',
            }}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap px-5 py-2.5 text-sm font-semibold transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isChecking ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Verifying Records...</span>
              </>
            ) : (
              <>
                <SearchCheck className="h-4 w-4" />
                <span>Check Historical Fact ({activeLanguage})</span>
              </>
            )}
          </button>
        </form>

        <div className="space-y-2 border-t border-[var(--border-subtle)] pt-4">
          <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            Test Famous DHR Claims
          </div>
          <div className="space-y-1.5">
            {PRESET_CLAIMS.map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => {
                  setClaim(sample);
                  void runFactCheck(sample);
                }}
                className="block min-h-[40px] w-full border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-2 text-left text-xs leading-relaxed text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)]"
              >
                {sample}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right Column: Structured Archival Ruling & Citations */}
      <div className="flex flex-col justify-between border-t border-[var(--border-subtle)] pt-6 lg:col-span-7 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
        {error ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 border border-red-400/60 bg-red-950/10 px-4 py-3 text-xs text-red-700 dark:text-red-300"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        ) : null}

        {!result && !isChecking ? (
          <div className="flex flex-1 flex-col justify-center space-y-4 border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-6 sm:p-8">
            <div className="font-mono text-xs uppercase tracking-widest text-[var(--accent-secondary)]">
              Archival Desk Ready · {activeLanguage}
            </div>
            <h4 className="font-serif text-xl font-medium text-[var(--text-primary)]">
              Separate Mountain Myth from Engineering Record
            </h4>
            <p className="max-w-xl text-sm leading-relaxed text-[var(--text-secondary)]">
              Select a famous railway claim on the left or type any statement
              about gauge width, summit altitude, steam boilers, or loop
              construction. Every verdict includes verified historical context,
              clickable web citations, and spoken audio playback.
            </p>
          </div>
        ) : isChecking ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-8 text-center">
            <Loader2 className="h-6 w-6 animate-spin text-[var(--accent-primary)]" />
            <p className="font-serif text-lg text-[var(--text-primary)]">
              Consulting railway records and grounded sources...
            </p>
          </div>
        ) : result && verdictMeta ? (
          <div className="space-y-5">
            {/* Ruling Banner */}
            <div className={`border p-4 sm:p-5 ${verdictMeta.borderClass}`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <verdictMeta.Icon
                    className={`h-5 w-5 shrink-0 ${verdictMeta.textClass}`}
                  />
                  <span
                    className={`font-plaque text-base font-semibold tracking-wide ${verdictMeta.textClass}`}
                  >
                    {result.verdictLabel}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => void handleSpeakResult()}
                  disabled={isLoadingAudio}
                  className="inline-flex min-h-[38px] items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)] disabled:opacity-60"
                >
                  {isLoadingAudio ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Synthesizing...</span>
                    </>
                  ) : isPlayingAudio ? (
                    <>
                      <Pause className="h-3.5 w-3.5" />
                      <span>Pause Ruling</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-3.5 w-3.5 text-[var(--accent-secondary)]" />
                      <span>Listen ({activeLanguage})</span>
                    </>
                  )}
                </button>
              </div>

              <p className="mt-3 font-serif text-lg font-medium leading-snug text-[var(--text-primary)]">
                {result.summary}
              </p>
            </div>

            {audioError ? (
              <div
                role="alert"
                className="border border-red-400/50 bg-red-950/10 px-3 py-2 text-xs text-red-700 dark:text-red-300"
              >
                {audioError}
              </div>
            ) : null}

            {/* Detailed Archival Explanation */}
            <div className="space-y-2">
              <div className="font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                Archival Record Analysis
              </div>
              <p className="font-prose text-[15px] leading-[1.8] text-[var(--text-primary)]">
                {result.explanation}
              </p>
            </div>

            {/* Verified Takeaway */}
            <div className="border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-4">
              <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent-secondary)]">
                Verified Railway Fact
              </div>
              <p className="mt-1.5 text-sm font-medium leading-relaxed text-[var(--text-primary)]">
                {result.correctedFact}
              </p>
            </div>

            {/* Grounded Web Sources */}
            {result.sources.length > 0 ? (
              <div className="space-y-2 border-t border-[var(--border-subtle)] pt-4">
                <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  Grounded Sources Consulted ({result.sources.length})
                </div>
                <ul className="space-y-1.5">
                  {result.sources
                    .filter((s) => isSafeHttpUrl(s.uri))
                    .map((src) => (
                      <li key={src.uri}>
                        <a
                          href={src.uri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-primary)] hover:underline"
                        >
                          <ExternalLink className="h-3 w-3 shrink-0" />
                          <span className="truncate">{src.title}</span>
                        </a>
                      </li>
                    ))}
                </ul>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
