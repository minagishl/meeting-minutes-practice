import type { ApiConfiguration, MeetingSession, Language } from '../types';

const STORAGE_KEYS = {
  API_CONFIGURATIONS: 'meeting-minutes-api-configs',
  MEETING_SESSIONS: 'meeting-minutes-sessions',
  LANGUAGE: 'meeting-minutes-language',
  CURRENT_SESSION: 'meeting-minutes-current-session',
};

export class LocalStorageService {
  // API Configurations
  getApiConfigurations(): ApiConfiguration[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.API_CONFIGURATIONS);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Error loading API configurations:', error);
      return [];
    }
  }

  saveApiConfigurations(configurations: ApiConfiguration[]): void {
    try {
      localStorage.setItem(
        STORAGE_KEYS.API_CONFIGURATIONS,
        JSON.stringify(configurations)
      );
    } catch (error) {
      console.error('Error saving API configurations:', error);
    }
  }

  addApiConfiguration(config: ApiConfiguration): void {
    const configs = this.getApiConfigurations();
    const existingIndex = configs.findIndex((c) => c.id === config.id);

    if (existingIndex >= 0) {
      configs[existingIndex] = config;
    } else {
      configs.push(config);
    }

    this.saveApiConfigurations(configs);
  }

  removeApiConfiguration(configId: string): void {
    const configs = this.getApiConfigurations();
    const filtered = configs.filter((c) => c.id !== configId);
    this.saveApiConfigurations(filtered);
  }

  // Meeting Sessions
  getMeetingSessions(): MeetingSession[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.MEETING_SESSIONS);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Error loading meeting sessions:', error);
      return [];
    }
  }

  saveMeetingSessions(sessions: MeetingSession[]): void {
    try {
      localStorage.setItem(
        STORAGE_KEYS.MEETING_SESSIONS,
        JSON.stringify(sessions)
      );
    } catch (error) {
      console.error('Error saving meeting sessions:', error);
    }
  }

  saveMeetingSession(session: MeetingSession): void {
    const sessions = this.getMeetingSessions();
    const existingIndex = sessions.findIndex((s) => s.id === session.id);

    if (existingIndex >= 0) {
      sessions[existingIndex] = session;
    } else {
      sessions.push(session);
    }

    this.saveMeetingSessions(sessions);
  }

  getCurrentSession(): MeetingSession | null {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.CURRENT_SESSION);
      return stored ? JSON.parse(stored) : null;
    } catch (error) {
      console.error('Error loading current session:', error);
      return null;
    }
  }

  setCurrentSession(session: MeetingSession | null): void {
    try {
      if (session) {
        localStorage.setItem(
          STORAGE_KEYS.CURRENT_SESSION,
          JSON.stringify(session)
        );
      } else {
        localStorage.removeItem(STORAGE_KEYS.CURRENT_SESSION);
      }
    } catch (error) {
      console.error('Error saving current session:', error);
    }
  }

  // Language
  getLanguage(): Language {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.LANGUAGE) as Language;
      return stored && (stored === 'en' || stored === 'ja') ? stored : 'en';
    } catch (error) {
      console.error('Error loading language:', error);
      return 'en';
    }
  }

  setLanguage(language: Language): void {
    try {
      localStorage.setItem(STORAGE_KEYS.LANGUAGE, language);
    } catch (error) {
      console.error('Error saving language:', error);
    }
  }

  // Clear all data
  clearAll(): void {
    Object.values(STORAGE_KEYS).forEach((key) => {
      localStorage.removeItem(key);
    });
  }
}

export const localStorageService = new LocalStorageService();
