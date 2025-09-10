export interface ApiConfiguration {
  id: string;
  name: string;
  provider: ApiProvider;
  model: string;
  apiKey: string;
  maxTokens?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ApiProvider {
  id: string;
  name: string;
  baseUrl: string;
  supportedModels: string[];
}

export interface MeetingContent {
  id: string;
  speechContent: string;
  speaker: string;
  voice: string;
  timestamp: Date;
  isVisible: boolean;
}

export interface MeetingSession {
  id: string;
  title: string;
  contents: MeetingContent[];
  createdAt: Date;
  updatedAt: Date;
  status: 'draft' | 'completed' | 'evaluated';
}

export interface VoiceOption {
  name: string;
  lang: string;
  voiceURI: string;
  localService: boolean;
  default: boolean;
}

export interface AudioPlayback {
  contentId: string;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
}

export interface EvaluationRequest {
  meetingContents: MeetingContent[];
  meetingMinutes: string;
  sessionId: string;
}

export interface EvaluationResponse {
  rating: number; // 1-5 stars
  comment: string;
  strengths: string[];
  improvements: string[];
  overall: string;
}

export interface AppState {
  apiConfigurations: ApiConfiguration[];
  currentSession: MeetingSession | null;
  audioPlayback: AudioPlayback | null;
  availableVoices: VoiceOption[];
  language: 'en' | 'ja';
}

export interface AiGenerationRequest {
  prompt: string;
  apiConfig: ApiConfiguration;
  availableVoices: string[];
}

export interface AiGenerationResponse {
  speechContent: string;
  speaker: string;
  voice: string;
}

export type Language = 'en' | 'ja';

export interface TranslationKeys {
  common: {
    save: string;
    cancel: string;
    delete: string;
    edit: string;
    loading: string;
    error: string;
    success: string;
  };
  header: {
    title: string;
    settings: string;
    newSession: string;
    language: string;
  };
  settings: {
    title: string;
    apiConfigurations: string;
    addConfiguration: string;
    provider: string;
    model: string;
    apiKey: string;
    name: string;
  };
  meeting: {
    title: string;
    generate: string;
    play: string;
    showText: string;
    hideText: string;
    evaluate: string;
    speaker: string;
    voice: string;
  };
  evaluation: {
    title: string;
    rating: string;
    comment: string;
    strengths: string;
    improvements: string;
    overall: string;
  };
}
