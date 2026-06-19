import {
  Card,
  Modifier,
  TowerInstance,
  EnemyInstance,
  ConditionType,
  TowerStats,
  EnemyStats,
} from '@/types';
import {
  computeTowerStats,
  computeEnemyStats,
  computeGlobalBonus,
  filterActiveModifiers,
  cloneModifier,
} from './EffectComposer';

export class ModifierEngine {
  private globalModifiers: Modifier[] = [];
  private currentWave: number = 0;

  setCurrentWave(wave: number): void {
    this.currentWave = wave;
  }

  getCurrentWave(): number {
    return this.currentWave;
  }

  getGlobalModifiers(): Modifier[] {
    return filterActiveModifiers(this.globalModifiers, this.currentWave);
  }

  addGlobalModifiers(modifiers: Modifier[]): void {
    for (const mod of modifiers) {
      this.globalModifiers.push(cloneModifier(mod, this.currentWave));
    }
  }

  applyCard(card: Card): {
    instantGold: number;
    instantLives: number;
    instantDamage: number;
    shouldTargetAllEnemies: boolean;
  } {
    let instantGold = 0;
    let instantLives = 0;
    let instantDamage = 0;
    let shouldTargetAllEnemies = false;

    const { effect } = card;
    const conditionType: ConditionType = effect.condition?.type ?? 'instant';

    const waveTriggered = conditionType === 'on_wave_start' || conditionType === 'instant';

    for (const mod of effect.modifiers) {
      if (mod.target === 'global') {
        if (mod.stat === 'startGold' && (conditionType === 'instant')) {
          instantGold += mod.op === 'add' ? mod.amount : 0;
        } else if (mod.stat === 'startLives' && (conditionType === 'instant')) {
          instantLives += mod.op === 'add' ? mod.amount : 0;
        } else if (waveTriggered || mod.duration === 'permanent') {
          this.globalModifiers.push(cloneModifier(mod, this.currentWave));
        }
      } else if (mod.target === 'enemy' && mod.op === 'damage' && conditionType === 'instant') {
        instantDamage += mod.amount;
        shouldTargetAllEnemies = true;
      } else if (
        mod.target === 'all_towers' ||
        mod.target === 'tower_type' ||
        mod.target === 'enemy'
      ) {
        if (waveTriggered || mod.duration === 'permanent' || mod.duration === 'wave') {
          this.globalModifiers.push(cloneModifier(mod, this.currentWave));
        }
      }
    }

    return { instantGold, instantLives, instantDamage, shouldTargetAllEnemies };
  }

  computeTowerStats(tower: TowerInstance): TowerStats {
    return computeTowerStats(
      tower.baseStats,
      tower.modifiers,
      this.getGlobalModifiers(),
      tower.towerId
    );
  }

  computeEnemyStats(enemy: EnemyInstance): EnemyStats {
    return computeEnemyStats(
      enemy.baseStats,
      enemy.modifiers,
      this.getGlobalModifiers()
    );
  }

  computeGlobalStartGold(base: number): number {
    return computeGlobalBonus('startGold', base, this.getGlobalModifiers());
  }

  computeGlobalStartLives(base: number): number {
    return computeGlobalBonus('startLives', base, this.getGlobalModifiers());
  }

  computeGoldPerKill(base: number): number {
    return computeGlobalBonus('goldPerKill', base, this.getGlobalModifiers());
  }

  onWaveStart(): Modifier[] {
    return this.getGlobalModifiers();
  }

  onWaveEnd(): void {
    this.globalModifiers = filterActiveModifiers(this.globalModifiers, this.currentWave + 1);
  }

  addTowerModifier(tower: TowerInstance, modifier: Modifier): void {
    tower.modifiers.push(cloneModifier(modifier, this.currentWave));
  }

  addEnemyModifier(enemy: EnemyInstance, modifier: Modifier): void {
    enemy.modifiers.push(cloneModifier(modifier, this.currentWave));
  }

  reset(): void {
    this.globalModifiers = [];
    this.currentWave = 0;
  }
}
