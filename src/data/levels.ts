import { LevelData } from '@/types';

export const LEVELS: LevelData[] = [
  {
    id: 'level_1',
    name: '新手训练营',
    description: '学习基本塔防操作，击败 5 波敌人',
    gridSize: { cols: 16, rows: 10, cellSize: 48 },
    path: [
      { x: 0, y: 5 },
      { x: 3, y: 5 },
      { x: 3, y: 2 },
      { x: 8, y: 2 },
      { x: 8, y: 7 },
      { x: 13, y: 7 },
      { x: 13, y: 4 },
      { x: 16, y: 4 },
    ],
    startGold: 200,
    startLives: 20,
    waves: [
      {
        waveNumber: 1,
        enemies: [{ type: 'grunt', count: 8, interval: 1 }],
      },
      {
        waveNumber: 2,
        enemies: [
          { type: 'grunt', count: 10, interval: 0.8 },
          { type: 'runner', count: 4, interval: 1, delay: 3 },
        ],
      },
      {
        waveNumber: 3,
        enemies: [
          { type: 'grunt', count: 8, interval: 0.7 },
          { type: 'swarm', count: 12, interval: 0.4, delay: 2 },
        ],
      },
      {
        waveNumber: 4,
        enemies: [
          { type: 'runner', count: 10, interval: 0.6 },
          { type: 'tank', count: 2, interval: 3, delay: 4 },
        ],
      },
      {
        waveNumber: 5,
        enemies: [
          { type: 'grunt', count: 15, interval: 0.5 },
          { type: 'tank', count: 3, interval: 2.5, delay: 3 },
          { type: 'runner', count: 8, interval: 0.5, delay: 6 },
        ],
      },
    ],
    rewards: {
      unlockTowers: ['laser'],
      unlockCards: ['damage_boost_2'],
    },
  },
  {
    id: 'level_2',
    name: '虫潮来袭',
    description: '大量虫群与疾行者，小心被突破防线',
    gridSize: { cols: 18, rows: 11, cellSize: 48 },
    path: [
      { x: 0, y: 2 },
      { x: 5, y: 2 },
      { x: 5, y: 8 },
      { x: 10, y: 8 },
      { x: 10, y: 3 },
      { x: 15, y: 3 },
      { x: 15, y: 9 },
      { x: 18, y: 9 },
    ],
    startGold: 250,
    startLives: 18,
    waves: [
      {
        waveNumber: 1,
        enemies: [
          { type: 'swarm', count: 20, interval: 0.3 },
          { type: 'runner', count: 6, interval: 0.8, delay: 2 },
        ],
      },
      {
        waveNumber: 2,
        enemies: [
          { type: 'swarm', count: 30, interval: 0.25 },
          { type: 'grunt', count: 10, interval: 0.7, delay: 3 },
        ],
      },
      {
        waveNumber: 3,
        isEliteWave: true,
        enemies: [
          { type: 'runner', count: 15, interval: 0.5 },
          { type: 'elite_berserker', count: 2, interval: 4, delay: 5 },
        ],
      },
      {
        waveNumber: 4,
        enemies: [
          { type: 'grunt', count: 12, interval: 0.6 },
          { type: 'tank', count: 4, interval: 2.5, delay: 2 },
          { type: 'swarm', count: 25, interval: 0.3, delay: 5 },
        ],
      },
      {
        waveNumber: 5,
        enemies: [
          { type: 'runner', count: 20, interval: 0.4 },
          { type: 'elite_shield', count: 2, interval: 5, delay: 3 },
        ],
      },
      {
        waveNumber: 6,
        isEliteWave: true,
        enemies: [
          { type: 'tank', count: 6, interval: 2 },
          { type: 'elite_berserker', count: 3, interval: 3, delay: 4 },
          { type: 'swarm', count: 40, interval: 0.2, delay: 6 },
        ],
      },
    ],
    rewards: {
      unlockTowers: ['tesla'],
      unlockCards: ['piercing_rounds', 'skill_double_damage'],
    },
    isElite: true,
  },
  {
    id: 'level_3',
    name: '军阀要塞',
    description: 'Boss 关卡！击败军阀赢得最终胜利',
    gridSize: { cols: 20, rows: 12, cellSize: 48 },
    path: [
      { x: 0, y: 6 },
      { x: 4, y: 6 },
      { x: 4, y: 2 },
      { x: 9, y: 2 },
      { x: 9, y: 10 },
      { x: 14, y: 10 },
      { x: 14, y: 4 },
      { x: 18, y: 4 },
      { x: 18, y: 8 },
      { x: 20, y: 8 },
    ],
    startGold: 350,
    startLives: 15,
    waves: [
      {
        waveNumber: 1,
        enemies: [
          { type: 'grunt', count: 15, interval: 0.6 },
          { type: 'tank', count: 3, interval: 2.5, delay: 3 },
        ],
      },
      {
        waveNumber: 2,
        enemies: [
          { type: 'runner', count: 18, interval: 0.5 },
          { type: 'swarm', count: 25, interval: 0.3, delay: 2 },
        ],
      },
      {
        waveNumber: 3,
        isEliteWave: true,
        enemies: [
          { type: 'elite_berserker', count: 3, interval: 3.5 },
          { type: 'tank', count: 5, interval: 2, delay: 2 },
        ],
      },
      {
        waveNumber: 4,
        enemies: [
          { type: 'grunt', count: 20, interval: 0.5 },
          { type: 'runner', count: 15, interval: 0.4, delay: 3 },
          { type: 'elite_shield', count: 2, interval: 4, delay: 6 },
        ],
      },
      {
        waveNumber: 5,
        isEliteWave: true,
        enemies: [
          { type: 'tank', count: 8, interval: 1.8 },
          { type: 'elite_berserker', count: 4, interval: 3, delay: 3 },
          { type: 'elite_shield', count: 2, interval: 5, delay: 8 },
        ],
      },
      {
        waveNumber: 6,
        enemies: [
          { type: 'swarm', count: 50, interval: 0.2 },
          { type: 'runner', count: 20, interval: 0.35, delay: 2 },
        ],
      },
      {
        waveNumber: 7,
        isBossWave: true,
        enemies: [
          { type: 'grunt', count: 10, interval: 0.8 },
          { type: 'elite_berserker', count: 2, interval: 4, delay: 3 },
          { type: 'boss_warlord', count: 1, interval: 1, delay: 8 },
        ],
      },
    ],
    rewards: {
      unlockTowers: ['poison'],
      unlockCards: ['skill_meteor', 'cannon_specialist'],
    },
    isBoss: true,
  },
  {
    id: 'level_4',
    name: '霸主降临',
    description: '终极挑战！面对传说中的霸主',
    gridSize: { cols: 22, rows: 13, cellSize: 46 },
    path: [
      { x: 0, y: 7 },
      { x: 3, y: 7 },
      { x: 3, y: 2 },
      { x: 7, y: 2 },
      { x: 7, y: 11 },
      { x: 12, y: 11 },
      { x: 12, y: 3 },
      { x: 17, y: 3 },
      { x: 17, y: 10 },
      { x: 20, y: 10 },
      { x: 20, y: 6 },
      { x: 22, y: 6 },
    ],
    startGold: 400,
    startLives: 12,
    waves: [
      {
        waveNumber: 1,
        enemies: [
          { type: 'grunt', count: 20, interval: 0.5 },
          { type: 'runner', count: 10, interval: 0.6, delay: 2 },
        ],
      },
      {
        waveNumber: 2,
        isEliteWave: true,
        enemies: [
          { type: 'tank', count: 6, interval: 2 },
          { type: 'elite_berserker', count: 3, interval: 3, delay: 3 },
        ],
      },
      {
        waveNumber: 3,
        enemies: [
          { type: 'swarm', count: 50, interval: 0.25 },
          { type: 'runner', count: 20, interval: 0.4, delay: 2 },
        ],
      },
      {
        waveNumber: 4,
        isEliteWave: true,
        enemies: [
          { type: 'elite_shield', count: 4, interval: 3.5 },
          { type: 'tank', count: 8, interval: 1.8, delay: 2 },
          { type: 'elite_berserker', count: 4, interval: 2.5, delay: 5 },
        ],
      },
      {
        waveNumber: 5,
        enemies: [
          { type: 'grunt', count: 30, interval: 0.4 },
          { type: 'runner', count: 25, interval: 0.35, delay: 2 },
          { type: 'tank', count: 10, interval: 1.5, delay: 4 },
        ],
      },
      {
        waveNumber: 6,
        isBossWave: true,
        enemies: [
          { type: 'elite_berserker', count: 3, interval: 3 },
          { type: 'elite_shield', count: 3, interval: 3, delay: 3 },
          { type: 'boss_warlord', count: 1, interval: 1, delay: 8 },
        ],
      },
      {
        waveNumber: 7,
        isEliteWave: true,
        enemies: [
          { type: 'tank', count: 12, interval: 1.5 },
          { type: 'elite_berserker', count: 6, interval: 2.5, delay: 3 },
          { type: 'elite_shield', count: 5, interval: 3, delay: 6 },
        ],
      },
      {
        waveNumber: 8,
        isBossWave: true,
        enemies: [
          { type: 'grunt', count: 20, interval: 0.5 },
          { type: 'elite_berserker', count: 4, interval: 3, delay: 3 },
          { type: 'boss_warlord', count: 1, interval: 1, delay: 5 },
          { type: 'boss_overlord', count: 1, interval: 1, delay: 15 },
        ],
      },
    ],
    rewards: {
      unlockTowers: [],
      unlockCards: ['skill_meteor', 'frost_specialist'],
    },
    isBoss: true,
  },
];

export const LEVEL_MAP: Record<string, LevelData> = LEVELS.reduce(
  (acc, l) => ({ ...acc, [l.id]: l }),
  {} as Record<string, LevelData>
);
