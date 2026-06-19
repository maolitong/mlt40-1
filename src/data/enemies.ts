import { EnemyData } from '@/types';

export const ENEMIES: EnemyData[] = [
  {
    id: 'grunt',
    name: '步兵',
    stats: {
      hp: 60,
      speed: 1.2,
      armor: 0,
      reward: 8,
    },
    color: '#94a3b8',
    size: 0.35,
  },
  {
    id: 'runner',
    name: '疾行者',
    stats: {
      hp: 40,
      speed: 2.2,
      armor: 0,
      reward: 10,
    },
    color: '#22d3ee',
    size: 0.3,
  },
  {
    id: 'tank',
    name: '重甲兵',
    stats: {
      hp: 200,
      speed: 0.7,
      armor: 5,
      reward: 20,
    },
    color: '#f59e0b',
    size: 0.45,
  },
  {
    id: 'swarm',
    name: '虫群',
    stats: {
      hp: 25,
      speed: 1.6,
      armor: 0,
      reward: 5,
    },
    color: '#22c55e',
    size: 0.25,
  },
  {
    id: 'elite_berserker',
    name: '狂战士',
    stats: {
      hp: 400,
      speed: 1.4,
      armor: 3,
      reward: 50,
    },
    isElite: true,
    color: '#ef4444',
    size: 0.5,
  },
  {
    id: 'elite_shield',
    name: '盾卫',
    stats: {
      hp: 600,
      speed: 0.9,
      armor: 10,
      reward: 60,
    },
    isElite: true,
    color: '#a855f7',
    size: 0.55,
  },
  {
    id: 'boss_warlord',
    name: '军阀',
    stats: {
      hp: 2500,
      speed: 0.8,
      armor: 8,
      reward: 300,
    },
    isBoss: true,
    color: '#dc2626',
    size: 0.7,
  },
  {
    id: 'boss_overlord',
    name: '霸主',
    stats: {
      hp: 5000,
      speed: 0.6,
      armor: 15,
      reward: 600,
    },
    isBoss: true,
    color: '#7c2d12',
    size: 0.85,
  },
];

export const ENEMY_MAP: Record<string, EnemyData> = ENEMIES.reduce(
  (acc, e) => ({ ...acc, [e.id]: e }),
  {} as Record<string, EnemyData>
);
