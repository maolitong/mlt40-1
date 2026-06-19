import { create } from 'zustand';
import { MetaProgress } from '@/types';
import { TOWERS, CARDS } from '@/data';

const STORAGE_KEY = 'td_card_meta_save';

const defaultProgress: MetaProgress = {
  unlockedTowers: TOWERS.filter((t) => t.unlocked).map((t) => t.id),
  unlockedCards: CARDS.filter((c) => c.rarity === 'common').map((c) => c.id),
  completedLevels: [],
  highestWaveReached: {},
  totalGoldEarned: 0,
  totalKills: 0,
  permanentModifiers: [],
};

function loadFromStorage(): MetaProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...defaultProgress, ...parsed };
    }
  } catch (e) {
    console.warn('Failed to load meta progress from storage');
  }
  return { ...defaultProgress };
}

function saveToStorage(progress: MetaProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch (e) {
    console.warn('Failed to save meta progress to storage');
  }
}

interface MetaState {
  progress: MetaProgress;
  isTowerUnlocked: (towerId: string) => boolean;
  isCardUnlocked: (cardId: string) => boolean;
  isLevelCompleted: (levelId: string) => boolean;
  unlockTower: (towerId: string) => void;
  unlockCard: (cardId: string) => void;
  completeLevel: (levelId: string, waveReached: number, goldEarned: number, kills: number) => void;
  resetProgress: () => void;
  exportProgress: () => string;
  importProgress: (json: string) => boolean;
}

export const useMetaStore = create<MetaState>((set, get) => ({
  progress: loadFromStorage(),

  isTowerUnlocked: (towerId) => get().progress.unlockedTowers.includes(towerId),
  isCardUnlocked: (cardId) => get().progress.unlockedCards.includes(cardId),
  isLevelCompleted: (levelId) => get().progress.completedLevels.includes(levelId),

  unlockTower: (towerId) => {
    const { progress } = get();
    if (progress.unlockedTowers.includes(towerId)) return;
    const updated = {
      ...progress,
      unlockedTowers: [...progress.unlockedTowers, towerId],
    };
    set({ progress: updated });
    saveToStorage(updated);
  },

  unlockCard: (cardId) => {
    const { progress } = get();
    if (progress.unlockedCards.includes(cardId)) return;
    const updated = {
      ...progress,
      unlockedCards: [...progress.unlockedCards, cardId],
    };
    set({ progress: updated });
    saveToStorage(updated);
  },

  completeLevel: (levelId, waveReached, goldEarned, kills) => {
    const { progress } = get();
    const prevWave = progress.highestWaveReached[levelId] ?? 0;
    const updated: MetaProgress = {
      ...progress,
      completedLevels: progress.completedLevels.includes(levelId)
        ? progress.completedLevels
        : [...progress.completedLevels, levelId],
      highestWaveReached: {
        ...progress.highestWaveReached,
        [levelId]: Math.max(prevWave, waveReached),
      },
      totalGoldEarned: progress.totalGoldEarned + goldEarned,
      totalKills: progress.totalKills + kills,
    };
    set({ progress: updated });
    saveToStorage(updated);
  },

  resetProgress: () => {
    const fresh = { ...defaultProgress };
    set({ progress: fresh });
    saveToStorage(fresh);
  },

  exportProgress: () => {
    return JSON.stringify(get().progress, null, 2);
  },

  importProgress: (json) => {
    try {
      const parsed = JSON.parse(json) as MetaProgress;
      set({ progress: parsed });
      saveToStorage(parsed);
      return true;
    } catch {
      return false;
    }
  },
}));
