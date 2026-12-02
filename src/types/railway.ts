export type StoryCategory = 'People' | 'Places' | 'History';

export type NarratorPerspective =
  | 'Railway Worker'
  | 'Local Resident'
  | 'Archivist';

export type VoiceOption = 'Charon' | 'Kore' | 'Fenrir' | 'Puck' | 'Zephyr';

export type StoryLanguage =
  | 'English'
  | 'Nepali'
  | 'Bengali'
  | 'Hindi'
  | 'Tibetan'
  | 'Lepcha';

export type EmotionMood = 'nostalgic' | 'dramatic' | 'fireside' | 'joyful';

export type AcousticProfile = 'clear' | 'echo' | 'gramophone';

export type ThemeId = 'parchment' | 'heritage' | 'mist' | 'night';

export type RideAnnouncementId = 'welcome' | 'farewell';

export type FactCheckVerdict =
  | 'Verified'
  | 'Partially Accurate'
  | 'Needs Context'
  | 'Inaccurate';

export interface FactCheckSource {
  title: string;
  uri: string;
}

export interface FactCheckResult {
  verdict: FactCheckVerdict;
  verdictLabel: string;
  summary: string;
  explanation: string;
  correctedFact: string;
  sources: FactCheckSource[];
  searchQueries?: string[];
}

export type TicketClass =
  | 'First Class Observation'
  | 'Heritage Steam Coach'
  | 'Ghum Festival Pass';

export type TicketCardStyle = 'edmondson' | 'heritage-red' | 'slate-mist';

export interface StationStampRecord {
  stationId: string;
  stampedAt: string;
  method: 'visited' | 'listened' | 'qr' | 'manual';
}

export interface CustomTicketConfig {
  passengerName: string;
  originStationId: string;
  destinationStationId: string;
  travelClass: TicketClass;
  journeyDate: string;
  cardStyle: TicketCardStyle;
  keepsakeNote: string;
  serialNumber: string;
}

export interface StationStop {
  id: string;
  slug: string;
  name: string;
  localScript: string;
  kmMarker: number;
  elevationMeters: number;
  yearOpened: number;
  coordinates: string;
  plaqueTagline: string;
  summary: string;
  featuredStoryId: string;
  imagePath?: string;
  imageCaption?: string;
}

export interface DialogueLine {
  speaker: string;
  line: string;
  style: string;
}

export interface LocalizedStoryFields {
  title: string;
  subtitle: string;
  narratorRole: string;
  transcript: string;
  historicalNote: string;
}

export interface RailwayStory {
  id: string;
  accessionCode: string;
  stationId: string;
  stationName: string;
  elevationMeters: number;
  title: string;
  subtitle: string;
  narratorName: string;
  narratorRole: string;
  perspective: NarratorPerspective;
  category: StoryCategory;
  language: StoryLanguage;
  durationLabel: string;
  voiceName: VoiceOption;
  voiceStyle: string;
  transcript: string;
  historicalNote: string;
  sourceCitation: string;
  imagePath?: string;
  imageCaption?: string;
  dialogueLines?: DialogueLine[];
  translations?: Partial<Record<StoryLanguage, LocalizedStoryFields>>;
  isGenerated?: boolean;
}

export interface ArchivalSource {
  id: string;
  refCode: string;
  title: string;
  authorOrInstitution: string;
  year: string;
  summary: string;
  url?: string;
}
