import {
  PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Bell,
  Bookmark,
  Check,
  Compass,
  Download,
  FastForward,
  Flag,
  HeartHandshake,
  Languages,
  Loader2,
  Pause,
  Play,
  Radio,
  RefreshCw,
  Rewind,
  RotateCcw,
  Share2,
  Stamp,
  Volume2,
  Waves,
  Wind,
} from 'lucide-react';
import {DHR_STATIONS} from '../data/dhrStationsAndStories';
import {RIDE_ANNOUNCEMENTS} from '../data/rideAnnouncements';
import {
  AcousticProfile,
  EmotionMood,
  RailwayStory,
  RideAnnouncementId,
  StoryLanguage,
  VoiceOption,
} from '../types/railway';
import {
  AmbientRailwayMixer,
  AmbientSoundMode,
  applyVoiceAcousticProfile,
  playBrakeRelease,
  playGuardWhistle,
  playStationBell,
  playSteamWhistle,
  unlockRailwayAudio,
} from '../utils/railwaySoundEngine';
import {HeritageImage} from './HeritageImage';

interface TranslatedContent {
  title: string;
  subtitle: string;
  narratorRole: string;
  transcript: string;
  historicalNote: string;
}

type PlayerTrackMode = 'story' | RideAnnouncementId;

interface FallbackChunk {
  text: string;
  startSec: number;
  endSec: number;
  durationSec: number;
}

interface AudioStoryPlayerProps {
  story: RailwayStory;
  activeLanguage: StoryLanguage;
  autoTriggerPlaySignal?: number;
  guidedRideSignal?: number;
  autoAdvanceLine?: boolean;
  onToggleAutoAdvanceLine?: () => void;
  onStartGuidedRide?: () => void;
  isBookmarked?: boolean;
  onToggleBookmark?: (storyId: string) => void;
  isStationStamped?: boolean;
  onStampStation?: (stationId: string, method?: 'listened' | 'manual') => void;
  onPrevStop?: () => void;
  onNextStop?: (autoPlay?: boolean) => void;
  prevStopLabel?: string;
  nextStopLabel?: string;
  onShareStation?: (stationId: string) => void;
  shareCopied?: boolean;
}

const VOICES: Array<{id: VoiceOption; label: string}> = [
  {id: 'Charon', label: 'Charon · Deep Elder'},
  {id: 'Kore', label: 'Kore · Warm Storyteller'},
  {id: 'Fenrir', label: 'Fenrir · Archivist'},
  {id: 'Puck', label: 'Puck · Brisk Narrator'},
  {id: 'Zephyr', label: 'Zephyr · Gentle Voice'},
];

const EMOTION_MOODS: Array<{id: EmotionMood; label: string; hint: string}> = [
  {
    id: 'nostalgic',
    label: 'Nostalgic & Heartfelt',
    hint: 'Warm, wistful & unhurried',
  },
  {
    id: 'dramatic',
    label: 'Dramatic & Poetic',
    hint: 'Bold cadence & valley resonance',
  },
  {
    id: 'fireside',
    label: 'Fireside Elder',
    hint: 'Hushed, intimate & reflective',
  },
  {
    id: 'joyful',
    label: 'Joyful Festival',
    hint: 'Bright, smiling & lively',
  },
];

const ACOUSTIC_PROFILES: Array<{id: AcousticProfile; label: string}> = [
  {id: 'clear', label: 'Studio Clear'},
  {id: 'echo', label: 'Valley Echo'},
  {id: 'gramophone', label: '1881 Gramophone'},
];

const AMBIENT_MODES: Array<{id: AmbientSoundMode; label: string}> = [
  {id: 'off', label: 'Off'},
  {id: 'steam', label: 'Steam & Rails'},
  {id: 'monsoon', label: 'Monsoon Mist'},
  {id: 'breeze', label: 'Mountain Breeze'},
  {id: 'birds', label: 'Tea Garden Dawn'},
];

const PLAYBACK_SPEEDS = [0.75, 0.9, 1, 1.15, 1.35, 1.5];

const WAVEFORM_BARS = [
  0.28, 0.45, 0.62, 0.38, 0.82, 0.94, 0.56, 0.74, 0.41, 0.88, 0.65, 0.96, 0.52,
  0.71, 0.36, 0.84, 0.61, 0.44, 0.78, 0.91, 0.53, 0.67, 0.35, 0.79, 0.58, 0.86,
  0.47, 0.63, 0.42, 0.73, 0.51, 0.39,
];

const VOICE_FALLBACK_PROSODY: Record<
  VoiceOption,
  {pitch: number; rateScale: number; voiceOrder: number; preferFemale: boolean}
> = {
  Charon: {pitch: 0.74, rateScale: 0.91, voiceOrder: 0, preferFemale: false},
  Kore: {pitch: 1.18, rateScale: 0.99, voiceOrder: 1, preferFemale: true},
  Fenrir: {pitch: 0.88, rateScale: 0.97, voiceOrder: 2, preferFemale: false},
  Puck: {pitch: 1.26, rateScale: 1.1, voiceOrder: 3, preferFemale: false},
  Zephyr: {pitch: 1.1, rateScale: 0.93, voiceOrder: 4, preferFemale: true},
};

const EMOTION_FALLBACK_PROSODY: Record<
  EmotionMood,
  {pitchDelta: number; rateScale: number; volumeScale: number; pauseMs: number}
> = {
  nostalgic: {
    pitchDelta: -0.06,
    rateScale: 0.9,
    volumeScale: 0.93,
    pauseMs: 360,
  },
  dramatic: {
    pitchDelta: 0.08,
    rateScale: 0.96,
    volumeScale: 1.0,
    pauseMs: 320,
  },
  fireside: {
    pitchDelta: -0.15,
    rateScale: 0.82,
    volumeScale: 0.84,
    pauseMs: 460,
  },
  joyful: {
    pitchDelta: 0.18,
    rateScale: 1.12,
    volumeScale: 1.0,
    pauseMs: 120,
  },
};

const LANG_CODE_MAP: Record<StoryLanguage, string> = {
  English: 'en-IN',
  Nepali: 'ne-NP',
  Bengali: 'bn-IN',
  Hindi: 'hi-IN',
  Tibetan: 'bo-CN',
  Lepcha: 'hi-IN',
};

