import { create } from 'zustand';
import { LevelData, WaveData, Point, EnemySpawnConfig } from '@/types';
import { LEVELS } from '@/data';

type EditorTab = 'path' | 'waves' | 'rewards' | 'json';

interface EditorState {
  level: LevelData;
  activeTab: EditorTab;
  isDirty: boolean;

  setActiveTab: (tab: EditorTab) => void;
  loadLevel: (level: LevelData) => void;
  createNewLevel: () => void;

  setLevelName: (name: string) => void;
  setLevelDescription: (desc: string) => void;
  setGridSize: (cols: number, rows: number, cellSize: number) => void;
  setStartGold: (gold: number) => void;
  setStartLives: (lives: number) => void;
  setIsElite: (v: boolean) => void;
  setIsBoss: (v: boolean) => void;

  addPathPoint: (point: Point, index?: number) => void;
  updatePathPoint: (index: number, point: Point) => void;
  removePathPoint: (index: number) => void;
  clearPath: () => void;

  addWave: () => void;
  updateWave: (index: number, wave: Partial<WaveData>) => void;
  removeWave: (index: number) => void;
  addEnemySpawn: (waveIndex: number, spawn: EnemySpawnConfig) => void;
  updateEnemySpawn: (waveIndex: number, spawnIndex: number, spawn: Partial<EnemySpawnConfig>) => void;
  removeEnemySpawn: (waveIndex: number, spawnIndex: number) => void;

  addRewardTower: (towerId: string) => void;
  removeRewardTower: (towerId: string) => void;
  addRewardCard: (cardId: string) => void;
  removeRewardCard: (cardId: string) => void;

  exportJson: () => string;
  importJson: (json: string) => boolean;
  loadPresetLevel: (index: number) => void;
}

function createEmptyLevel(): LevelData {
  return {
    id: `custom_${Date.now()}`,
    name: '自定义关卡',
    description: '',
    gridSize: { cols: 16, rows: 10, cellSize: 48 },
    path: [
      { x: 0, y: 5 },
      { x: 16, y: 5 },
    ],
    startGold: 200,
    startLives: 20,
    waves: [],
    rewards: {},
  };
}

