import { create } from 'zustand';
import { TDCore } from '@/engine/tdcore';
import { BattleState, Point, Card } from '@/types';

interface BattleStoreState {
  tdCore: TDCore | null;
  state: BattleState | null;
  selectedTowerId: string | null;
  hoveredCell: Point | null;
  levelId: string | null;
  isInitialized: boolean;

  initBattle: (levelId: string, unlockedCardIds: string[]) => void;
  cleanup: () => void;
  setSelectedTowerId: (id: string | null) => void;
  setHoveredCell: (cell: Point | null) => void;
  tick: (dt: number) => BattleState | null;
  placeTower: (towerId: string, gridPos: Point) => boolean;
  sellTower: (uid: string) => number;
  startWave: () => boolean;
  selectCard: (index: number) => boolean;
  skipCardSelection: () => boolean;
  setGameSpeed: (speed: number) => void;
  togglePause: () => boolean;
}

export const useBattleStore = create<BattleStoreState>((set, get) => ({
  tdCore: null,
  state: null,
  selectedTowerId: null,
  hoveredCell: null,
  levelId: null,
  isInitialized: false,

  initBattle: (levelId, unlockedCardIds) => {
    const core = new TDCore(levelId, unlockedCardIds);
    set({
      tdCore: core,
      state: core.getState(),
      levelId,
      selectedTowerId: null,
      hoveredCell: null,
      isInitialized: true,
    });
  },

  cleanup: () => {
    set({
      tdCore: null,
      state: null,
      selectedTowerId: null,
      hoveredCell: null,
      levelId: null,
      isInitialized: false,
    });
  },

  setSelectedTowerId: (id) => set({ selectedTowerId: id }),
  setHoveredCell: (cell) => set({ hoveredCell: cell }),

  tick: (dt) => {
    const { tdCore } = get();
    if (!tdCore) return null;
    const newState = tdCore.update(dt);
    set({ state: { ...newState } });
    return newState;
  },

  placeTower: (towerId, gridPos) => {
    const { tdCore } = get();
    if (!tdCore) return false;
    const result = tdCore.placeTower(towerId, gridPos);
    if (result) {
      set({ state: tdCore.getState(), selectedTowerId: null });
    }
    return result;
  },

  sellTower: (uid) => {
    const { tdCore } = get();
    if (!tdCore) return 0;
    const refund = tdCore.sellTower(uid);
    set({ state: tdCore.getState() });
    return refund;
  },

  startWave: () => {
    const { tdCore } = get();
    if (!tdCore) return false;
    const result = tdCore.startWave();
    if (result) {
      set({ state: tdCore.getState() });
    }
    return result;
  },

  selectCard: (index) => {
    const { tdCore } = get();
    if (!tdCore) return false;
    const result = tdCore.selectCard(index);
    if (result) {
      set({ state: tdCore.getState() });
    }
    return result;
  },

  skipCardSelection: () => {
    const { tdCore } = get();
    if (!tdCore) return false;
    const result = tdCore.skipCardSelection();
    if (result) {
      set({ state: tdCore.getState() });
    }
    return result;
  },

  setGameSpeed: (speed) => {
    const { tdCore } = get();
    if (!tdCore) return;
    tdCore.setGameSpeed(speed);
    set({ state: tdCore.getState() });
  },

  togglePause: () => {
    const { tdCore } = get();
    if (!tdCore) return false;
    const isPaused = tdCore.togglePause();
    set({ state: tdCore.getState() });
    return isPaused;
  },
}));