const MAX_CLIENT_AUDIO_CACHE = 24;

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function splitScriptIntoTimedChunks(
  script: string,
  voice: VoiceOption,
  emotion: EmotionMood,
): {chunks: FallbackChunk[]; totalDuration: number} {
  const cleaned = script.replace(/\s+/g, ' ').trim();
  if (!cleaned) return {chunks: [], totalDuration: 0};

  const rawSentences = cleaned
    .split(/(?<=[.!?।॥\n])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const pieces: string[] = [];
  for (const s of rawSentences) {
    if (s.length <= 165) {
      pieces.push(s);
    } else {
      const subParts = s.split(/(?<=[,;:])\s+/);
      let buffer = '';
      for (const part of subParts) {
        if ((buffer + ' ' + part).trim().length > 165 && buffer) {
          pieces.push(buffer.trim());
          buffer = part;
        } else {
          buffer = (buffer ? buffer + ' ' : '') + part;
        }
      }
      if (buffer.trim()) pieces.push(buffer.trim());
    }
  }

  const effectiveRate =
    VOICE_FALLBACK_PROSODY[voice].rateScale *
    EMOTION_FALLBACK_PROSODY[emotion].rateScale;
  const pauseSec = EMOTION_FALLBACK_PROSODY[emotion].pauseMs / 1000;
  const charsPerSec = 14.5 * effectiveRate;

  let cursor = 0;
  const chunks: FallbackChunk[] = pieces.map((text, idx) => {
    const words = text.split(/\s+/).filter(Boolean).length;
    const byWords = (words / (2.35 * effectiveRate));
    const byChars = text.length / charsPerSec;
    const speakSec = Math.max(1.2, (byWords + byChars) / 2);
    const gap = idx < pieces.length - 1 ? pauseSec : 0;
    const durationSec = speakSec + gap;
    const chunk: FallbackChunk = {
      text,
      startSec: cursor,
      endSec: cursor + durationSec,
      durationSec,
    };
    cursor += durationSec;
    return chunk;
  });

  return {chunks, totalDuration: Math.max(4, cursor)};
}

function pickBrowserVoice(
  voices: SpeechSynthesisVoice[],
  lang: StoryLanguage,
  voiceOption: VoiceOption,
): SpeechSynthesisVoice | null {
  if (!voices.length) return null;
  const targetBcp = LANG_CODE_MAP[lang] || 'en-US';
  const langPrefix = targetBcp.split('-')[0].toLowerCase();

  let pool = voices.filter((v) =>
    v.lang.toLowerCase().startsWith(langPrefix),
  );
  if (!pool.length && langPrefix !== 'en') {
    pool = voices.filter((v) => v.lang.toLowerCase().startsWith('hi'));
  }
  if (!pool.length) {
    pool = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
  }
  if (!pool.length) {
    pool = voices;
  }

  const profile = VOICE_FALLBACK_PROSODY[voiceOption];
  const femaleHints = /female|woman|samantha|victoria|karen|veena|lekha|kalpana|heera|zira|aria|jenny|libby|sonia|natasha|tessa|fiona/i;
  const maleHints = /male|man|daniel|david|alex|rishi|prabhat|hemant|george|ryan|guy|oliver|thomas/i;

  const preferred = pool.filter((v) =>
    profile.preferFemale
      ? femaleHints.test(v.name)
      : maleHints.test(v.name),
  );

  const candidates = preferred.length > 0 ? preferred : pool;
  return candidates[profile.voiceOrder % candidates.length] ?? candidates[0];
}

export function AudioStoryPlayer({
  story,
  activeLanguage,
  autoTriggerPlaySignal = 0,
  guidedRideSignal = 0,
  autoAdvanceLine = false,
  onToggleAutoAdvanceLine,
  onStartGuidedRide,
  isBookmarked = false,
  onToggleBookmark,
  isStationStamped = false,
  onStampStation,
  onPrevStop,
  onNextStop,
  prevStopLabel,
  nextStopLabel,
  onShareStation,
  shareCopied = false,
}: AudioStoryPlayerProps) {
  const [trackMode, setTrackMode] = useState<PlayerTrackMode>('story');
  const [selectedVoice, setSelectedVoice] = useState<VoiceOption>(story.voiceName);
  const [soloDialogueOverride, setSoloDialogueOverride] = useState(false);
  const [selectedEmotion, setSelectedEmotion] =
    useState<EmotionMood>('nostalgic');
  const [acousticProfile, setAcousticProfile] =
    useState<AcousticProfile>('clear');
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [voiceVolume, setVoiceVolume] = useState<number>(1);
  const [ambientMode, setAmbientMode] = useState<AmbientSoundMode>('off');
  const [ambientVolume, setAmbientVolume] = useState<number>(0.35);

  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [hoverScrubTime, setHoverScrubTime] = useState<number | null>(null);

  const [translations, setTranslations] = useState<
    Record<string, TranslatedContent>
  >({});
  const [isTranslating, setIsTranslating] = useState(false);
  const [translationError, setTranslationError] = useState<string | null>(null);
  const [isUsingFallbackAudio, setIsUsingFallbackAudio] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const loadedKeyRef = useRef<string>('');
  const clientAudioCacheRef = useRef<Map<string, string>>(new Map());
  const fetchAbortRef = useRef<AbortController | null>(null);
  const translateAbortRef = useRef<AbortController | null>(null);
  const pendingAutoPlayRef = useRef<boolean>(false);
  const pendingWelcomeChainRef = useRef<boolean>(false);
  const preserveTrackModeOnStoryChangeRef = useRef<boolean>(false);
  const autoAdvanceTimerRef = useRef<number | null>(null);
  const mixerRef = useRef<AmbientRailwayMixer | null>(null);
  const rafProgressRef = useRef<number | null>(null);
  const isScrubbingRef = useRef<boolean>(false);
  const waveformDragActiveRef = useRef<boolean>(false);
  const waveformContainerRef = useRef<HTMLDivElement | null>(null);

  // Fallback Web Speech API engine refs
  const fallbackChunksRef = useRef<FallbackChunk[]>([]);
  const fallbackChunkIndexRef = useRef<number>(0);
  const fallbackOffsetRef = useRef<number>(0);
  const fallbackPlayStartPerfRef = useRef<number>(0);
  const fallbackPlayStartOffsetRef = useRef<number>(0);
  const fallbackChunkTimerRef = useRef<number | null>(null);
  const fallbackSessionIdRef = useRef<number>(0);
  const speechVoicesRef = useRef<SpeechSynthesisVoice[]>([]);

  // Always keep latest callback refs so async timers/events never see stale closures
  const isPlayingRef = useRef<boolean>(false);
  isPlayingRef.current = isPlaying;
  const playbackRateRef = useRef<number>(playbackRate);
  playbackRateRef.current = playbackRate;
  const voiceVolumeRef = useRef<number>(voiceVolume);
  voiceVolumeRef.current = voiceVolume;
  const selectedVoiceRef = useRef<VoiceOption>(selectedVoice);
  selectedVoiceRef.current = selectedVoice;
  const selectedEmotionRef = useRef<EmotionMood>(selectedEmotion);
  selectedEmotionRef.current = selectedEmotion;
  const activeLanguageRef = useRef<StoryLanguage>(activeLanguage);
  activeLanguageRef.current = activeLanguage;

  const handleTrackEndedRef = useRef<() => void>(() => {});

  const matchedStation = useMemo(
    () => DHR_STATIONS.find((s) => s.id === story.stationId),
    [story.stationId],
  );

  const resolvedImagePath = story.imagePath || matchedStation?.imagePath;
  const resolvedImageCaption =
    story.imageCaption || matchedStation?.imageCaption;

  const translationKey = `${story.id}|${activeLanguage}`;
  const isNativeMatch = story.language === activeLanguage;
  const bundledTranslation = story.translations?.[activeLanguage];
  const dynamicTranslation = translations[translationKey];
  const resolvedTranslation = bundledTranslation ?? dynamicTranslation;

  const activeAnnouncement =
    trackMode === 'story' ? null : RIDE_ANNOUNCEMENTS[trackMode];
  const localizedAnnouncement = activeAnnouncement
    ? activeAnnouncement.locales[activeLanguage]
    : null;

  const displayTitle = localizedAnnouncement
    ? localizedAnnouncement.title
    : isNativeMatch
      ? story.title
      : (resolvedTranslation?.title ?? story.title);

  const displaySubtitle = localizedAnnouncement
    ? localizedAnnouncement.subtitle
    : isNativeMatch
      ? story.subtitle
      : (resolvedTranslation?.subtitle ?? story.subtitle);

  const displayNarratorName = activeAnnouncement
    ? activeAnnouncement.narratorName
    : story.narratorName;

  const displayNarratorRole = localizedAnnouncement
    ? localizedAnnouncement.narratorRole
    : isNativeMatch
      ? story.narratorRole
      : (resolvedTranslation?.narratorRole ?? story.narratorRole);

  const displayTranscript = localizedAnnouncement
    ? localizedAnnouncement.transcript
    : isNativeMatch
      ? story.transcript
      : (resolvedTranslation?.transcript ?? story.transcript);

  const displayHistoricalNote = isNativeMatch
    ? story.historicalNote
    : (resolvedTranslation?.historicalNote ?? story.historicalNote);

  const hasDualDialogue =
    trackMode === 'story' &&
    isNativeMatch &&
    Boolean(story.dialogueLines && story.dialogueLines.length === 2);

  const isDialogueActive = hasDualDialogue && !soloDialogueOverride;

  const computeAudioKey = useCallback(
    (
      mode: PlayerTrackMode,
      voice: VoiceOption,
      emotion: EmotionMood,
      soloOverride: boolean,
    ) => {
      if (mode !== 'story') {
        return `ride-${mode}|${activeLanguage}|${emotion}|${voice}`;
      }
      const dialogueMode =
        isNativeMatch &&
        Boolean(story.dialogueLines && story.dialogueLines.length === 2) &&
        !soloOverride;
      return dialogueMode
        ? `${story.id}|${activeLanguage}|${emotion}|dialogue|${voice}`
        : `${story.id}|${activeLanguage}|${emotion}|${voice}`;
    },
    [story.id, story.dialogueLines, isNativeMatch, activeLanguage],
  );

  const currentAudioKey = useMemo(
    () =>
      computeAudioKey(
        trackMode,
        selectedVoice,
        selectedEmotion,
        soloDialogueOverride,
      ),
    [
      computeAudioKey,
      trackMode,
      selectedVoice,
      selectedEmotion,
      soloDialogueOverride,
    ],
  );

  const stopProgressLoop = useCallback(() => {
    if (rafProgressRef.current !== null) {
      window.cancelAnimationFrame(rafProgressRef.current);
      rafProgressRef.current = null;
    }
  }, []);

  const cancelFallbackSpeechOnly = useCallback(() => {
    fallbackSessionIdRef.current += 1;
    if (fallbackChunkTimerRef.current !== null) {
      window.clearTimeout(fallbackChunkTimerRef.current);
      fallbackChunkTimerRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
  }, []);

  const clearBufferedAudio = useCallback(() => {
    fetchAbortRef.current?.abort();
    fetchAbortRef.current = null;
    pendingAutoPlayRef.current = false;
    stopProgressLoop();
    cancelFallbackSpeechOnly();

    if (autoAdvanceTimerRef.current !== null) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }

    setErrorMessage(null);
    setIsPlaying(false);
    setIsLoadingAudio(false);
    setCurrentTime(0);
    setDuration(0);

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }

    fallbackChunksRef.current = [];
    fallbackChunkIndexRef.current = 0;
    fallbackOffsetRef.current = 0;
    setIsUsingFallbackAudio(false);
    setAudioUrl(null);
    loadedKeyRef.current = '';
  }, [cancelFallbackSpeechOnly, stopProgressLoop]);

  // Load browser speech voices cleanly
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const syncVoices = () => {
      try {
        speechVoicesRef.current = window.speechSynthesis.getVoices();
      } catch {
        // Ignore
      }
    };
    syncVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', syncVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', syncVoices);
    };
  }, []);

  useEffect(() => {
    const mixer = new AmbientRailwayMixer();
    mixerRef.current = mixer;
    return () => {
      mixer.stop();
      mixerRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!mixerRef.current) return;
    mixerRef.current.setVolume(ambientVolume);
  }, [ambientVolume]);

  const handleAmbientChange = (mode: AmbientSoundMode) => {
    setAmbientMode(mode);
    mixerRef.current?.setVolume(ambientVolume);
    mixerRef.current?.start(mode);
  };

  // Reset player state when story or language changes
  useEffect(() => {
    translateAbortRef.current?.abort();
    translateAbortRef.current = null;
    setIsTranslating(false);
    if (preserveTrackModeOnStoryChangeRef.current) {
      preserveTrackModeOnStoryChangeRef.current = false;
    } else {
      setTrackMode('story');
      pendingWelcomeChainRef.current = false;
    }
    setSoloDialogueOverride(false);
    setSelectedVoice(story.voiceName);
    setTranslationError(null);
    clearBufferedAudio();
  }, [story.id, story.voiceName, activeLanguage, clearBufferedAudio]);

  // Clean up on unmount
  useEffect(() => {
    const cacheMap = clientAudioCacheRef.current;
    return () => {
      fetchAbortRef.current?.abort();
      translateAbortRef.current?.abort();
      stopProgressLoop();
      cancelFallbackSpeechOnly();
      if (autoAdvanceTimerRef.current !== null) {
        window.clearTimeout(autoAdvanceTimerRef.current);
      }
      cacheMap.forEach((url) => URL.revokeObjectURL(url));
      cacheMap.clear();
    };
  }, [cancelFallbackSpeechOnly, stopProgressLoop]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = voiceVolume;
    }
  }, [voiceVolume]);

  useEffect(() => {
    if (audioRef.current && audioUrl) {
      applyVoiceAcousticProfile(
        audioRef.current,
        acousticProfile,
        selectedEmotion,
      );
    }
  }, [acousticProfile, selectedEmotion, audioUrl]);

  // Smooth 60fps progress loop for BOTH HTMLAudioElement and Fallback Speech
  useEffect(() => {
    if (!isPlaying) {
      stopProgressLoop();
      return;
    }

    const tick = () => {
      if (!isScrubbingRef.current) {
        if (isUsingFallbackAudio) {
          const chunks = fallbackChunksRef.current;
          const total = chunks.length
            ? chunks[chunks.length - 1].endSec
            : duration;
          const elapsed =
            fallbackPlayStartOffsetRef.current +
            ((performance.now() - fallbackPlayStartPerfRef.current) / 1000) *
              playbackRateRef.current;
          const clamped = Math.min(total, Math.max(0, elapsed));
          fallbackOffsetRef.current = clamped;
          setCurrentTime(clamped);
        } else if (audioRef.current) {
          const el = audioRef.current;
          if (Number.isFinite(el.currentTime)) {
            setCurrentTime(el.currentTime);
          }
          if (Number.isFinite(el.duration) && el.duration > 0) {
            setDuration(el.duration);
          }
        }
      }
      rafProgressRef.current = window.requestAnimationFrame(tick);
    };

    rafProgressRef.current = window.requestAnimationFrame(tick);
    return () => stopProgressLoop();
  }, [isPlaying, isUsingFallbackAudio, duration, stopProgressLoop]);

  // Speak fallback chunks starting from a specific timestamp (supports Pause/Resume & Seek!)
  const speakFallbackFromTime = useCallback(
    (
      startSeconds: number,
      voiceOpt: VoiceOption,
      emotionOpt: EmotionMood,
      rateVal: number,
      volVal: number,
    ) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        return;
      }
      const chunks = fallbackChunksRef.current;
      if (!chunks.length) return;

      cancelFallbackSpeechOnly();
      const sessionId = fallbackSessionIdRef.current;

      const total = chunks[chunks.length - 1].endSec;
      const clampedStart = Math.max(0, Math.min(total - 0.05, startSeconds));

      let startIdx = chunks.findIndex((c) => clampedStart < c.endSec);
      if (startIdx === -1) startIdx = 0;

      fallbackChunkIndexRef.current = startIdx;
      fallbackOffsetRef.current = clampedStart;
      fallbackPlayStartOffsetRef.current = clampedStart;
      fallbackPlayStartPerfRef.current = performance.now();
      setCurrentTime(clampedStart);
      setIsPlaying(true);

      const speakChunkAt = (idx: number) => {
        if (fallbackSessionIdRef.current !== sessionId) return;
        if (idx >= chunks.length) {
          setIsPlaying(false);
          fallbackOffsetRef.current = total;
          setCurrentTime(total);
          handleTrackEndedRef.current();
          return;
        }

        const chunk = chunks[idx];
        fallbackChunkIndexRef.current = idx;

        const utterance = new SpeechSynthesisUtterance(chunk.text);
        const lang = activeLanguageRef.current;
        utterance.lang = LANG_CODE_MAP[lang] || 'en-US';

        const chosenVoice = pickBrowserVoice(
          speechVoicesRef.current.length
            ? speechVoicesRef.current
            : window.speechSynthesis.getVoices(),
          lang,
          voiceOpt,
        );
        if (chosenVoice) {
          utterance.voice = chosenVoice;
        }

        const vProf = VOICE_FALLBACK_PROSODY[voiceOpt];
        const eProf = EMOTION_FALLBACK_PROSODY[emotionOpt];

        utterance.pitch = Math.max(
          0.35,
          Math.min(2.0, vProf.pitch + eProf.pitchDelta),
        );
        utterance.rate = Math.max(
          0.55,
          Math.min(2.0, rateVal * vProf.rateScale * eProf.rateScale),
        );
        utterance.volume = Math.max(
          0.1,
          Math.min(1.0, volVal * eProf.volumeScale),
        );

        utterance.onend = () => {
          if (fallbackSessionIdRef.current !== sessionId) return;
          fallbackPlayStartOffsetRef.current = chunk.endSec;
          fallbackPlayStartPerfRef.current = performance.now();
          fallbackOffsetRef.current = chunk.endSec;
          setCurrentTime(chunk.endSec);

          if (idx + 1 >= chunks.length) {
            setIsPlaying(false);
            handleTrackEndedRef.current();
            return;
          }

          fallbackChunkTimerRef.current = window.setTimeout(() => {
            speakChunkAt(idx + 1);
          }, eProf.pauseMs);
        };

        utterance.onerror = () => {
          if (fallbackSessionIdRef.current !== sessionId) return;
          // If speech synthesis errors on a chunk, advance cleanly or stop
          setIsPlaying(false);
        };

        window.speechSynthesis.speak(utterance);
      };

      speakChunkAt(startIdx);
    },
    [cancelFallbackSpeechOnly],
  );

  const pauseCurrentPlayback = useCallback(() => {
    stopProgressLoop();
    if (isUsingFallbackAudio) {
      const elapsed =
        fallbackPlayStartOffsetRef.current +
        ((performance.now() - fallbackPlayStartPerfRef.current) / 1000) *
          playbackRateRef.current;
      const chunks = fallbackChunksRef.current;
      const total = chunks.length
        ? chunks[chunks.length - 1].endSec
        : duration;
      const clamped = Math.min(total, Math.max(0, elapsed));
      fallbackOffsetRef.current = clamped;
      setCurrentTime(clamped);
      cancelFallbackSpeechOnly();
      setIsPlaying(false);
      return;
    }

    if (audioRef.current) {
      audioRef.current.pause();
    }
    setIsPlaying(false);
  }, [cancelFallbackSpeechOnly, duration, isUsingFallbackAudio, stopProgressLoop]);

  const seekToTime = useCallback(
    (rawTargetSec: number) => {
      if (duration <= 0) return;
      const targetSec = Math.max(0, Math.min(duration, rawTargetSec));
      setCurrentTime(targetSec);

      if (isUsingFallbackAudio) {
        fallbackOffsetRef.current = targetSec;
        fallbackPlayStartOffsetRef.current = targetSec;
        fallbackPlayStartPerfRef.current = performance.now();
        if (isPlayingRef.current) {
          speakFallbackFromTime(
            targetSec,
            selectedVoiceRef.current,
            selectedEmotionRef.current,
            playbackRateRef.current,
            voiceVolumeRef.current,
          );
        }
        return;
      }

      if (audioRef.current) {
        audioRef.current.currentTime = targetSec;
      }
    },
    [duration, isUsingFallbackAudio, speakFallbackFromTime],
  );

  const ensureTranslatedScript = useCallback(async (): Promise<string> => {
    if (isNativeMatch) return story.transcript;
    if (bundledTranslation?.transcript) return bundledTranslation.transcript;
    if (translations[translationKey]?.transcript) {
      return translations[translationKey].transcript;
    }

    translateAbortRef.current?.abort();
    const controller = new AbortController();
    translateAbortRef.current = controller;

    setIsTranslating(true);
    setTranslationError(null);
    try {
      const res = await fetch('/api/story/translate', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        signal: controller.signal,
        body: JSON.stringify({
          storyId: story.id,
          targetLanguage: activeLanguage,
          title: story.title,
          subtitle: story.subtitle,
          narratorRole: story.narratorRole,
          transcript: story.transcript,
          historicalNote: story.historicalNote,
        }),
      });
      const data = (await res.json()) as TranslatedContent & {error?: string};
      if (!res.ok || !data.transcript) {
        throw new Error(
          data.error || `Unable to translate story into ${activeLanguage}.`,
        );
      }
      if (controller.signal.aborted) {
        throw new DOMException('Translation aborted', 'AbortError');
      }
      setTranslations((prev) => ({
        ...prev,
        [translationKey]: {
          title: data.title,
          subtitle: data.subtitle,
          narratorRole: data.narratorRole,
          transcript: data.transcript,
          historicalNote: data.historicalNote,
        },
      }));
      return data.transcript;
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') {
        throw err;
      }
      const msg =
        err instanceof Error ? err.message : 'Translation request failed.';
      setTranslationError(msg);
      throw new Error(msg);
    } finally {
      if (translateAbortRef.current === controller) {
        setIsTranslating(false);
        translateAbortRef.current = null;
      }
    }
  }, [
    isNativeMatch,
    bundledTranslation,
    story.id,
    story.title,
    story.subtitle,
    story.narratorRole,
    story.transcript,
    story.historicalNote,
    activeLanguage,
    translationKey,
    translations,
  ]);

  useEffect(() => {
    if (
      trackMode === 'story' &&
      !isNativeMatch &&
      !bundledTranslation &&
      !translations[translationKey]
    ) {
      void ensureTranslatedScript().catch((err) => {
        if ((err as Error)?.name !== 'AbortError') {
          // Error stored in translationError
        }
      });
    }
  }, [
    trackMode,
    isNativeMatch,
    bundledTranslation,
    translationKey,
    translations,
    ensureTranslatedScript,
  ]);

  const tryStartAudioElement = useCallback(async () => {
    const el = audioRef.current;
    if (!el) return;
    await unlockRailwayAudio();
    applyVoiceAcousticProfile(
      el,
      acousticProfile,
      selectedEmotionRef.current,
    );
    el.playbackRate = playbackRateRef.current;
    el.volume = voiceVolumeRef.current;
    try {
      await el.play();
    } catch {
      // Browser autoplay restriction: user can tap Listen/Resume directly
    }
  }, [acousticProfile]);

  const storeInClientAudioCache = useCallback((key: string, url: string) => {
    const cache = clientAudioCacheRef.current;
    if (cache.has(key)) return;
    if (cache.size >= MAX_CLIENT_AUDIO_CACHE) {
      const oldestKey = cache.keys().next().value;
      if (oldestKey) {
        const oldUrl = cache.get(oldestKey);
        cache.delete(oldestKey);
        if (oldUrl && oldUrl !== url) {
          URL.revokeObjectURL(oldUrl);
        }
      }
    }
    cache.set(key, url);
  }, []);

  const synthesizeAndPlay = useCallback(
    async (
      forcePlay = false,
      explicitMode?: PlayerTrackMode,
      overrides?: {
        voice?: VoiceOption;
        emotion?: EmotionMood;
        soloOverride?: boolean;
        bypassCache?: boolean;
      },
    ) => {
      await unlockRailwayAudio();
      const targetMode = explicitMode ?? trackMode;
      const targetVoice = overrides?.voice ?? selectedVoice;
      const targetEmotion = overrides?.emotion ?? selectedEmotion;
      const targetSolo = overrides?.soloOverride ?? soloDialogueOverride;

      const targetAnnouncement =
        targetMode === 'story' ? null : RIDE_ANNOUNCEMENTS[targetMode];
      const targetDialogue =
        targetMode === 'story' &&
        isNativeMatch &&
        Boolean(story.dialogueLines && story.dialogueLines.length === 2) &&
        !targetSolo;
      const targetStyle = targetAnnouncement
        ? targetAnnouncement.voiceStyle
        : story.voiceStyle;

      const targetAudioKey = computeAudioKey(
        targetMode,
        targetVoice,
        targetEmotion,
        targetSolo,
      );

      // Check in-memory client blob cache first (saves quota!)
      if (!overrides?.bypassCache) {
        const cachedBlobUrl = clientAudioCacheRef.current.get(targetAudioKey);
        if (cachedBlobUrl) {
          cancelFallbackSpeechOnly();
          setIsUsingFallbackAudio(false);
          setErrorMessage(null);
          loadedKeyRef.current = targetAudioKey;
          if (audioUrl !== cachedBlobUrl) {
            pendingAutoPlayRef.current = true;
            setCurrentTime(0);
            setDuration(0);
            setAudioUrl(cachedBlobUrl);
          } else if (audioRef.current) {
            if (forcePlay || audioRef.current.ended) {
              audioRef.current.currentTime = 0;
              setCurrentTime(0);
            }
            await tryStartAudioElement();
          }
          return;
        }
      }

      fetchAbortRef.current?.abort();
      const controller = new AbortController();
      fetchAbortRef.current = controller;

      cancelFallbackSpeechOnly();
      setIsUsingFallbackAudio(false);
      setIsLoadingAudio(true);
      setErrorMessage(null);

      try {
        const scriptToSpeak = targetAnnouncement
          ? targetAnnouncement.locales[activeLanguage].transcript
          : await ensureTranslatedScript();

        if (controller.signal.aborted) return;

        const response = await fetch('/api/audio/narrate', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          signal: controller.signal,
          body: JSON.stringify(
            targetDialogue
              ? {
                  dialogueLines: story.dialogueLines,
                  voiceName: targetVoice,
                  style: targetStyle,
                  language: activeLanguage,
                  emotion: targetEmotion,
                }
              : {
                  text: scriptToSpeak,
                  voiceName: targetVoice,
                  style: targetStyle,
                  language: activeLanguage,
                  emotion: targetEmotion,
                },
          ),
        });

        const data = (await response.json()) as {
          audioBase64?: string;
          mimeType?: string;
          error?: string;
        };

        if (!response.ok || !data.audioBase64) {
          if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            const {chunks, totalDuration} = splitScriptIntoTimedChunks(
              scriptToSpeak,
              targetVoice,
              targetEmotion,
            );
            fallbackChunksRef.current = chunks;
            loadedKeyRef.current = targetAudioKey;
            setAudioUrl(null);
            setDuration(totalDuration);
            setCurrentTime(0);
            setIsUsingFallbackAudio(true);
            setErrorMessage(null);
            setIsLoadingAudio(false);

            speakFallbackFromTime(
              0,
              targetVoice,
              targetEmotion,
              playbackRateRef.current,
              voiceVolumeRef.current,
            );
            return;
          }

          throw new Error(
            data.error ||
              'Could not generate Gemini audio narration for this track.',
          );
        }

        if (controller.signal.aborted) return;

        const binary = atob(data.audioBase64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
          bytes[i] = binary.charCodeAt(i);
        }
        const blob = new Blob([bytes], {type: data.mimeType || 'audio/wav'});
        const nextUrl = URL.createObjectURL(blob);

        storeInClientAudioCache(targetAudioKey, nextUrl);
        loadedKeyRef.current = targetAudioKey;
        pendingAutoPlayRef.current = true;
        setIsUsingFallbackAudio(false);
        setCurrentTime(0);
        setDuration(0);
        setAudioUrl(nextUrl);

        // Safety trigger in case browser already buffered blob immediately
        window.setTimeout(() => {
          if (
            pendingAutoPlayRef.current &&
            !controller.signal.aborted &&
            audioRef.current &&
            audioRef.current.readyState >= 2
          ) {
            pendingAutoPlayRef.current = false;
            void tryStartAudioElement();
          }
        }, 120);
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') return;
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          try {
            const fallbackText = targetAnnouncement
              ? targetAnnouncement.locales[activeLanguage].transcript
              : (resolvedTranslation?.transcript ?? story.transcript);
            const {chunks, totalDuration} = splitScriptIntoTimedChunks(
              fallbackText,
              targetVoice,
              targetEmotion,
            );
            fallbackChunksRef.current = chunks;
            loadedKeyRef.current = targetAudioKey;
            setAudioUrl(null);
            setDuration(totalDuration);
            setCurrentTime(0);
            setIsUsingFallbackAudio(true);
            setErrorMessage(null);

            speakFallbackFromTime(
              0,
              targetVoice,
              targetEmotion,
              playbackRateRef.current,
              voiceVolumeRef.current,
            );
            return;
          } catch {
            // Fall through to error message
          }
        }
        setErrorMessage(
          err instanceof Error ? err.message : 'Audio generation failed.',
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingAudio(false);
        }
      }
    },
    [
      trackMode,
      selectedVoice,
      selectedEmotion,
      soloDialogueOverride,
      isNativeMatch,
      story.dialogueLines,
      story.voiceStyle,
      story.transcript,
      computeAudioKey,
      cancelFallbackSpeechOnly,
      audioUrl,
      tryStartAudioElement,
      activeLanguage,
      ensureTranslatedScript,
      speakFallbackFromTime,
      storeInClientAudioCache,
      resolvedTranslation,
    ],
  );

  // Clean synchronous Play / Pause / Resume controller
  const handlePrimaryPlayPause = useCallback(() => {
    if (isLoadingAudio) return;

    if (isPlaying) {
      pauseCurrentPlayback();
      return;
    }

    if (
      isUsingFallbackAudio &&
      loadedKeyRef.current === currentAudioKey &&
      fallbackChunksRef.current.length > 0
    ) {
      const resumeFrom =
        duration > 0 && fallbackOffsetRef.current >= duration - 0.2
          ? 0
          : fallbackOffsetRef.current;
      speakFallbackFromTime(
        resumeFrom,
        selectedVoice,
        selectedEmotion,
        playbackRate,
        voiceVolume,
      );
      return;
    }

    if (
      audioRef.current &&
      audioUrl &&
      loadedKeyRef.current === currentAudioKey
    ) {
      if (
        audioRef.current.ended ||
        (duration > 0 && audioRef.current.currentTime >= duration - 0.15)
      ) {
        audioRef.current.currentTime = 0;
        setCurrentTime(0);
      }
      void tryStartAudioElement();
      return;
    }

    void synthesizeAndPlay(true);
  }, [
    isLoadingAudio,
    isPlaying,
    pauseCurrentPlayback,
    isUsingFallbackAudio,
    currentAudioKey,
    duration,
    speakFallbackFromTime,
    selectedVoice,
    selectedEmotion,
    playbackRate,
    voiceVolume,
    audioUrl,
    tryStartAudioElement,
    synthesizeAndPlay,
  ]);

  const playAnnouncementTrack = useCallback(
    (mode: PlayerTrackMode, chainAfterWelcome = false) => {
      pendingWelcomeChainRef.current = chainAfterWelcome;
      if (mode === 'welcome') {
        playStationBell();
        window.setTimeout(() => playSteamWhistle('departure'), 260);
      } else if (mode === 'farewell') {
        playStationBell();
      }
      clearBufferedAudio();
      setTrackMode(mode);
      const nextVoice =
        mode !== 'story' ? RIDE_ANNOUNCEMENTS[mode].voiceName : story.voiceName;
      setSoloDialogueOverride(false);
      setSelectedVoice(nextVoice);
      void synthesizeAndPlay(true, mode, {voice: nextVoice, soloOverride: false});
    },
    [clearBufferedAudio, story.voiceName, synthesizeAndPlay],
  );

  // Wire handleTrackEndedRef so BOTH <audio onEnded> and fallback speech end trigger identical logic
  useEffect(() => {
    handleTrackEndedRef.current = () => {
      setIsPlaying(false);
      stopProgressLoop();
      if (trackMode === 'welcome') {
        if (pendingWelcomeChainRef.current) {
          pendingWelcomeChainRef.current = false;
          autoAdvanceTimerRef.current = window.setTimeout(() => {
            playStationBell();
            setTrackMode('story');
            clearBufferedAudio();
            void synthesizeAndPlay(true, 'story');
          }, 700);
        }
        return;
      }

      if (trackMode === 'story') {
        onStampStation?.(story.stationId, 'listened');
        if (autoAdvanceLine) {
          if (onNextStop) {
            autoAdvanceTimerRef.current = window.setTimeout(() => {
              playStationBell();
              onNextStop(true);
            }, 900);
          } else {
            autoAdvanceTimerRef.current = window.setTimeout(() => {
              playAnnouncementTrack('farewell', false);
            }, 900);
          }
        }
      }
    };
  }, [
    trackMode,
    story.stationId,
    autoAdvanceLine,
    onStampStation,
    onNextStop,
    clearBufferedAudio,
    synthesizeAndPlay,
    playAnnouncementTrack,
    stopProgressLoop,
  ]);

  useEffect(() => {
    if (autoTriggerPlaySignal > 0) {
      pendingWelcomeChainRef.current = false;
      setTrackMode('story');
      void synthesizeAndPlay(true, 'story');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoTriggerPlaySignal]);

  useEffect(() => {
    if (guidedRideSignal > 0) {
      preserveTrackModeOnStoryChangeRef.current = true;
      const timer = window.setTimeout(() => {
        preserveTrackModeOnStoryChangeRef.current = false;
      }, 150);
      playAnnouncementTrack('welcome', true);
      return () => window.clearTimeout(timer);
    }
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guidedRideSignal]);

  // Voice change handler: clears active stream and seamlessly replays if currently playing
  const handleVoiceChange = (nextVoice: VoiceOption) => {
    const wasPlaying = isPlaying;
    const nextSolo = hasDualDialogue ? true : soloDialogueOverride;
    setSelectedVoice(nextVoice);
    if (hasDualDialogue) {
      setSoloDialogueOverride(true);
    }
    clearBufferedAudio();
    if (wasPlaying) {
      void synthesizeAndPlay(true, trackMode, {
        voice: nextVoice,
        emotion: selectedEmotion,
        soloOverride: nextSolo,
      });
    }
  };

  // Emotion change handler: applies tonal shaping immediately and re-synthesizes if playing
  const handleEmotionChange = (nextEmotion: EmotionMood) => {
    const wasPlaying = isPlaying;
    setSelectedEmotion(nextEmotion);
    clearBufferedAudio();
    if (wasPlaying) {
      void synthesizeAndPlay(true, trackMode, {
        voice: selectedVoice,
        emotion: nextEmotion,
        soloOverride: soloDialogueOverride,
      });
    }
  };

  // Interactive waveform pointer scrubbing (click or drag across the entire bar width)
  const scrubWaveformFromPointer = (e: ReactPointerEvent<HTMLDivElement>) => {
    const container = waveformContainerRef.current;
    if (!container || duration <= 0) return;
    const rect = container.getBoundingClientRect();
    const ratio = Math.max(
      0,
      Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)),
    );
    const target = ratio * duration;
    seekToTime(target);
  };

  const hasPlayableTrack =
    (Boolean(audioUrl) || isUsingFallbackAudio) && duration > 0;
  const progressRatio =
    duration > 0 ? Math.min(1, Math.max(0, currentTime / duration)) : 0;
  const progressPercent = Math.round(progressRatio * 1000) / 10;

  const transcriptParagraphs = useMemo(
    () => displayTranscript.split('\n').filter((p) => p.trim().length > 0),
    [displayTranscript],
  );

  const activeParagraphIndex = useMemo(() => {
    if (!hasPlayableTrack || (!isPlaying && currentTime === 0)) return -1;
    const totalChars = transcriptParagraphs.reduce(
      (sum, p) => sum + p.length,
      0,
    );
    if (totalChars === 0) return -1;
    let running = 0;
    for (let i = 0; i < transcriptParagraphs.length; i++) {
      running += transcriptParagraphs[i].length;
      if (progressRatio <= running / totalChars + 0.01) {
        return i;
      }
    }
    return transcriptParagraphs.length - 1;
  }, [
    hasPlayableTrack,
    isPlaying,
    currentTime,
    transcriptParagraphs,
    progressRatio,
  ]);

  const jumpToParagraph = (paragraphIndex: number) => {
    if (!hasPlayableTrack || duration <= 0) return;
    const totalChars = transcriptParagraphs.reduce(
      (sum, p) => sum + p.length,
      0,
    );
    if (totalChars === 0) return;
    let beforeChars = 0;
    for (let i = 0; i < paragraphIndex; i++) {
      beforeChars += transcriptParagraphs[i].length;
    }
    seekToTime((beforeChars / totalChars) * duration);
  };

  return (
    <article className="ornate-frame border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
      {/* Header Metadata & Story Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-muted)] px-4 py-3.5 sm:px-6">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-[var(--text-secondary)]">
          <span className="font-plaque font-semibold text-[var(--text-primary)]">
            {activeAnnouncement
              ? activeAnnouncement.accessionCode
              : story.accessionCode}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {trackMode === 'welcome'
              ? 'Opening Guard Narration'
              : trackMode === 'farewell'
                ? 'Terminus Farewell Narration'
                : `${story.stationName} (${story.elevationMeters} m)`}
          </span>
          <span aria-hidden="true">·</span>
          <span>{trackMode === 'story' ? story.category : 'Ride Guide'}</span>
          <span aria-hidden="true">·</span>
          <span>{activeLanguage}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-xs tabular-nums text-[var(--text-muted)]">
          {isTranslating ? (
            <span className="inline-flex items-center gap-1.5 text-[var(--accent-primary)]">
              <Languages className="h-3.5 w-3.5" />
              <span>Translating to {activeLanguage}...</span>
            </span>
          ) : (
            <span>
              {activeAnnouncement
                ? `Est. ${activeAnnouncement.durationLabel}`
                : isDialogueActive
                  ? 'Dual-Speaker Oral History'
                  : `Est. ${story.durationLabel}`}
            </span>
          )}

          {onStampStation ? (
            <button
              type="button"
              onClick={() => onStampStation(story.stationId, 'manual')}
              title={
                isStationStamped
                  ? 'Station stamped on your commemorative ticket'
                  : 'Collect this station stamp on your ticket'
              }
              className={`inline-flex min-h-[36px] items-center gap-1 border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                isStationStamped
                  ? 'border-emerald-700/60 bg-[var(--bg-surface)] text-emerald-800 dark:text-emerald-300'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Stamp className="h-3.5 w-3.5" />
              <span>{isStationStamped ? 'Stamped' : 'Stamp Stop'}</span>
            </button>
          ) : null}

          {onToggleBookmark ? (
            <button
              type="button"
              onClick={() => onToggleBookmark(story.id)}
              aria-pressed={isBookmarked}
              title={
                isBookmarked ? 'Remove from Saved Stories' : 'Save this story'
              }
              className={`inline-flex min-h-[36px] items-center gap-1 border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                isBookmarked
                  ? 'border-[var(--accent-secondary)] bg-[var(--bg-surface)] text-[var(--accent-secondary)]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Bookmark
                className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-current' : ''}`}
              />
              <span>{isBookmarked ? 'Saved' : 'Save'}</span>
            </button>
          ) : null}

          {onShareStation ? (
            <button
              type="button"
              onClick={() => onShareStation(story.stationId)}
              title="Copy station link"
              className="inline-flex min-h-[36px] items-center gap-1 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
            >
              {shareCopied ? (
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
          ) : null}
        </div>
      </div>

      {/* Conductor's Ride Narration Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 sm:px-6">
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
          <Compass className="h-3.5 w-3.5 text-[var(--accent-secondary)]" />
          <span>88 km Guided Ride Narration</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {onStartGuidedRide ? (
            <button
              type="button"
              onClick={onStartGuidedRide}
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-primary-fg)',
              }}
              className="inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap px-3 py-1 text-xs font-medium transition-opacity hover:opacity-90 sm:min-h-[30px]"
            >
              <Play className="h-3 w-3 fill-current" />
              <span>Start Guided Ride</span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={() => playAnnouncementTrack('welcome', false)}
            className={`inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap border px-2.5 py-1 text-xs font-medium transition-colors sm:min-h-[30px] ${
              trackMode === 'welcome'
                ? 'border-[var(--accent-secondary)] bg-[var(--bg-muted)] text-[var(--accent-secondary)]'
                : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]'
            }`}
          >
            <Bell className="h-3 w-3" />
            <span>Welcome Aboard</span>
          </button>

          <button
            type="button"
            onClick={() => playAnnouncementTrack('farewell', false)}
            className={`inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap border px-2.5 py-1 text-xs font-medium transition-colors sm:min-h-[30px] ${
              trackMode === 'farewell'
                ? 'border-[var(--accent-secondary)] bg-[var(--bg-muted)] text-[var(--accent-secondary)]'
                : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]'
            }`}
          >
            <Flag className="h-3 w-3" />
            <span>Thank You Farewell</span>
          </button>

          {trackMode !== 'story' ? (
            <button
              type="button"
              onClick={() => playAnnouncementTrack('story', false)}
              className="inline-flex min-h-[36px] items-center gap-1 whitespace-nowrap border border-[var(--border-hairline)] bg-[var(--bg-muted)] px-2.5 py-1 font-mono text-[11px] font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)] sm:min-h-[30px]"
            >
              <span>Return to Station Story</span>
            </button>
          ) : null}
        </div>
      </div>

      {/* Story Header + Documentary Photograph */}
      <div className="grid grid-cols-1 gap-6 px-4 pt-6 pb-5 sm:px-8 md:grid-cols-12 md:items-start">
        <div
          className={resolvedImagePath ? 'md:col-span-7' : 'md:col-span-12'}
        >
          <h2 className="font-serif text-2xl font-medium leading-tight text-[var(--text-primary)] sm:text-[2.15rem]">
            {displayTitle}
          </h2>
          <p className="mt-2 font-editorial text-lg italic leading-snug text-[var(--text-secondary)] sm:text-xl">
            {displaySubtitle}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-[var(--text-secondary)]">
            <span className="font-semibold text-[var(--text-primary)]">
              {displayNarratorName}
            </span>
            <span aria-hidden="true" className="text-[var(--text-muted)]">
              /
            </span>
            <span>{displayNarratorRole}</span>
            <span aria-hidden="true" className="text-[var(--text-muted)]">
              ·
            </span>
            <span className="text-[var(--text-muted)]">
              {activeAnnouncement ? 'DHR Conductor' : story.perspective}
            </span>
          </div>
        </div>

        {resolvedImagePath ? (
          <div className="md:col-span-5">
            <HeritageImage
              src={resolvedImagePath}
              alt={`${displayTitle} — ${story.stationName} documentary archive photo`}
              caption={resolvedImageCaption}
              aspectClass="aspect-[4/3]"
            />
          </div>
        ) : null}
      </div>

      {/* Audio Studio Deck */}
      <div
        style={{backgroundColor: 'var(--bg-ink-panel)'}}
        className="mx-4 mb-6 border border-[var(--border-hairline)] p-4 text-[#FBF9F5] sm:mx-8 sm:p-6"
      >
        <audio
          ref={audioRef}
          src={audioUrl ?? undefined}
          onCanPlay={() => {
            if (pendingAutoPlayRef.current) {
              pendingAutoPlayRef.current = false;
              void tryStartAudioElement();
            }
          }}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnded={() => handleTrackEndedRef.current()}
          onTimeUpdate={() => {
            if (audioRef.current && !isScrubbingRef.current) {
              setCurrentTime(audioRef.current.currentTime);
            }
          }}
          onLoadedMetadata={() => {
            if (
              audioRef.current &&
              Number.isFinite(audioRef.current.duration) &&
              audioRef.current.duration > 0
            ) {
              setDuration(audioRef.current.duration);
            }
          }}
          onDurationChange={() => {
            if (
              audioRef.current &&
              Number.isFinite(audioRef.current.duration) &&
              audioRef.current.duration > 0
            ) {
              setDuration(audioRef.current.duration);
            }
          }}
        />

        {/* Primary Playback & Locomotive Soundboard Row */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePrimaryPlayPause}
              disabled={isLoadingAudio}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap bg-[#D97706] px-5 text-sm font-semibold text-stone-950 transition-colors hover:bg-amber-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoadingAudio ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Synthesizing {activeLanguage}...</span>
                </>
              ) : isPlaying ? (
                <>
                  <Pause className="h-4 w-4 fill-current" />
                  <span>Pause</span>
                </>
              ) : hasPlayableTrack &&
                loadedKeyRef.current === currentAudioKey ? (
                <>
                  <Play className="h-4 w-4 fill-current" />
                  <span>
                    {currentTime > 0.2 && currentTime < duration - 0.2
                      ? 'Resume'
                      : 'Replay'}
                  </span>
                </>
              ) : (
                <>
                  <Volume2 className="h-4 w-4" />
                  <span>Listen ({activeLanguage})</span>
                </>
              )}
            </button>

            {hasPlayableTrack ? (
              <>
                <button
                  type="button"
                  onClick={() => seekToTime(currentTime - 10)}
                  aria-label="Rewind 10 seconds"
                  className="inline-flex min-h-[44px] items-center gap-1 border border-stone-700 px-2.5 font-mono text-xs text-stone-300 hover:border-stone-500 hover:text-white sm:min-h-[40px]"
                >
                  <Rewind className="h-3.5 w-3.5" />
                  <span>10s</span>
                </button>
                <button
                  type="button"
                  onClick={() => seekToTime(currentTime + 10)}
                  aria-label="Forward 10 seconds"
                  className="inline-flex min-h-[44px] items-center gap-1 border border-stone-700 px-2.5 font-mono text-xs text-stone-300 hover:border-stone-500 hover:text-white sm:min-h-[40px]"
                >
                  <span>10s</span>
                  <FastForward className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    seekToTime(0);
                    if (!isPlaying) {
                      if (isUsingFallbackAudio) {
                        speakFallbackFromTime(
                          0,
                          selectedVoice,
                          selectedEmotion,
                          playbackRate,
                          voiceVolume,
                        );
                      } else {
                        void tryStartAudioElement();
                      }
                    }
                  }}
                  aria-label="Replay from start"
                  title="Restart from 0:00"
                  className="inline-flex min-h-[44px] w-11 shrink-0 items-center justify-center border border-stone-700 text-stone-300 hover:border-stone-500 hover:text-white sm:min-h-[40px] sm:w-10"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </>
            ) : null}

            {/* Interactive Railway Soundboard */}
            <button
              type="button"
              onClick={() => playSteamWhistle('departure')}
              title="Sound the DHR B-Class Brass Steam Whistle"
              className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap border border-amber-500/50 bg-amber-500/10 px-2.5 text-xs font-medium text-amber-200 transition-colors hover:bg-amber-500/20 sm:min-h-[40px]"
            >
              <Wind className="h-3.5 w-3.5" />
              <span>Whistle</span>
            </button>

            <button
              type="button"
              onClick={() => playStationBell()}
              title="Ring the DHR Platform Bell"
              className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap border border-stone-700 px-2.5 text-xs font-medium text-stone-300 transition-colors hover:border-stone-500 hover:text-white sm:min-h-[40px]"
            >
              <Bell className="h-3.5 w-3.5" />
              <span>Bell</span>
            </button>

            <button
              type="button"
              onClick={() => playBrakeRelease()}
              title="Sound the compressed air & steam brake release"
              className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap border border-stone-700 px-2.5 text-xs font-medium text-stone-300 transition-colors hover:border-stone-500 hover:text-white sm:min-h-[40px]"
            >
              <Waves className="h-3.5 w-3.5" />
              <span>Brakes</span>
            </button>

            <button
              type="button"
              onClick={() => playGuardWhistle()}
              title="Sound the Guard's departure pea-whistle"
              className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap border border-stone-700 px-2.5 text-xs font-medium text-stone-300 transition-colors hover:border-stone-500 hover:text-white sm:min-h-[40px]"
            >
              <Radio className="h-3.5 w-3.5" />
              <span>Guard</span>
            </button>
          </div>

          {/* Speed, Auto-Advance & WAV Export */}
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Playback speed"
              className="flex items-center border border-stone-700 bg-stone-900"
            >
              {PLAYBACK_SPEEDS.map((rate) => (
                <button
                  key={rate}
                  type="button"
                  onClick={() => {
                    setPlaybackRate(rate);
                    if (isUsingFallbackAudio && isPlaying) {
                      speakFallbackFromTime(
                        fallbackOffsetRef.current,
                        selectedVoice,
                        selectedEmotion,
                        rate,
                        voiceVolume,
                      );
                    }
                  }}
                  className={`min-h-[40px] px-2 py-1.5 font-mono text-[11px] tabular-nums transition-colors sm:min-h-[34px] ${
                    playbackRate === rate
                      ? 'bg-stone-700 font-semibold text-amber-300'
                      : 'text-stone-400 hover:text-white'
                  }`}
                >
                  {rate}x
                </button>
              ))}
            </div>

            {onToggleAutoAdvanceLine ? (
              <button
                type="button"
                onClick={onToggleAutoAdvanceLine}
                aria-pressed={autoAdvanceLine}
                title="Automatically chime, advance up the 88 km line, and play the Farewell at Darjeeling"
                className={`inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap border px-2.5 py-1.5 text-xs font-medium transition-colors sm:min-h-[34px] ${
                  autoAdvanceLine
                    ? 'border-amber-400 bg-amber-500/20 text-amber-300'
                    : 'border-stone-700 text-stone-400 hover:border-stone-500 hover:text-stone-200'
                }`}
              >
                <span>Ride Line: {autoAdvanceLine ? 'Auto' : 'Manual'}</span>
              </button>
            ) : null}

            {audioUrl ? (
              <a
                href={audioUrl}
                download={`${(activeAnnouncement ? activeAnnouncement.accessionCode : story.accessionCode).toLowerCase()}-${activeLanguage.toLowerCase()}.wav`}
                className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap border border-stone-700 px-2.5 py-1.5 text-xs text-stone-300 hover:border-stone-500 hover:text-white sm:min-h-[34px]"
              >
                <Download className="h-3.5 w-3.5" />
                <span>WAV</span>
              </a>
            ) : null}
          </div>
        </div>

        {/* Voice Persona, Emotion Mood & Acoustic FX Profile Row */}
        <div className="mt-4 flex flex-col gap-3 border-t border-stone-800 pt-4 sm:flex-row sm:flex-wrap sm:items-center">
          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center justify-between gap-2 text-xs text-stone-300 sm:justify-start">
              <span className="font-mono uppercase tracking-wider text-stone-400">
                Voice
              </span>
              <select
                value={selectedVoice}
                onChange={(e) =>
                  handleVoiceChange(e.target.value as VoiceOption)
                }
                aria-label="Select narrator voice"
                className="min-h-[40px] flex-1 border border-stone-700 bg-stone-900 px-2.5 py-1.5 text-xs text-stone-100 focus:border-amber-400 focus:outline-none sm:flex-initial"
              >
                {VOICES.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.label}
                  </option>
                ))}
              </select>
            </label>

            {hasDualDialogue && soloDialogueOverride ? (
              <button
                type="button"
                onClick={() => {
                  const wasPlaying = isPlaying;
                  setSoloDialogueOverride(false);
                  setSelectedVoice(story.voiceName);
                  clearBufferedAudio();
                  if (wasPlaying) {
                    void synthesizeAndPlay(true, trackMode, {
                      voice: story.voiceName,
                      emotion: selectedEmotion,
                      soloOverride: false,
                    });
                  }
                }}
                className="min-h-[36px] border border-stone-700 px-2 py-1 font-mono text-[10px] text-amber-300 hover:border-amber-400"
              >
                Restore Dual Cast
              </button>
            ) : null}
          </div>

          <label className="flex items-center justify-between gap-2 text-xs text-stone-300 sm:justify-start">
            <span className="inline-flex items-center gap-1.5 font-mono uppercase tracking-wider text-stone-400">
              <HeartHandshake className="h-3.5 w-3.5 text-amber-400" />
              Emotion
            </span>
            <select
              value={selectedEmotion}
              onChange={(e) =>
                handleEmotionChange(e.target.value as EmotionMood)
              }
              aria-label="Select narration emotion"
              className="min-h-[40px] flex-1 border border-stone-700 bg-stone-900 px-2.5 py-1.5 text-xs text-stone-100 focus:border-amber-400 focus:outline-none sm:flex-initial"
            >
              {EMOTION_MOODS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center justify-between gap-2 text-xs text-stone-300 sm:justify-start">
            <span className="font-mono uppercase tracking-wider text-stone-400">
              Acoustics
            </span>
            <select
              value={acousticProfile}
              onChange={(e) =>
                setAcousticProfile(e.target.value as AcousticProfile)
              }
              aria-label="Select acoustic profile"
              className="min-h-[40px] flex-1 border border-stone-700 bg-stone-900 px-2.5 py-1.5 text-xs text-stone-100 focus:border-amber-400 focus:outline-none sm:flex-initial"
            >
              {ACOUSTIC_PROFILES.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.label}
                </option>
              ))}
            </select>
          </label>

          {isUsingFallbackAudio ? (
            <button
              type="button"
              onClick={() =>
                void synthesizeAndPlay(true, trackMode, {bypassCache: true})
              }
              className="inline-flex min-h-[36px] items-center gap-1.5 border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 font-mono text-[11px] text-amber-200 hover:bg-amber-500/20 sm:ml-auto"
              title="Browser speech engine is active while studio voice quota recovers; tap to retry Gemini Studio voice"
            >
              <RefreshCw className="h-3 w-3" />
              <span>Browser Voice · Retry Studio Audio</span>
            </button>
          ) : null}
        </div>

        {/* Interactive Waveform & Timeline Scrubber */}
        <div className="mt-5 space-y-2.5">
          <div
            ref={waveformContainerRef}
            role="slider"
            tabIndex={hasPlayableTrack ? 0 : -1}
            aria-label="Interactive waveform scrub bar"
            aria-valuemin={0}
            aria-valuemax={Math.round(duration)}
            aria-valuenow={Math.round(currentTime)}
            onPointerDown={(e) => {
              if (!hasPlayableTrack) return;
              waveformDragActiveRef.current = true;
              isScrubbingRef.current = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              scrubWaveformFromPointer(e);
            }}
            onPointerMove={(e) => {
              if (!hasPlayableTrack || duration <= 0) return;
              const rect = e.currentTarget.getBoundingClientRect();
              const ratio = Math.max(
                0,
                Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)),
              );
              setHoverScrubTime(ratio * duration);
              if (waveformDragActiveRef.current) {
                scrubWaveformFromPointer(e);
              }
            }}
            onPointerUp={(e) => {
              if (waveformDragActiveRef.current) {
                waveformDragActiveRef.current = false;
                isScrubbingRef.current = false;
                try {
                  e.currentTarget.releasePointerCapture(e.pointerId);
                } catch {
                  // Ignore if not captured
                }
              }
            }}
            onPointerLeave={() => {
              setHoverScrubTime(null);
              if (waveformDragActiveRef.current) {
                waveformDragActiveRef.current = false;
                isScrubbingRef.current = false;
              }
            }}
            onKeyDown={(e) => {
              if (!hasPlayableTrack) return;
              if (e.key === 'ArrowLeft') {
                e.preventDefault();
                seekToTime(currentTime - 5);
              } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                seekToTime(currentTime + 5);
              } else if (e.key === ' ') {
                e.preventDefault();
                handlePrimaryPlayPause();
              }
            }}
            className={`relative flex h-11 select-none items-end gap-1 px-0.5 focus:outline-none focus-visible:ring-1 focus-visible:ring-amber-400 ${
              hasPlayableTrack ? 'cursor-pointer' : 'cursor-default opacity-65'
            }`}
          >
            {WAVEFORM_BARS.map((barHeight, index) => {
              const barProgress = (index + 0.5) / WAVEFORM_BARS.length;
              const isPassed = hasPlayableTrack && barProgress <= progressRatio;
              return (
                <div
                  key={index}
                  aria-hidden="true"
                  style={{
                    height: `${Math.round(barHeight * 100)}%`,
                    transform: isPlaying
                      ? `scaleY(${0.74 + ((index + Math.floor(currentTime * 4)) % 3) * 0.14})`
                      : 'scaleY(1)',
                  }}
                  className={`pointer-events-none flex-1 origin-bottom transition-transform duration-150 ${
                    isPassed
                      ? 'bg-amber-400'
                      : isPlaying
                        ? 'bg-amber-500/45'
                        : 'bg-stone-700'
                  }`}
                />
              );
            })}

            {hasPlayableTrack ? (
              <div
                aria-hidden="true"
                style={{left: `${progressPercent}%`}}
                className="pointer-events-none absolute top-0 bottom-0 w-0.5 -translate-x-1/2 bg-amber-200 shadow-[0_0_8px_rgba(251,191,36,0.85)]"
              />
            ) : null}

            {hoverScrubTime !== null && hasPlayableTrack ? (
              <div className="pointer-events-none absolute -top-5 right-0 bg-stone-900/95 px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-amber-300 border border-stone-700">
                Jump: {formatTime(hoverScrubTime)}
              </div>
            ) : null}
          </div>

          <div className="flex items-center gap-3">
            <span className="w-11 font-mono text-xs tabular-nums text-stone-300">
              {formatTime(currentTime)}
            </span>
            <input
              type="range"
              min={0}
              max={duration > 0 ? duration : 100}
              step={0.1}
              value={duration > 0 ? Math.min(duration, currentTime) : 0}
              disabled={!hasPlayableTrack}
              aria-label="Audio story timeline"
              style={{
                background: hasPlayableTrack
                  ? `linear-gradient(to right, #FBBF24 0%, #FBBF24 ${progressPercent}%, #44403C ${progressPercent}%, #44403C 100%)`
                  : '#292524',
              }}
              onPointerDown={() => {
                isScrubbingRef.current = true;
              }}
              onPointerUp={() => {
                isScrubbingRef.current = false;
              }}
              onChange={(e) => {
                const next = Number.parseFloat(e.target.value);
                seekToTime(next);
              }}
              className="h-2 flex-1 appearance-none rounded-none cursor-pointer accent-amber-400 disabled:cursor-default disabled:opacity-45"
            />
            <span className="w-11 text-right font-mono text-xs tabular-nums text-stone-300">
              {duration > 0
                ? formatTime(duration)
                : activeAnnouncement
                  ? activeAnnouncement.durationLabel
                  : story.durationLabel}
            </span>
          </div>
        </div>

        {/* Ambient Railway Soundscape Mixer */}
        <div className="mt-5 flex flex-col gap-4 border-t border-stone-800 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] uppercase tracking-wider text-stone-400">
              Ambient Bed:
            </span>
            {AMBIENT_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => handleAmbientChange(m.id)}
                className={`min-h-[38px] whitespace-nowrap px-2.5 py-1 text-xs transition-colors sm:min-h-[30px] ${
                  ambientMode === m.id
                    ? 'border border-amber-500/50 bg-amber-500/20 font-medium text-amber-300'
                    : 'border border-stone-700 text-stone-400 hover:border-stone-500 hover:text-stone-200'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-stone-400">
            <label className="flex items-center gap-2">
              <span className="font-mono text-[11px]">Voice</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={voiceVolume}
                onChange={(e) => {
                  const nextVol = Number.parseFloat(e.target.value);
                  setVoiceVolume(nextVol);
                  if (isUsingFallbackAudio && isPlaying) {
                    speakFallbackFromTime(
                      fallbackOffsetRef.current,
                      selectedVoice,
                      selectedEmotion,
                      playbackRate,
                      nextVol,
                    );
                  }
                }}
                aria-label="Voice volume"
                className="w-20 accent-amber-400 sm:w-16"
              />
            </label>
            <label className="flex items-center gap-2">
              <span className="font-mono text-[11px]">Ambience</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={ambientVolume}
                onChange={(e) =>
                  setAmbientVolume(Number.parseFloat(e.target.value))
                }
                aria-label="Ambient soundscape volume"
                className="w-20 accent-amber-400 sm:w-16"
              />
            </label>
          </div>
        </div>

        {errorMessage || translationError ? (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 border border-red-800/70 bg-red-950/60 px-3.5 py-2.5 text-xs text-red-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
            <span>{errorMessage ?? translationError}</span>
          </div>
        ) : null}
      </div>

      {/* Editorial Transcript & Verified Provenance Citation */}
      <div className="border-t border-[var(--border-subtle)] px-4 py-6 sm:px-8">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-xs uppercase tracking-widest text-[var(--text-muted)]">
          <span>
            {trackMode === 'welcome'
              ? `Guard's Welcome Announcement · ${activeLanguage}`
              : trackMode === 'farewell'
                ? `Terminus Farewell Announcement · ${activeLanguage}`
                : `Spoken Oral History Transcript · ${activeLanguage}`}
          </span>
          {hasPlayableTrack && transcriptParagraphs.length > 1 ? (
            <span className="text-[10px] tracking-wider">
              Click any paragraph to jump playback
            </span>
          ) : null}
        </div>

        <div className="font-prose max-w-2xl space-y-3 text-[15.5px] leading-[1.85] text-[var(--text-primary)]">
          {transcriptParagraphs.map((paragraph, idx) => {
            const isHighlighted = idx === activeParagraphIndex;
            return (
              <p
                key={idx}
                onClick={
                  hasPlayableTrack ? () => jumpToParagraph(idx) : undefined
                }
                className={`transition-colors ${
                  hasPlayableTrack
                    ? 'cursor-pointer hover:bg-[var(--bg-muted)]/60'
                    : ''
                } ${
                  isHighlighted
                    ? 'border-l-2 border-[var(--accent-secondary)] bg-[var(--bg-muted)]/75 pl-3 py-1'
                    : ''
                } ${
                  idx === 0 && !isDialogueActive
                    ? 'first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-serif first-letter:text-5xl first-letter:font-semibold first-letter:leading-none first-letter:text-[var(--accent-primary)]'
                    : ''
                }`}
              >
                {paragraph}
              </p>
            );
          })}
        </div>

        {trackMode === 'story' ? (
          <div className="mt-6 space-y-1.5 border-t border-[var(--border-subtle)] pt-4 text-xs leading-relaxed text-[var(--text-secondary)]">
            <div>
              <span className="font-mono font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                Archival Context:{' '}
              </span>
              {displayHistoricalNote}
            </div>
            <div>
              <span className="font-mono font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                Primary Source:{' '}
              </span>
              {story.sourceCitation}
            </div>
          </div>
        ) : null}

        {/* 88 km Journey Tour Stepper */}
        {onPrevStop || onNextStop ? (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
            {onPrevStop && prevStopLabel ? (
              <button
                type="button"
                onClick={onPrevStop}
                className="inline-flex min-h-[44px] items-center gap-2 border border-[var(--border-hairline)] bg-[var(--bg-muted)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] sm:min-h-[38px]"
              >
                <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
                <span>Downhill: {prevStopLabel}</span>
              </button>
            ) : (
              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                Plains Start · KM 0.0
              </span>
            )}

            {onNextStop && nextStopLabel ? (
              <button
                type="button"
                onClick={() => onNextStop(false)}
                className="inline-flex min-h-[44px] items-center gap-2 border border-[var(--border-hairline)] bg-[var(--bg-muted)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] sm:min-h-[38px]"
              >
                <span>Uphill: {nextStopLabel}</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => playAnnouncementTrack('farewell', false)}
                className="inline-flex min-h-[44px] items-center gap-2 border border-[var(--border-hairline)] bg-[var(--bg-muted)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-secondary)] sm:min-h-[38px]"
              >
                <Flag className="h-3.5 w-3.5 text-[var(--accent-secondary)]" />
                <span>Terminus Farewell · KM 87.4</span>
              </button>
            )}
          </div>
        ) : null}
      </div>
    </article>
  );
}
