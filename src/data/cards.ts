import { Card } from '@/types';

const modId = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 9)}`;

export const CARDS: Card[] = [
  {
    id: 'damage_boost_1',
    name: '强化弹药',
    description: '所有塔伤害 +15%',
    rarity: 'common',
    category: 'tower_buff',
    icon: 'Zap',
    effect: {
      modifiers: [
        {
          id: modId('dmg1'),
          target: 'all_towers',
          stat: 'damage',
          op: 'multiply',
          amount: 1.15,
          duration: 'permanent',
          sourceCardId: 'damage_boost_1',
        },
      ],
    },
  },
  {
    id: 'damage_boost_2',
    name: '高爆弹头',
    description: '所有塔伤害 +30%',
    rarity: 'rare',
    category: 'tower_buff',
    icon: 'Flame',
    effect: {
      modifiers: [
        {
          id: modId('dmg2'),
          target: 'all_towers',
          stat: 'damage',
          op: 'multiply',
          amount: 1.3,
          duration: 'permanent',
          sourceCardId: 'damage_boost_2',
        },
      ],
    },
  },
  {
    id: 'range_boost_1',
    name: '远程校准',
    description: '所有塔射程 +0.8',
    rarity: 'common',
    category: 'tower_buff',
    icon: 'Target',
    effect: {
      modifiers: [
        {
          id: modId('rng1'),
          target: 'all_towers',
          stat: 'range',
          op: 'add',
          amount: 0.8,
          duration: 'permanent',
          sourceCardId: 'range_boost_1',
        },
      ],
    },
  },
  {
    id: 'fire_rate_1',
    name: '快速装填',
    description: '所有塔射速 +25%',
    rarity: 'common',
    category: 'tower_buff',
    icon: 'Timer',
    effect: {
      modifiers: [
        {
          id: modId('fr1'),
          target: 'all_towers',
          stat: 'fireRate',
          op: 'multiply',
          amount: 1.25,
          duration: 'permanent',
          sourceCardId: 'fire_rate_1',
        },
      ],
    },
  },
  {
    id: 'arrow_specialist',
    name: '箭术专精',
    description: '箭塔伤害 +50%，射速 +30%',
    rarity: 'rare',
    category: 'tower_buff',
    icon: 'Crosshair',
    effect: {
      modifiers: [
        {
          id: modId('as1'),
          target: 'tower_type',
          towerId: 'arrow',
          stat: 'damage',
          op: 'multiply',
          amount: 1.5,
          duration: 'permanent',
          sourceCardId: 'arrow_specialist',
        },
        {
          id: modId('as2'),
          target: 'tower_type',
          towerId: 'arrow',
          stat: 'fireRate',
          op: 'multiply',
          amount: 1.3,
          duration: 'permanent',
          sourceCardId: 'arrow_specialist',
        },
      ],
    },
  },
  {
    id: 'cannon_specialist',
    name: '炮击专精',
    description: '炮塔伤害 +60%，溅射范围 +50%',
    rarity: 'rare',
    category: 'tower_buff',
    icon: 'Bomb',
    effect: {
      modifiers: [
        {
          id: modId('cs1'),
          target: 'tower_type',
          towerId: 'cannon',
          stat: 'damage',
          op: 'multiply',
          amount: 1.6,
          duration: 'permanent',
          sourceCardId: 'cannon_specialist',
        },
        {
          id: modId('cs2'),
          target: 'tower_type',
          towerId: 'cannon',
          stat: 'splashRadius',
          op: 'multiply',
          amount: 1.5,
          duration: 'permanent',
          sourceCardId: 'cannon_specialist',
        },
      ],
    },
  },
  {
    id: 'frost_specialist',
    name: '寒冰专精',
    description: '冰霜塔减速效果强化至 60%',
    rarity: 'rare',
    category: 'tower_buff',
    icon: 'Snowflake',
    effect: {
      modifiers: [
        {
          id: modId('fs1'),
          target: 'tower_type',
          towerId: 'frost',
          stat: 'slowFactor',
          op: 'set',
          amount: 0.6,
          duration: 'permanent',
          sourceCardId: 'frost_specialist',
        },
      ],
    },
  },
  {
    id: 'global_gold_1',
    name: '经济繁荣',
    description: '获得 +100 金币',
    rarity: 'common',
    category: 'global_rule',
    icon: 'Coins',
    effect: {
      modifiers: [
        {
          id: modId('gg1'),
          target: 'global',
          stat: 'startGold',
          op: 'add',
          amount: 100,
          duration: 'permanent',
          sourceCardId: 'global_gold_1',
        },
      ],
      condition: { type: 'instant' },
    },
  },
  {
    id: 'global_gold_2',
    name: '金币雨',
    description: '获得 +250 金币',
    rarity: 'rare',
    category: 'global_rule',
    icon: 'Banknote',
    effect: {
      modifiers: [
        {
          id: modId('gg2'),
          target: 'global',
          stat: 'startGold',
          op: 'add',
          amount: 250,
          duration: 'permanent',
          sourceCardId: 'global_gold_2',
        },
      ],
      condition: { type: 'instant' },
    },
  },
  {
    id: 'global_kill_bonus',
    name: '赏金猎人',
    description: '击杀敌人金币奖励 +50%',
    rarity: 'rare',
    category: 'global_rule',
    icon: 'Award',
    effect: {
      modifiers: [
        {
          id: modId('gkb'),
          target: 'global',
          stat: 'goldPerKill',
          op: 'multiply',
          amount: 1.5,
          duration: 'permanent',
          sourceCardId: 'global_kill_bonus',
        },
      ],
    },
  },
  {
    id: 'global_life_1',
    name: '紧急维修',
    description: '恢复 3 点生命值',
    rarity: 'common',
    category: 'global_rule',
    icon: 'Heart',
    effect: {
      modifiers: [
        {
          id: modId('gl1'),
          target: 'global',
          stat: 'startLives',
          op: 'add',
          amount: 3,
          duration: 'permanent',
          sourceCardId: 'global_life_1',
        },
      ],
      condition: { type: 'instant' },
    },
  },
  {
    id: 'skill_meteor',
    name: '流星轰炸',
    description: '对所有敌人造成 100 点伤害',
    rarity: 'epic',
    category: 'instant_skill',
    icon: 'Sparkles',
    effect: {
      modifiers: [
        {
          id: modId('sm'),
          target: 'enemy',
          op: 'damage',
          amount: 100,
          duration: 'single_shot',
          sourceCardId: 'skill_meteor',
        },
      ],
      condition: { type: 'instant' },
    },
  },
  {
    id: 'skill_freeze',
    name: '时间冻结',
    description: '所有敌人减速 70%，持续本波',
    rarity: 'rare',
    category: 'instant_skill',
    icon: 'PauseCircle',
    effect: {
      modifiers: [
        {
          id: modId('sf'),
          target: 'enemy',
          stat: 'speed',
          op: 'multiply',
          amount: 0.3,
          duration: 'wave',
          sourceCardId: 'skill_freeze',
        },
      ],
      condition: { type: 'instant' },
    },
  },
  {
    id: 'skill_double_damage',
    name: '过载模式',
    description: '所有塔伤害翻倍，持续本波',
    rarity: 'epic',
    category: 'instant_skill',
    icon: 'ZapOff',
    effect: {
      modifiers: [
        {
          id: modId('sdd'),
          target: 'all_towers',
          stat: 'damage',
          op: 'multiply',
          amount: 2,
          duration: 'wave',
          sourceCardId: 'skill_double_damage',
        },
      ],
      condition: { type: 'on_wave_start' },
    },
  },
  {
    id: 'skill_heal_base',
    name: '护盾充能',
    description: '恢复 5 点生命值并获得 80 金币',
    rarity: 'rare',
    category: 'instant_skill',
    icon: 'ShieldPlus',
    effect: {
      modifiers: [
        {
          id: modId('shb1'),
          target: 'global',
          stat: 'startLives',
          op: 'add',
          amount: 5,
          duration: 'permanent',
          sourceCardId: 'skill_heal_base',
        },
        {
          id: modId('shb2'),
          target: 'global',
          stat: 'startGold',
          op: 'add',
          amount: 80,
          duration: 'permanent',
          sourceCardId: 'skill_heal_base',
        },
      ],
      condition: { type: 'instant' },
    },
  },
  {
    id: 'piercing_rounds',
    name: '穿甲弹',
    description: '所有塔获得 +3 护甲穿透',
    rarity: 'rare',
    category: 'tower_buff',
    icon: 'Swords',
    effect: {
      modifiers: [
        {
          id: modId('pr'),
          target: 'all_towers',
          stat: 'armorPierce',
          op: 'add',
          amount: 3,
          duration: 'permanent',
          sourceCardId: 'piercing_rounds',
        },
      ],
    },
  },
];

export const CARD_MAP: Record<string, Card> = CARDS.reduce(
  (acc, c) => ({ ...acc, [c.id]: c }),
  {} as Record<string, Card>
);
