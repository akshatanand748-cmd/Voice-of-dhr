import {FormEvent, useEffect, useState} from 'react';
import {AlertCircle, AudioLines, Loader2, Mic2} from 'lucide-react';
import {
  NarratorPerspective,
  RailwayStory,
  StationStop,
  StoryLanguage,
} from '../types/railway';

interface StoryGeneratorPanelProps {
  stations: StationStop[];
  activeStationId: string;
  activeLanguage: StoryLanguage;
  onStoryCreated: (story: RailwayStory, autoPlay: boolean) => void;
}

const STARTER_PROMPTS = [
  'Describe a misty 5 AM departure out of Ghum Station at 2,258 metres.',
  'How did engine drivers use hand-thrown sand on slippery monsoon rails?',
  'Share a memory of children waving to the toy train along Hill Cart Road.',
];

export function StoryGeneratorPanel({
  stations,
  activeStationId,
  activeLanguage,
  onStoryCreated,
}: StoryGeneratorPanelProps) {
  const [stationId, setStationId] = useState(activeStationId);
  const [perspective, setPerspective] =
    useState<NarratorPerspective>('Railway Worker');
  const [language, setLanguage] = useState<StoryLanguage>(activeLanguage);
  const [prompt, setPrompt] = useState(STARTER_PROMPTS[0]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setStationId(activeStationId);
  }, [activeStationId]);

  useEffect(() => {
    setLanguage(activeLanguage);
  }, [activeLanguage]);

  const selectedStation =
    stations.find((s) => s.id === stationId) ?? stations[4];

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = prompt.trim();
    if (!trimmed) {
      setError('Enter a question, memory, or station prompt to narrate.');
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      const response = await fetch('/api/story/generate', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          stationName: selectedStation.name,
          elevationMeters: selectedStation.elevationMeters,
          prompt: trimmed,
          perspective,
          language,
        }),
      });

      const data = (await response.json()) as {
        title?: string;
        narratorName?: string;
        narratorRole?: string;
        transcript?: string;
        historicalNote?: string;
        error?: string;
      };

      if (!response.ok || !data.transcript || !data.title) {
        throw new Error(
          data.error ||
            'Unable to generate a custom DHR story at this moment.',
        );
      }

      const generatedStory: RailwayStory = {
        id: `story-custom-${Date.now()}`,
        accessionCode: `DHR-AI-${Math.floor(1000 + Math.random() * 9000)}`,
        stationId: selectedStation.id,
        stationName: selectedStation.name,
        elevationMeters: selectedStation.elevationMeters,
        title: data.title,
        subtitle: `Custom oral history recorded for ${selectedStation.name} (${selectedStation.elevationMeters} m)`,
        narratorName: data.narratorName || 'DHR Oral Historian',
        narratorRole: data.narratorRole || perspective,
        perspective,
        category:
          perspective === 'Railway Worker'
            ? 'People'
            : perspective === 'Local Resident'
              ? 'Places'
              : 'History',
        language,
        durationLabel: '1:05',
        voiceName:
          perspective === 'Local Resident'
            ? 'Kore'
            : perspective === 'Archivist'
              ? 'Fenrir'
              : 'Charon',
        voiceStyle:
          'Authentic, intimate Himalayan oral history narrated with calm presence',
        transcript: data.transcript,
        historicalNote:
          data.historicalNote ||
          `${selectedStation.name} stands at ${selectedStation.elevationMeters} m along the 88 km Darjeeling Himalayan Railway.`,
        sourceCitation: `AI Oral History Synthesis grounded in ${selectedStation.name} station dossier (${selectedStation.coordinates}).`,
        imagePath: selectedStation.imagePath,
        imageCaption: selectedStation.imageCaption,
        isGenerated: true,
      };

      onStoryCreated(generatedStory, true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Story generation failed.',
      );
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-8 border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 lg:grid-cols-12 sm:p-8">
      <div className="space-y-4 lg:col-span-5">
        <p className="font-mono text-xs uppercase tracking-widest text-[var(--text-muted)]">
          Interactive AI Oral Historian
        </p>
        <h2 className="font-serif text-3xl font-medium leading-tight text-[var(--text-primary)]">
          Ask the Railway for a New Audio Story
        </h2>
        <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
          Choose any station along the line, pick whose voice you want to hear,
          select English, नेपाली, বাংলা, हिन्दी, བོད་སྐད (Tibetan), or
          ᰛᰩᰵᰛᰧᰵ (Lepcha), and ask about the locomotives, families, or mountain
          craft of the DHR.
        </p>

        <div className="space-y-2 border-t border-[var(--border-subtle)] pt-4">
          <div className="font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
            Suggested Prompts
          </div>
          <div className="space-y-2">
            {STARTER_PROMPTS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setPrompt(item);
                  setError(null);
                }}
                className="block min-h-[44px] w-full border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3.5 py-2.5 text-left text-xs leading-relaxed text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)]"
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 border-t border-[var(--border-subtle)] pt-6 lg:col-span-7 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8"
      >
        {error ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 border border-red-400/60 bg-red-950/10 px-3.5 py-2.5 text-xs text-red-700 dark:text-red-300"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="gen-station"
              className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
            >
              Station Stop
            </label>
            <select
              id="gen-station"
              value={stationId}
              onChange={(e) => setStationId(e.target.value)}
              className="min-h-[44px] w-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none sm:min-h-[40px]"
            >
              {stations.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.elevationMeters} m)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="gen-perspective"
              className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
            >
              Speaker Role
            </label>
            <select
              id="gen-perspective"
              value={perspective}
              onChange={(e) =>
                setPerspective(e.target.value as NarratorPerspective)
              }
              className="min-h-[44px] w-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none sm:min-h-[40px]"
            >
              <option value="Railway Worker">Railway Worker</option>
              <option value="Local Resident">Local Resident</option>
              <option value="Archivist">Archivist</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="gen-language"
              className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
            >
              Spoken Language
            </label>
            <select
              id="gen-language"
              value={language}
              onChange={(e) => setLanguage(e.target.value as StoryLanguage)}
              className="min-h-[44px] w-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none sm:min-h-[40px]"
            >
              <option value="English">English</option>
              <option value="Nepali">नेपाली (Nepali)</option>
              <option value="Bengali">বাংলা (Bengali)</option>
              <option value="Hindi">हिन्दी (Hindi)</option>
              <option value="Tibetan">བོད་སྐད (Tibetan)</option>
              <option value="Lepcha">ᰛᰩᰵᰛᰧᰵ (Lepcha)</option>
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="gen-prompt"
            className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
          >
            Question or Story Prompt
          </label>
          <textarea
            id="gen-prompt"
            rows={4}
            value={prompt}
            onChange={(e) => {
              setPrompt(e.target.value);
              if (error) setError(null);
            }}
            placeholder="Ask about steam locomotives, station life, winter fog at Ghum, or railway families..."
            className="w-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <span className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
            <Mic2 className="h-3.5 w-3.5 text-[var(--accent-secondary)]" />
            <span>Generates script and synthesizes voice narration</span>
          </span>

          <button
            type="submit"
            disabled={isGenerating}
            style={{
              backgroundColor: 'var(--accent-primary)',
              color: 'var(--accent-primary-fg)',
            }}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap shrink-0 px-5 py-2.5 text-sm font-semibold transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Composing Story...</span>
              </>
            ) : (
              <>
                <AudioLines className="h-4 w-4" />
                <span>Generate &amp; Narrate</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
