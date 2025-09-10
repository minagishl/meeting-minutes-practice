import { createContext } from 'preact';
import type { ComponentChildren } from 'preact';
import { useContext, useState, useEffect } from 'preact/hooks';
import type {
  AppState,
  ApiConfiguration,
  MeetingSession,
  MeetingContent,
  AudioPlayback,
  Language,
} from '../types';
import { localStorageService } from '../services/localStorage';
import { i18n } from '../i18n';

interface AppContextValue extends AppState {
  // API Configuration actions
  addApiConfiguration: (config: ApiConfiguration) => void;
  removeApiConfiguration: (configId: string) => void;
  updateApiConfiguration: (config: ApiConfiguration) => void;

  // Meeting Session actions
  createNewSession: () => void;
  updateCurrentSession: (session: MeetingSession) => void;
  addContentToSession: (content: MeetingContent) => void;
  toggleContentVisibility: (contentId: string) => void;

  // Audio actions
  setAudioPlayback: (playback: AudioPlayback | null) => void;

  // Language actions
  setLanguage: (language: Language) => void;

  // Voice actions
  loadAvailableVoices: () => void;
}

const defaultState: AppState = {
  apiConfigurations: [],
  currentSession: null,
  audioPlayback: null,
  availableVoices: [],
  language: 'en',
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ComponentChildren }) {
  const [state, setState] = useState<AppState>(defaultState);

  // Initialize app state from localStorage
  useEffect(() => {
    const apiConfigurations = localStorageService.getApiConfigurations();
    const currentSession = localStorageService.getCurrentSession();
    const language = localStorageService.getLanguage();

    i18n.setLanguage(language);

    setState((prev) => ({
      ...prev,
      apiConfigurations,
      currentSession,
      language,
    }));

    loadAvailableVoices();
  }, []);

  // API Configuration actions
  const addApiConfiguration = (config: ApiConfiguration) => {
    localStorageService.addApiConfiguration(config);
    setState((prev) => ({
      ...prev,
      apiConfigurations: [
        ...prev.apiConfigurations.filter((c) => c.id !== config.id),
        config,
      ],
    }));
  };

  const removeApiConfiguration = (configId: string) => {
    localStorageService.removeApiConfiguration(configId);
    setState((prev) => ({
      ...prev,
      apiConfigurations: prev.apiConfigurations.filter(
        (c) => c.id !== configId
      ),
    }));
  };

  const updateApiConfiguration = (config: ApiConfiguration) => {
    addApiConfiguration(config);
  };

  // Meeting Session actions
  const createNewSession = () => {
    const newSession: MeetingSession = {
      id: crypto.randomUUID(),
      title: `Session ${new Date().toLocaleString()}`,
      contents: [],
      createdAt: new Date(),
      updatedAt: new Date(),
      status: 'draft',
    };

    localStorageService.setCurrentSession(newSession);
    localStorageService.saveMeetingSession(newSession);

    setState((prev) => ({
      ...prev,
      currentSession: newSession,
    }));
  };

  const updateCurrentSession = (session: MeetingSession) => {
    localStorageService.setCurrentSession(session);
    localStorageService.saveMeetingSession(session);

    setState((prev) => ({
      ...prev,
      currentSession: session,
    }));
  };

  const addContentToSession = (content: MeetingContent) => {
    if (!state.currentSession) return;

    const updatedSession: MeetingSession = {
      ...state.currentSession,
      contents: [...state.currentSession.contents, content],
      updatedAt: new Date(),
    };

    updateCurrentSession(updatedSession);
  };

  const toggleContentVisibility = (contentId: string) => {
    if (!state.currentSession) return;

    const updatedSession: MeetingSession = {
      ...state.currentSession,
      contents: state.currentSession.contents.map((content) =>
        content.id === contentId
          ? { ...content, isVisible: !content.isVisible }
          : content
      ),
      updatedAt: new Date(),
    };

    updateCurrentSession(updatedSession);
  };

  // Audio actions
  const setAudioPlayback = (playback: AudioPlayback | null) => {
    setState((prev) => ({
      ...prev,
      audioPlayback: playback,
    }));
  };

  // Language actions
  const setLanguage = (language: Language) => {
    localStorageService.setLanguage(language);
    i18n.setLanguage(language);

    setState((prev) => ({
      ...prev,
      language,
    }));
  };

  // Voice actions
  const loadAvailableVoices = () => {
    if ('speechSynthesis' in window) {
      const voices = speechSynthesis.getVoices().map((voice) => ({
        name: voice.name,
        lang: voice.lang,
        voiceURI: voice.voiceURI,
        localService: voice.localService,
        default: voice.default,
      }));

      setState((prev) => ({
        ...prev,
        availableVoices: voices,
      }));
    }
  };

  // Load voices when available (some browsers need this)
  useEffect(() => {
    if ('speechSynthesis' in window) {
      speechSynthesis.addEventListener('voiceschanged', loadAvailableVoices);
      return () => {
        speechSynthesis.removeEventListener(
          'voiceschanged',
          loadAvailableVoices
        );
      };
    }
  }, []);

  const contextValue: AppContextValue = {
    ...state,
    addApiConfiguration,
    removeApiConfiguration,
    updateApiConfiguration,
    createNewSession,
    updateCurrentSession,
    addContentToSession,
    toggleContentVisibility,
    setAudioPlayback,
    setLanguage,
    loadAvailableVoices,
  };

  return (
    <AppContext.Provider value={contextValue}>{children}</AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
