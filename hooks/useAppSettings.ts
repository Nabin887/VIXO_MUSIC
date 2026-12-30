import { useEffect, useSyncExternalStore } from 'react';
import { ViewType } from '../App';

export interface AppSettings {
  theme: 'dark' | 'light' | 'night';
  accent: 'emerald' | 'cyan';
  audioQuality: 'Basic (24kbps)' | 'Standard (96kbps)' | 'High (160kbps)' | 'Ultra (320kbps)';
  crossfade: number;
  normalizeVolume: boolean;
  automix: boolean;
  dataSaver: boolean;
  listeningActivity: boolean;
  showArtistHistory: boolean;
  showVisualizer: boolean;
  compactMode: boolean;
  reducedMotion: boolean;
  startPage: ViewType;
  cacheSize: string;
}

const SETTINGS_KEY = 'ruby_app_settings';

const defaultSettings: AppSettings = {
  theme: 'dark',
  accent: 'emerald',
  audioQuality: 'High (160kbps)',
  crossfade: 6,
  normalizeVolume: true,
  automix: true,
  dataSaver: false,
  listeningActivity: true,
  showArtistHistory: true,
  showVisualizer: true,
  compactMode: false,
  reducedMotion: false,
  startPage: 'home',
  cacheSize: '1.2 GB',
};

let currentSettings: AppSettings = defaultSettings;
const listeners = new Set<() => void>();

const isBrowser = () => typeof window !== 'undefined';

const readSettings = (): AppSettings => {
  if (!isBrowser()) return defaultSettings;

  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return defaultSettings;
    return { ...defaultSettings, ...JSON.parse(raw) };
  } catch {
    return defaultSettings;
  }
};

const applySettingsToDocument = (settings: AppSettings) => {
  if (typeof document === 'undefined') return;

  const root = document.documentElement;
  const body = document.body;
  const accent = settings.accent === 'cyan'
    ? { primary: '#6de7f7', glow: 'rgba(109,231,247,0.35)', soft: '#103347' }
    : { primary: '#1ce08a', glow: 'rgba(28,224,138,0.35)', soft: '#113324' };
  const theme =
    settings.theme === 'light'
      ? { bg: '#f4f7fb', panel: '#ffffff', card: '#eef3f9', border: '#d2deeb' }
      : settings.theme === 'night'
        ? { bg: '#020712', panel: '#121d2c', card: '#182436', border: '#26344c' }
        : { bg: '#040b17', panel: '#161f30', card: '#1b2639', border: '#2a3750' };

  root.dataset.theme = settings.theme === 'light' ? 'light' : 'dark';
  root.style.setProperty('--ruby-accent', accent.primary);
  root.style.setProperty('--ruby-accent-glow', accent.glow);
  root.style.setProperty('--ruby-accent-soft', accent.soft);
  root.style.setProperty('--ruby-bg', theme.bg);
  root.style.setProperty('--ruby-panel', theme.panel);
  root.style.setProperty('--ruby-card', theme.card);
  root.style.setProperty('--ruby-border', theme.border);

  body.style.backgroundColor = theme.bg;
  body.style.color = settings.theme === 'light' ? '#0f172a' : '#ffffff';
  body.classList.toggle('ruby-light', settings.theme === 'light');
  body.classList.toggle('ruby-compact', settings.compactMode);
  body.classList.toggle('ruby-reduced-motion', settings.reducedMotion);
};

const emitChange = () => {
  listeners.forEach((listener) => listener());
};

const persistSettings = (settings: AppSettings) => {
  currentSettings = settings;
  if (isBrowser()) {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    applySettingsToDocument(settings);
  }
  emitChange();
};

export const updateAppSettings = (patch: Partial<AppSettings>) => {
  persistSettings({ ...currentSettings, ...patch });
};

export const resetAppSettings = () => {
  persistSettings(defaultSettings);
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);

  const onStorage = (event: StorageEvent) => {
    if (event.key && event.key !== SETTINGS_KEY) return;
    currentSettings = readSettings();
    applySettingsToDocument(currentSettings);
    emitChange();
  };

  if (isBrowser()) {
    window.addEventListener('storage', onStorage);
  }

  return () => {
    listeners.delete(listener);
    if (isBrowser()) {
      window.removeEventListener('storage', onStorage);
    }
  };
};

const getSnapshot = () => currentSettings;

currentSettings = readSettings();
applySettingsToDocument(currentSettings);

export const useAppSettings = () => {
  const settings = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  useEffect(() => {
    applySettingsToDocument(settings);
  }, [settings]);

  return {
    settings,
    updateSettings: updateAppSettings,
    resetSettings: resetAppSettings,
  };
};

export { defaultSettings };
