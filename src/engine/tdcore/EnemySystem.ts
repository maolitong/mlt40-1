import {
  EnemyInstance,
  EnemyData,
  EnemyStats,
  Projectile,
  Point,
  FloatingText,
  Particle,
} from '@/types';
import { ENEMY_MAP } from '@/data';
import { ModifierEngine } from '../modifiers';
import { PathSystem } from './PathSystem';

let enemyUidCounter = 0;
const genEnemyUid = () => `enemy_${++enemyUidCounter}_${Date.now().toString(36)}`;

export class EnemySystem {
  private enemies: EnemyInstance[] = [];
  private pathSystem: PathSystem;
  private modifierEngine: ModifierEngine;

  constructor(pathSystem: PathSystem, modifierEngine: ModifierEngine) {
    this.pathSystem = pathSystem;
    this.modifierEngine = modifierEngine;
  }

  getEnemies(): EnemyInstance[] {
    return this.enemies;
  }

  getAliveEnemies(): EnemyInstance[] {
    return this.enemies.filter((e) => !e.isDead);
  }

  spawnEnemy(enemyId: string): EnemyInstance | null {
    const data = ENEMY_MAP[enemyId];
    if (!data) return null;

    const { position } = this.pathSystem.getPositionAlongPath(0);
    const stats = this.modifierEngine.computeEnemyStats({
      baseStats: data.stats,
      modifiers: [],
    } as unknown as EnemyInstance);

    const instance: EnemyInstance = {
      uid: genEnemyUid(),
      enemyId,
      position: { ...position },
      pathIndex: 0,
      pathProgress: 0,
      hp: stats.hp,
      maxHp: stats.hp,
      baseStats: { ...data.stats },
      modifiers: [],
      isDead: false,
      slowTimer: 0,
      slowAmount: 0,
    };

    this.enemies.push(instance);
    return instance;
  }

  getEnemyData(enemyId: string): EnemyData | undefined {
    return ENEMY_MAP[enemyId];
  }

  computeStats(enemy: EnemyInstance): EnemyStats {
    return this.modifierEngine.computeEnemyStats(enemy);
  }

  update(
    dt: number,
    livesRef: { value: number }
  ): {
    escaped: EnemyInstance[];
    floatingTexts: FloatingText[];
    particles: Particle[];
  } {
    const escaped: EnemyInstance[] = [];
    const floatingTexts: FloatingText[] = [];
    const particles: Particle[] = [];
    const cellSize = this.pathSystem.getCellSize();

    for (const enemy of this.enemies) {
      if (enemy.isDead) continue;

      const stats = this.computeStats(enemy);
      let speed = stats.speed * cellSize;

      if (enemy.slowTimer > 0) {
        enemy.slowTimer -= dt;
        speed *= 1 - enemy.slowAmount;
        if (enemy.slowTimer <= 0) {
          enemy.slowAmount = 0;
        }
      }

      const totalLength = this.pathSystem.getPathLength();
      const deltaProgress = (speed * dt) / totalLength;
      enemy.pathProgress = Math.min(1, enemy.pathProgress + deltaProgress);

      const { position, segmentIndex } = this.pathSystem.getPositionAlongPath(enemy.pathProgress);
      enemy.position = position;
      enemy.pathIndex = segmentIndex;

      if (this.pathSystem.isAtEnd(enemy.pathProgress)) {
        enemy.isDead = true;
        escaped.push(enemy);
        livesRef.value -= this.isBoss(enemy) ? 5 : 1;
      }
    }

    return { escaped, floatingTexts, particles };
  }

  applyDamage(
    enemy: EnemyInstance,
    damage: number,
    armorPierce: number = 0
  ): { killed: boolean; actualDamage: number } {
    if (enemy.isDead) return { killed: false, actualDamage: 0 };

    const stats = this.computeStats(enemy);
    const effectiveArmor = Math.max(0, stats.armor - armorPierce);
    const actualDamage = Math.max(1, damage - effectiveArmor * 0.5);

    enemy.hp -= actualDamage;

    if (enemy.hp <= 0) {
      enemy.isDead = true;
      return { killed: true, actualDamage };
    }
    return { killed: false, actualDamage };
  }

  applySlow(enemy: EnemyInstance, factor: number, duration: number = 2): void {
    if (enemy.isDead) return;
    enemy.slowAmount = Math.max(enemy.slowAmount, factor);
    enemy.slowTimer = Math.max(enemy.slowTimer, duration);
  }

