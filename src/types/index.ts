export interface Point {
  x: number;
  y: number;
}

export type TargetType =
  | 'global'
  | 'all_towers'
  | 'tower_type'
  | 'tower_instance'
  | 'enemy'
  | 'single_shot';

export type ModifierOp =
  | 'add'
  | 'multiply'
  | 'set'
  | 'add_flag'
  | 'remove_flag'
  | 'spawn'
  | 'heal'
  | 'damage';

export type ModifierDuration = 'permanent' | 'wave' | 'single_shot' | number;

export interface Modifier {
  id: string;
  target: TargetType;
  towerId?: string;
  stat?: keyof TowerStats | keyof EnemyStats | 'startGold' | 'startLives' | 'goldPerKill';
  op: ModifierOp;
  amount: number;
  duration?: ModifierDuration;
  flags?: string[];
  sourceCardId: string;
  remainingWaves?: number;
  appliedAtWave?: number;
}

export type ConditionType = 'on_place' | 'on_kill' | 'on_wave_start' | 'on_damage' | 'instant';

export interface CardEffect {
  modifiers: Modifier[];
  condition?: {
    type: ConditionType;
    filter?: string;
  };
}

export type CardCategory = 'tower_buff' | 'global_rule' | 'instant_skill';
export type CardRarity = 'common' | 'rare' | 'epic';

export interface Card {
  id: string;
  name: string;
  description: string;
  rarity: CardRarity;
  category: CardCategory;
  effect: CardEffect;
  icon: string;
}

export interface TowerStats {
  damage: number;
  range: number;
  fireRate: number;
  projectileSpeed: number;
  splashRadius?: number;
  slowFactor?: number;
  armorPierce?: number;
}

export type TowerShape = 'circle' | 'square' | 'triangle' | 'diamond';

export interface TowerData {
  id: string;
  name: string;
  cost: number;
  description: string;
  stats: TowerStats;
  color: string;
  shape: TowerShape;
  unlocked: boolean;
}

export interface EnemyStats {
  hp: number;
  speed: number;
  armor: number;
  reward: number;
}

export interface EnemyData {
  id: string;
  name: string;
  stats: EnemyStats;
  isElite?: boolean;
  isBoss?: boolean;
  color: string;
  size: number;
}

export interface EnemySpawnConfig {
  type: string;
  count: number;
  interval: number;
  delay?: number;
}

export interface WaveData {
  waveNumber: number;
  enemies: EnemySpawnConfig[];
  isEliteWave?: boolean;
  isBossWave?: boolean;
}

export interface LevelData {
  id: string;
  name: string;
  description: string;
  gridSize: { cols: number; rows: number; cellSize: number };
  path: Point[];
  startGold: number;
  startLives: number;
  waves: WaveData[];
  rewards: {
    unlockTowers?: string[];
    unlockCards?: string[];
  };
  isElite?: boolean;
  isBoss?: boolean;
}

export interface TowerInstance {
  uid: string;
  towerId: string;
  position: Point;
  gridPos: Point;
  level: number;
  baseStats: TowerStats;
  modifiers: Modifier[];
  cooldown: number;
  targetUid: string | null;
  angle: number;
}

export interface EnemyInstance {
  uid: string;
  enemyId: string;
  position: Point;
  pathIndex: number;
  pathProgress: number;
  hp: number;
  maxHp: number;
  baseStats: EnemyStats;
  modifiers: Modifier[];
  isDead: boolean;
  slowTimer: number;
  slowAmount: number;
}

export interface Projectile {
  uid: string;
  position: Point;
  targetUid: string;
  targetPos: Point;
  damage: number;
  speed: number;
  splashRadius?: number;
  slowFactor?: number;
  color: string;
  fromTowerUid: string;
  armorPierce?: number;
}

export interface FloatingText {
  id: string;
  text: string;
  position: Point;
  color: string;
  createdAt: number;
  duration: number;
}

export interface Particle {
  id: string;
  position: Point;
  velocity: Point;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

export type GamePhase = 'preparation' | 'wave_active' | 'card_selection' | 'victory' | 'defeat' | 'paused';

export interface BattleState {
  levelId: string;
  phase: GamePhase;
  currentWave: number;
  totalWaves: number;
  gold: number;
  lives: number;
  selectedTowerId: string | null;
  hoveredCell: Point | null;
  towers: TowerInstance[];
  enemies: EnemyInstance[];
  projectiles: Projectile[];
  floatingTexts: FloatingText[];
  particles: Particle[];
  globalModifiers: Modifier[];
  selectedCards: Card[];
  cardChoices: Card[];
  gameSpeed: number;
  isPaused: boolean;
  killCount: number;
  elapsed: number;
}

export interface MetaProgress {
  unlockedTowers: string[];
  unlockedCards: string[];
  completedLevels: string[];
  highestWaveReached: Record<string, number>;
  totalGoldEarned: number;
  totalKills: number;
  permanentModifiers: Modifier[];
}
