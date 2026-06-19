import { TowerData } from '@/types';

export const TOWERS: TowerData[] = [
  {
    id: 'arrow',
    name: '箭塔',
    cost: 50,
    description: '基础单体攻击塔，射速快，性价比高',
    stats: {
      damage: 15,
      range: 3.5,
      fireRate: 1.5,
      projectileSpeed: 12,
    },
    color: '#22d3ee',
    shape: 'triangle',
    unlocked: true,
  },
  {
    id: 'cannon',
    name: '炮塔',
    cost: 100,
    description: '范围溅射伤害，适合对付密集敌群',
    stats: {
      damage: 35,
      range: 3,
      fireRate: 0.6,
      projectileSpeed: 8,
      splashRadius: 1.2,
    },
    color: '#f59e0b',
    shape: 'square',
    unlocked: true,
  },
  {
    id: 'frost',
    name: '冰霜塔',
    cost: 80,
    description: '减速敌人，降低其移动速度',
    stats: {
      damage: 8,
      range: 3,
      fireRate: 1,
      projectileSpeed: 10,
      slowFactor: 0.4,
    },
    color: '#60a5fa',
    shape: 'diamond',
    unlocked: true,
  },
  {
    id: 'laser',
    name: '激光塔',
    cost: 150,
    description: '高射速高精度，对单体造成持续伤害',
    stats: {
      damage: 25,
      range: 4,
      fireRate: 2.5,
      projectileSpeed: 20,
      armorPierce: 2,
    },
    color: '#ef4444',
    shape: 'circle',
    unlocked: false,
  },
  {
    id: 'tesla',
    name: '特斯拉塔',
    cost: 200,
    description: '闪电链攻击，可弹射至附近敌人',
    stats: {
      damage: 40,
      range: 3.5,
      fireRate: 0.8,
      projectileSpeed: 25,
      splashRadius: 1.5,
    },
    color: '#a855f7',
    shape: 'diamond',
    unlocked: false,
  },
  {
    id: 'poison',
    name: '毒液塔',
    cost: 120,
    description: '造成持续中毒伤害，随时间叠加',
    stats: {
      damage: 12,
      range: 3,
      fireRate: 1.2,
      projectileSpeed: 9,
    },
    color: '#22c55e',
    shape: 'triangle',
    unlocked: false,
  },
];

export const TOWER_MAP: Record<string, TowerData> = TOWERS.reduce(
  (acc, t) => ({ ...acc, [t.id]: t }),
  {} as Record<string, TowerData>
);