export const useEditorStore = create<EditorState>((set, get) => ({
  level: createEmptyLevel(),
  activeTab: 'path',
  isDirty: false,

  setActiveTab: (tab) => set({ activeTab: tab }),

  loadLevel: (level) => set({ level: { ...level }, isDirty: false }),

  createNewLevel: () => set({ level: createEmptyLevel(), isDirty: false }),

  setLevelName: (name) =>
    set((s) => ({ level: { ...s.level, name }, isDirty: true })),

  setLevelDescription: (desc) =>
    set((s) => ({ level: { ...s.level, description: desc }, isDirty: true })),

  setGridSize: (cols, rows, cellSize) =>
    set((s) => ({
      level: { ...s.level, gridSize: { cols, rows, cellSize } },
      isDirty: true,
    })),

  setStartGold: (gold) =>
    set((s) => ({ level: { ...s.level, startGold: gold }, isDirty: true })),

  setStartLives: (lives) =>
    set((s) => ({ level: { ...s.level, startLives: lives }, isDirty: true })),

  setIsElite: (v) =>
    set((s) => ({ level: { ...s.level, isElite: v }, isDirty: true })),

  setIsBoss: (v) =>
    set((s) => ({ level: { ...s.level, isBoss: v }, isDirty: true })),

  addPathPoint: (point, index) =>
    set((s) => {
      const path = [...s.level.path];
      if (index !== undefined) {
        path.splice(index, 0, point);
      } else {
        path.push(point);
      }
      return { level: { ...s.level, path }, isDirty: true };
    }),

  updatePathPoint: (index, point) =>
    set((s) => {
      const path = [...s.level.path];
      path[index] = point;
      return { level: { ...s.level, path }, isDirty: true };
    }),

  removePathPoint: (index) =>
    set((s) => {
      const path = s.level.path.filter((_, i) => i !== index);
      return { level: { ...s.level, path }, isDirty: true };
    }),

  clearPath: () =>
    set((s) => ({ level: { ...s.level, path: [] }, isDirty: true })),

  addWave: () =>
    set((s) => {
      const waves = [
        ...s.level.waves,
        {
          waveNumber: s.level.waves.length + 1,
          enemies: [],
        },
      ];
      return { level: { ...s.level, waves }, isDirty: true };
    }),

  updateWave: (index, wave) =>
    set((s) => {
      const waves = [...s.level.waves];
      waves[index] = { ...waves[index], ...wave };
      return { level: { ...s.level, waves }, isDirty: true };
    }),

  removeWave: (index) =>
    set((s) => {
      const waves = s.level.waves
        .filter((_, i) => i !== index)
        .map((w, i) => ({ ...w, waveNumber: i + 1 }));
      return { level: { ...s.level, waves }, isDirty: true };
    }),

  addEnemySpawn: (waveIndex, spawn) =>
    set((s) => {
      const waves = [...s.level.waves];
      waves[waveIndex] = {
        ...waves[waveIndex],
        enemies: [...waves[waveIndex].enemies, spawn],
      };
      return { level: { ...s.level, waves }, isDirty: true };
    }),

  updateEnemySpawn: (waveIndex, spawnIndex, spawn) =>
    set((s) => {
      const waves = [...s.level.waves];
      const enemies = [...waves[waveIndex].enemies];
      enemies[spawnIndex] = { ...enemies[spawnIndex], ...spawn };
      waves[waveIndex] = { ...waves[waveIndex], enemies };
      return { level: { ...s.level, waves }, isDirty: true };
    }),

  removeEnemySpawn: (waveIndex, spawnIndex) =>
    set((s) => {
      const waves = [...s.level.waves];
      const enemies = waves[waveIndex].enemies.filter((_, i) => i !== spawnIndex);
      waves[waveIndex] = { ...waves[waveIndex], enemies };
      return { level: { ...s.level, waves }, isDirty: true };
    }),

  addRewardTower: (towerId) =>
    set((s) => {
      const existing = s.level.rewards.unlockTowers ?? [];
      if (existing.includes(towerId)) return s;
      return {
        level: {
          ...s.level,
          rewards: {
            ...s.level.rewards,
            unlockTowers: [...existing, towerId],
          },
        },
        isDirty: true,
      };
    }),

  removeRewardTower: (towerId) =>
    set((s) => ({
      level: {
        ...s.level,
        rewards: {
          ...s.level.rewards,
          unlockTowers: (s.level.rewards.unlockTowers ?? []).filter((t) => t !== towerId),
        },
      },
      isDirty: true,
    })),

  addRewardCard: (cardId) =>
    set((s) => {
      const existing = s.level.rewards.unlockCards ?? [];
      if (existing.includes(cardId)) return s;
      return {
        level: {
          ...s.level,
          rewards: {
            ...s.level.rewards,
            unlockCards: [...existing, cardId],
          },
        },
        isDirty: true,
      };
    }),

  removeRewardCard: (cardId) =>
    set((s) => ({
      level: {
        ...s.level,
        rewards: {
          ...s.level.rewards,
          unlockCards: (s.level.rewards.unlockCards ?? []).filter((c) => c !== cardId),
        },
      },
      isDirty: true,
    })),

  exportJson: () => JSON.stringify(get().level, null, 2),

  importJson: (json) => {
    try {
      const parsed = JSON.parse(json) as LevelData;
      if (!parsed.id || !parsed.path || !parsed.waves) return false;
      set({ level: parsed, isDirty: false });
      return true;
    } catch {
      return false;
    }
  },

  loadPresetLevel: (index) => {
    if (index >= 0 && index < LEVELS.length) {
      set({ level: { ...LEVELS[index] }, isDirty: false });
    }
  },
}));
