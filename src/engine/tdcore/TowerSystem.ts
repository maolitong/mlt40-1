import {
  TowerInstance,
  TowerData,
  Point,
  EnemyInstance,
  Projectile,
  TowerStats,
} from '@/types';
import { TOWER_MAP } from '@/data';
import { ModifierEngine } from '../modifiers';
import { PathSystem } from './PathSystem';

let towerUidCounter = 0;
const genUid = () => `tower_${++towerUidCounter}_${Date.now().toString(36)}`;

let projUidCounter = 0;
const genProjUid = () => `proj_${++projUidCounter}_${Date.now().toString(36)}`;

export class TowerSystem {
  private towers: TowerInstance[] = [];
  private pathSystem: PathSystem;
  private modifierEngine: ModifierEngine;
  private occupiedCells: Set<string> = new Set();

  constructor(pathSystem: PathSystem, modifierEngine: ModifierEngine) {
    this.pathSystem = pathSystem;
    this.modifierEngine = modifierEngine;
  }

  getTowers(): TowerInstance[] {
    return this.towers;
  }

  canPlaceAt(gridPos: Point): boolean {
    const cellKey = `${gridPos.x},${gridPos.y}`;
    if (this.occupiedCells.has(cellKey)) return false;
    if (this.pathSystem.isOnPath(gridPos)) return false;
    return true;
  }

  placeTower(towerId: string, gridPos: Point): TowerInstance | null {
    const towerData = TOWER_MAP[towerId];
    if (!towerData) return null;
    if (!this.canPlaceAt(gridPos)) return null;

    const worldPos = this.pathSystem.gridToWorld(gridPos);
    const instance: TowerInstance = {
      uid: genUid(),
      towerId,
      position: worldPos,
      gridPos: { ...gridPos },
      level: 1,
      baseStats: { ...towerData.stats },
      modifiers: [],
      cooldown: 0,
      targetUid: null,
      angle: 0,
    };

    this.towers.push(instance);
    this.occupiedCells.add(`${gridPos.x},${gridPos.y}`);
    return instance;
  }

  removeTower(uid: string): TowerInstance | null {
    const idx = this.towers.findIndex((t) => t.uid === uid);
    if (idx === -1) return null;
    const tower = this.towers[idx];
    this.occupiedCells.delete(`${tower.gridPos.x},${tower.gridPos.y}`);
    this.towers.splice(idx, 1);
    return tower;
  }

  getTowerData(towerId: string): TowerData | undefined {
    return TOWER_MAP[towerId];
  }

  computeStats(tower: TowerInstance): TowerStats {
    return this.modifierEngine.computeTowerStats(tower);
  }

  private findTarget(tower: TowerInstance, enemies: EnemyInstance[]): EnemyInstance | null {
    const stats = this.computeStats(tower);
    const rangePx = stats.range * this.pathSystem.getCellSize();
    let best: EnemyInstance | null = null;
    let bestProgress = -1;

    for (const enemy of enemies) {
      if (enemy.isDead) continue;
      const dx = enemy.position.x - tower.position.x;
      const dy = enemy.position.y - tower.position.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist <= rangePx && enemy.pathProgress > bestProgress) {
        best = enemy;
        bestProgress = enemy.pathProgress;
      }
    }
    return best;
  }

  update(
    dt: number,
    enemies: EnemyInstance[],
    projectiles: Projectile[]
  ): { projectiles: Projectile[] } {
    for (const tower of this.towers) {
      const stats = this.computeStats(tower);
      tower.cooldown = Math.max(0, tower.cooldown - dt);

      let target = enemies.find((e) => e.uid === tower.targetUid && !e.isDead) || null;
      if (!target || this.distanceToTarget(tower, target) > stats.range * this.pathSystem.getCellSize()) {
        target = this.findTarget(tower, enemies);
        tower.targetUid = target?.uid ?? null;
      }

      if (target) {
        const dx = target.position.x - tower.position.x;
        const dy = target.position.y - tower.position.y;
        tower.angle = Math.atan2(dy, dx);

        if (tower.cooldown <= 0) {
          tower.cooldown = 1 / stats.fireRate;
          const proj = this.createProjectile(tower, target, stats);
          projectiles.push(proj);
        }
      }
    }
    return { projectiles };
  }

  private distanceToTarget(tower: TowerInstance, target: EnemyInstance): number {
    const dx = target.position.x - tower.position.x;
    const dy = target.position.y - tower.position.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  private createProjectile(
    tower: TowerInstance,
    target: EnemyInstance,
    stats: TowerStats
  ): Projectile {
    const towerData = this.getTowerData(tower.towerId);
    return {
      uid: genProjUid(),
      position: { ...tower.position },
      targetUid: target.uid,
      targetPos: { ...target.position },
      damage: stats.damage,
      speed: stats.projectileSpeed * this.pathSystem.getCellSize(),
      splashRadius: stats.splashRadius
        ? stats.splashRadius * this.pathSystem.getCellSize()
        : undefined,
      slowFactor: stats.slowFactor,
      color: towerData?.color ?? '#22d3ee',
      fromTowerUid: tower.uid,
      armorPierce: stats.armorPierce,
    };
  }

  reset(): void {
    this.towers = [];
    this.occupiedCells.clear();
  }
}
