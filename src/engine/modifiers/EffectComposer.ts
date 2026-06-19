import { Modifier, ModifierOp, TowerStats, EnemyStats, TowerInstance, EnemyInstance } from '@/types';

type StatsType = TowerStats | EnemyStats | Record<string, number>;

const DEFAULT_TOWER_STATS: TowerStats = {
  damage: 0,
  range: 0,
  fireRate: 0,
  projectileSpeed: 0,
};

const DEFAULT_ENEMY_STATS: EnemyStats = {
  hp: 0,
  speed: 0,
  armor: 0,
  reward: 0,
};

export function applySingleModifier(
  baseValue: number,
  modifier: Modifier
): number {
  switch (modifier.op) {
    case 'add':
      return baseValue + modifier.amount;
    case 'multiply':
      return baseValue * modifier.amount;
    case 'set':
      return modifier.amount;
    default:
      return baseValue;
  }
}

export function composeStat(
  baseValue: number,
  modifiers: Modifier[],
  stat: string
): number {
  let value = baseValue;
  const addMods: Modifier[] = [];
  const multiplyMods: Modifier[] = [];
  const setMods: Modifier[] = [];

  for (const mod of modifiers) {
    if (mod.stat !== stat) continue;
    if (mod.op === 'add') addMods.push(mod);
    else if (mod.op === 'multiply') multiplyMods.push(mod);
    else if (mod.op === 'set') setMods.push(mod);
  }

  if (setMods.length > 0) {
    value = setMods[setMods.length - 1].amount;
  }

  for (const mod of addMods) {
    value = applySingleModifier(value, mod);
  }

  for (const mod of multiplyMods) {
    value = applySingleModifier(value, mod);
  }

  return value;
}

export function computeTowerStats(
  baseStats: TowerStats,
  towerModifiers: Modifier[],
  globalModifiers: Modifier[],
  towerId: string
): TowerStats {
  const allRelevantMods = [
    ...towerModifiers,
    ...globalModifiers.filter(
      (m) =>
        m.target === 'all_towers' ||
        (m.target === 'tower_type' && m.towerId === towerId)
    ),
  ];

  return {
    damage: composeStat(baseStats.damage, allRelevantMods, 'damage'),
    range: composeStat(baseStats.range, allRelevantMods, 'range'),
    fireRate: composeStat(baseStats.fireRate, allRelevantMods, 'fireRate'),
    projectileSpeed: composeStat(baseStats.projectileSpeed, allRelevantMods, 'projectileSpeed'),
    splashRadius: baseStats.splashRadius !== undefined
      ? composeStat(baseStats.splashRadius, allRelevantMods, 'splashRadius')
      : undefined,
    slowFactor: baseStats.slowFactor !== undefined
      ? composeStat(baseStats.slowFactor, allRelevantMods, 'slowFactor')
      : undefined,
    armorPierce: baseStats.armorPierce !== undefined
      ? composeStat(baseStats.armorPierce, allRelevantMods, 'armorPierce')
      : composeStat(0, allRelevantMods, 'armorPierce') || undefined,
  };
}

export function computeEnemyStats(
  baseStats: EnemyStats,
  enemyModifiers: Modifier[],
  globalModifiers: Modifier[]
): EnemyStats {
  const allRelevantMods = [
    ...enemyModifiers,
    ...globalModifiers.filter((m) => m.target === 'enemy'),
  ];

  return {
    hp: composeStat(baseStats.hp, allRelevantMods, 'hp'),
    speed: composeStat(baseStats.speed, allRelevantMods, 'speed'),
    armor: composeStat(baseStats.armor, allRelevantMods, 'armor'),
    reward: composeStat(baseStats.reward, allRelevantMods, 'reward'),
  };
}

export function computeGlobalBonus(
  key: 'startGold' | 'startLives' | 'goldPerKill',
  baseValue: number,
  globalModifiers: Modifier[]
): number {
  const relevantMods = globalModifiers.filter(
    (m) => m.target === 'global' && m.stat === key
  );
  return composeStat(baseValue, relevantMods, key);
}

export function collectModifiersByFlags(
  modifiers: Modifier[]
): Set<string> {
  const flags = new Set<string>();
  for (const mod of modifiers) {
    if (mod.op === 'add_flag' && mod.flags) {
      mod.flags.forEach((f) => flags.add(f));
    } else if (mod.op === 'remove_flag' && mod.flags) {
      mod.flags.forEach((f) => flags.delete(f));
    }
  }
  return flags;
}

export function filterActiveModifiers(
  modifiers: Modifier[],
  currentWave: number
): Modifier[] {
  return modifiers.filter((mod) => {
    if (mod.duration === 'permanent' || mod.duration === undefined) return true;
    if (mod.duration === 'wave') {
      return (mod.appliedAtWave ?? 0) >= currentWave;
    }
    if (typeof mod.duration === 'number') {
      const appliedAt = mod.appliedAtWave ?? 0;
      return currentWave - appliedAt < mod.duration;
    }
    return true;
  });
}

export function cloneModifier(mod: Modifier, currentWave: number): Modifier {
  return {
    ...mod,
    id: `${mod.id}-${Math.random().toString(36).slice(2, 8)}`,
    appliedAtWave: currentWave,
    remainingWaves: typeof mod.duration === 'number' ? mod.duration : undefined,
  };
}

export { DEFAULT_TOWER_STATS, DEFAULT_ENEMY_STATS };