  applyGlobalDamage(
    damage: number,
    floatingTexts: FloatingText[],
    particles: Particle[]
  ): number {
    let killCount = 0;
    for (const enemy of this.enemies) {
      if (enemy.isDead) continue;
      const result = this.applyDamage(enemy, damage, 999);
      floatingTexts.push({
        id: `ft_${Date.now()}_${Math.random()}`,
        text: `-${damage.toFixed(0)}`,
        position: { ...enemy.position },
        color: '#ef4444',
        createdAt: Date.now(),
        duration: 800,
      });
      if (result.killed) {
        killCount++;
        for (let i = 0; i < 8; i++) {
          const angle = (Math.PI * 2 * i) / 8;
          particles.push({
            id: `p_${Date.now()}_${Math.random()}`,
            position: { ...enemy.position },
            velocity: {
              x: Math.cos(angle) * 80,
              y: Math.sin(angle) * 80,
            },
            color: this.getEnemyData(enemy.enemyId)?.color ?? '#ef4444',
            size: 3,
            life: 0.6,
            maxLife: 0.6,
          });
        }
      }
    }
    return killCount;
  }

  handleProjectileHit(
    projectile: Projectile,
    floatingTexts: FloatingText[],
    particles: Particle[]
  ): { killed: boolean; goldEarned: number } {
    let goldEarned = 0;
    let killed = false;

    const cellSize = this.pathSystem.getCellSize();

    if (projectile.splashRadius) {
      for (const enemy of this.enemies) {
        if (enemy.isDead) continue;
        const dx = enemy.position.x - projectile.targetPos.x;
        const dy = enemy.position.y - projectile.targetPos.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist <= projectile.splashRadius) {
          const falloff = 1 - dist / projectile.splashRadius;
          const dmg = projectile.damage * (0.5 + 0.5 * falloff);
          const result = this.applyDamage(enemy, dmg, projectile.armorPierce ?? 0);
          floatingTexts.push({
            id: `ft_${Date.now()}_${Math.random()}`,
            text: `-${dmg.toFixed(0)}`,
            position: { ...enemy.position },
            color: '#f59e0b',
            createdAt: Date.now(),
            duration: 800,
          });
          if (result.killed) {
            killed = true;
            const data = this.getEnemyData(enemy.enemyId);
            goldEarned += this.modifierEngine.computeGoldPerKill(data?.stats.reward ?? 5);
            this.spawnDeathParticles(enemy, particles);
          }
        }
      }
    } else {
      const target = this.enemies.find((e) => e.uid === projectile.targetUid);
      if (target && !target.isDead) {
        const result = this.applyDamage(target, projectile.damage, projectile.armorPierce ?? 0);
        floatingTexts.push({
          id: `ft_${Date.now()}_${Math.random()}`,
          text: `-${projectile.damage.toFixed(0)}`,
          position: { ...target.position },
          color: '#ffffff',
          createdAt: Date.now(),
          duration: 800,
        });
        if (projectile.slowFactor) {
          this.applySlow(target, projectile.slowFactor, 2.5);
        }
        if (result.killed) {
          killed = true;
          const data = this.getEnemyData(target.enemyId);
          goldEarned += this.modifierEngine.computeGoldPerKill(data?.stats.reward ?? 5);
          this.spawnDeathParticles(target, particles);
        }
      }
    }

    return { killed, goldEarned };
  }

  private spawnDeathParticles(enemy: EnemyInstance, particles: Particle[]): void {
    const data = this.getEnemyData(enemy.enemyId);
    const count = data?.isBoss ? 20 : data?.isElite ? 12 : 6;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 50 + Math.random() * 100;
      particles.push({
        id: `p_${Date.now()}_${Math.random()}`,
        position: { ...enemy.position },
        velocity: {
          x: Math.cos(angle) * speed,
          y: Math.sin(angle) * speed,
        },
        color: data?.color ?? '#ef4444',
        size: data?.isBoss ? 5 : data?.isElite ? 4 : 3,
        life: 0.5 + Math.random() * 0.3,
        maxLife: 0.8,
      });
    }
  }

  clearDead(): EnemyInstance[] {
    const dead = this.enemies.filter((e) => e.isDead);
    this.enemies = this.enemies.filter((e) => !e.isDead);
    return dead;
  }

  reset(): void {
    this.enemies = [];
  }

  private isBoss(enemy: EnemyInstance): boolean {
    const data = this.getEnemyData(enemy.enemyId);
    return !!data?.isBoss;
  }
}
