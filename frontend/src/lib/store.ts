/**
 * Zustand stores backed by localStorage.
 *
 * 4 stores → 4 distinct localStorage keys, per HANDOFF.md:
 *   useHistoryStore     → signbridge:history
 *   useFavoritesStore   → signbridge:favorites
 *   useSettingsStore    → signbridge:settings
 *   useOnboardingStore  → signbridge:onboarded
 */
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { AuthUser } from './auth';

// ---------- Types ----------

export type SavedTranslation = {
  id: string;
  ts: number; // epoch ms
  direction: 'sign-to-text' | 'speech-to-sign';
  source: string;
  result: string;
  /** Top-1 confidence 0–1 (Flow A only). */
  confidence?: number;
  /** Backend latency in seconds for this translation. */
  durationSec?: number;
};

export type CameraQuality = '480p' | '720p' | '1080p';
export type MaxRecordSec = 3 | 5 | 10;
export type VoiceVariant = 'Nữ Bắc' | 'Nam Bắc' | 'Nữ Nam';

export type UserSettings = {
  // Camera
  cameraId: string | null;
  cameraLabel: string;
  cameraQuality: CameraQuality;
  mirrorCamera: boolean;
  autoFocusCamera: boolean;
  showLandmarks: boolean;
  // Recognition
  /** Top-K confidence threshold, 0–1. */
  threshold: number;
  maxRecordSec: MaxRecordSec;
  showTop3: boolean;
  autoPlayTts: boolean;
  // Mic & TTS
  micId: string | null;
  micLabel: string;
  noiseSuppression: boolean;
  /** TTS voice id — hardcoded vi-VN-HoaiMyNeural per PROJECT_SPEC; UI variant below is display-only for now. */
  voice: string;
  voiceVariant: VoiceVariant;
  /** TTS speed, 0–100 (50 = normal). */
  ttsSpeed: number;
};

const DEFAULT_SETTINGS: UserSettings = {
  cameraId: null,
  cameraLabel: 'FaceTime HD Camera (1080p)',
  cameraQuality: '720p',
  mirrorCamera: true,
  autoFocusCamera: true,
  showLandmarks: false,
  threshold: 0.7,
  maxRecordSec: 5,
  showTop3: true,
  autoPlayTts: true,
  micId: null,
  micLabel: 'MacBook Pro Microphone',
  noiseSuppression: true,
  voice: 'vi-VN-HoaiMyNeural',
  voiceVariant: 'Nữ Bắc',
  ttsSpeed: 50,
};

// ---------- History ----------

type HistoryState = {
  items: SavedTranslation[];
  add: (entry: Omit<SavedTranslation, 'id' | 'ts'>) => void;
  remove: (id: string) => void;
  clear: () => void;
};

export const useHistoryStore = create<HistoryState>()(
  persist(
    (set) => ({
      items: [],
      add: (entry) =>
        set((s) => ({
          items: [
            { ...entry, id: crypto.randomUUID(), ts: Date.now() },
            ...s.items,
          ].slice(0, 200),
        })),
      remove: (id) => set((s) => ({ items: s.items.filter((x) => x.id !== id) })),
      clear: () => set({ items: [] }),
    }),
    { name: 'signbridge:history', storage: createJSONStorage(() => localStorage) }
  )
);

// ---------- Favorites ----------

type FavoritesState = {
  glosses: string[];
  toggle: (gloss: string) => void;
  has: (gloss: string) => boolean;
};

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      glosses: [],
      toggle: (gloss) =>
        set((s) => ({
          glosses: s.glosses.includes(gloss)
            ? s.glosses.filter((g) => g !== gloss)
            : [gloss, ...s.glosses],
        })),
      has: (gloss) => get().glosses.includes(gloss),
    }),
    { name: 'signbridge:favorites', storage: createJSONStorage(() => localStorage) }
  )
);

// ---------- Settings ----------

type SettingsState = {
  settings: UserSettings;
  update: (patch: Partial<UserSettings>) => void;
  reset: () => void;
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      settings: DEFAULT_SETTINGS,
      update: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
      reset: () => set({ settings: DEFAULT_SETTINGS }),
    }),
    { name: 'signbridge:settings', storage: createJSONStorage(() => localStorage) }
  )
);

// ---------- Onboarding ----------

type OnboardingState = {
  onboarded: boolean;
  setOnboarded: (v: boolean) => void;
};

export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set) => ({
      onboarded: false,
      setOnboarded: (v) => set({ onboarded: v }),
    }),
    { name: 'signbridge:onboarded', storage: createJSONStorage(() => localStorage) }
  )
);

// ---------- Auth ----------

type AuthState = {
  token: string | null;
  user: AuthUser | null;
  /** Store credentials after a successful login/register. */
  setAuth: (token: string, user: AuthUser) => void;
  /** Clear local session (the backend /auth/logout is stateless). */
  logout: () => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      setAuth: (token, user) => set({ token, user }),
      logout: () => set({ token: null, user: null }),
    }),
    { name: 'signbridge:auth', storage: createJSONStorage(() => localStorage) }
  )
);
