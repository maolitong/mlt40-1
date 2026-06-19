import {
  LevelData,
  Point,
  Projectile,
  FloatingText,
  Particle,
  TowerInstance,
  GamePhase,
  BattleState,
  Card,
  Modifier,
} from '@/types';
import { PathSystem } from './PathSystem';
import { TowerSystem } from './TowerSystem';
import { EnemySystem } from './EnemySystem';
import { WaveSystem } from './WaveSystem';
import { ModifierEngine } from '../modifiers';
import { getRandomCards } from '../modifiers/CardEffect';
import { LEVEL_MAP } from '@/data';

export class TDCore {
  private levelData: LevelData;
  public pathSystem: PathSystem;
  public towerSystem: TowerSystem;
  public enemySystem: EnemySystem;
  public waveSystem: WaveSystem;
  public modifierEngine: ModifierEngine;

  private gold: number;
  private lives: number;
  private phase: GamePhase = 'preparation';
  private projectiles: Projectile[] = [];
  private floatingTexts: FloatingText[] = [];
  private particles: Particle[] = [];
  private killCount: number = 0;
  private elapsed: number = 0;
  private cardChoices: Card[] = [];
  private selectedCards: Card[] = [];
  private unlockedCardIds: string[];
  private gameSpeed: number = 1;
  private isPaused: boolean = false;

  constructor(levelId: string, unlockedCardIds?: string[], unlockedTowerIds?: string[]) {
    const data = LEVEL_MAP[levelId];
    if (!data) throw new Error(`Level ${levelId} not found`);
    this.levelData = data;

    this.gold = data.startGold;
    this.lives = data.startLives;

    this.pathSystem = new PathSystem(data.path, data.gridSize.cellSize);
    this.modifierEngine = new ModifierEngine();
    this.towerSystem = new TowerSystem(this.pathSystem, this.modifierEngine);
    this.enemySystem = new EnemySystem(this.pathSystem, this.modifierEngine);
    this.waveSystem = new WaveSystem(data);

    this.unlockedCardIds = unlockedCardIds ?? [];
    if (this.unlockedCardIds.length === 0) {
      this.unlockedCardIds = getDefaultCardIds();
    }
  }

  getLevelData(): LevelData {
    return this.levelData;
  }

  getState(): BattleState {
    return {
      levelId: this.levelData.id,
      phase: this.phase,
      currentWave: this.waveSystem.getCurrentWaveNumber(),
      totalWaves: this.waveSystem.getTotalWaves(),
      gold: this.gold,
      lives: this.lives,
      selectedTowerId: null,
      hoveredCell: null,
      towers: this.towerSystem.getTowers(),
      enemies: this.enemySystem.getEnemies(),
      projectiles: [...this.projectiles],
      floatingTexts: [...this.floatingTexts],
      particles: [...this.particles],
      globalModifiers: this.modifierEngine.getGlobalModifiers(),
      selectedCards: [...this.selectedCards],
      cardChoices: [...this.cardChoices],
      gameSpeed: this.gameSpeed,
      isPaused: this.isPaused,
      killCount: this.killCount,
      elapsed: this.elapsed,
    };
  }

  getGold(): number {
    return this.gold;
  }

  getLives(): number {
    return this.lives;
  }

  getPhase(): GamePhase {
    return this.phase;
  }

  setPhase(phase: GamePhase): void {
    this.phase = phase;
  }

  setGameSpeed(speed: number): void {
    this.gameSpeed = speed;
  }

  getGameSpeed(): number {
    return this.gameSpeed;
  }

  togglePause(): boolean {
    this.isPaused = !this.isPaused;
    if (this.isPaused && this.phase !== 'victory' && this.phase !== 'defeat') {
      this.phase = 'paused';
    } else if (!this.isPaused && this.phase === 'paused') {
      this.phase = this.waveSystem.isActive() ? 'wave_active' : 'preparation';
    }
    return this.isPaused;
  }

  placeTower(towerId: string, gridPos: Point): boolean {
    const towerData = this.towerSystem.getTowerData(towerId);
    if (!towerData) return false;
    if (this.gold < towerData.cost) return false;
    if (!this.towerSystem.canPlaceAt(gridPos)) return false;

    const tower = this.towerSystem.placeTower(towerId, gridPos);
    if (tower) {
      this.gold -= towerData.cost;
      return true;
    }
    return false;
  }

  canPlaceTower(towerId: string, gridPos: Point): boolean {
    const towerData = this.towerSystem.getTowerData(towerId);
    if (!towerData) return false;
    if (this.gold < towerData.cost) return false;
    return this.towerSystem.canPlaceAt(gridPos);
  }

  sellTower(uid: string): number {
    const tower = this.towerSystem.removeTower(uid);
    if (!tower) return 0;
    const towerData = this.towerSystem.getTowerData(tower.towerId);
    const refund = Math.floor((towerData?.cost ?? 0) * 0.6);
    this.gold += refund;
    return refund;
  }

  startWave(): boolean {
    if (this.phase !== 'preparation') return false;
    const result = this.waveSystem.startNextWave();
    if (!result.success) return false;
    this.modifierEngine.setCurrentWave(this.waveSystem.getCurrentWaveNumber());
    this.modifierEngine.onWaveStart();
    this.phase = 'wave_active';
    return true;
  }

  update(dtRaw: number): BattleState {
    if (this.isPaused || this.phase === 'victory' || this.phase === 'defeat' || this.phase === 'card_selection') {
      return this.getState();
    }

    const dt = dtRaw * this.gameSpeed;
    this.elapsed += dt;

    if (this.phase === 'wave_active') {
      const toSpawn = this.waveSystem.update(dt);
      for (const enemyType of toSpawn) {
        this.enemySystem.spawnEnemy(enemyType);
      }

      const livesRef = { value: this.lives };
      this.enemySystem.update(dt, livesRef);
      this.lives = livesRef.value;

      this.towerSystem.update(dt, this.enemySystem.getAliveEnemies(), this.projectiles);
      this.updateProjectiles(dt);

      if (this.lives <= 0) {
        this.phase = 'defeat';
        return this.getState();
      }

      const aliveCount = this.enemySystem.getAliveEnemies().length;
      if (this.waveSystem.allSpawned() && aliveCount === 0) {
        this.endWave();
      }
    }

    this.updateFloatingTexts(dt);
    this.updateParticles(dt);
    this.enemySystem.clearDead();

    return this.getState();
  }

  private endWave(): void {
    this.waveSystem.endWave();
    this.modifierEngine.onWaveEnd();

    if (!this.waveSystem.hasMoreWaves()) {
      this.phase = 'victory';
    } else {
      this.phase = 'card_selection';
      this.generateCardChoices();
    }
  }

  private generateCardChoices(): void {
    const selectedCardIds = this.selectedCards.map((c) => c.id);
    this.cardChoices = getRandomCards(3, this.unlockedCardIds, selectedCardIds);
  }

  selectCard(cardIndex: number): boolean {
    if (this.phase !== 'card_selection') return false;
    if (cardIndex < 0 || cardIndex >= this.cardChoices.length) return false;

    const card = this.cardChoices[cardIndex];
    this.selectedCards.push(card);

    const result = this.modifierEngine.applyCard(card);

    if (result.instantGold > 0) {
      this.gold += result.instantGold;
    }
    if (result.instantLives > 0) {
      this.lives += result.instantLives;
    }
    if (result.shouldTargetAllEnemies && result.instantDamage > 0) {
      const killCount = this.enemySystem.applyGlobalDamage(
        result.instantDamage,
        this.floatingTexts,
        this.particles
      );
      this.killCount += killCount;
    }

    this.cardChoices = [];
    this.phase = 'preparation';
    return true;
  }

  skipCardSelection(): boolean {
    if (this.phase !== 'card_selection') return false;
    this.cardChoices = [];
    this.gold += 30;
    this.phase = 'preparation';
    return true;
  }

  private updateProjectiles(dt: number): void {
    const remaining: Projectile[] = [];
    const aliveEnemies = this.enemySystem.getAliveEnemies();

    for (const proj of this.projectiles) {
      const target = aliveEnemies.find((e) => e.uid === proj.targetUid);
      if (target) {
        proj.targetPos = { ...target.position };
      }

      const dx = proj.targetPos.x - proj.position.x;
      const dy = proj.targetPos.y - proj.position.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const moveDist = proj.speed * dt;

      if (dist <= moveDist) {
        proj.position = { ...proj.targetPos };
        const { killed, goldEarned } = this.enemySystem.handleProjectileHit(
          proj,
          this.floatingTexts,
          this.particles
        );
        if (killed) this.killCount++;
        this.gold += goldEarned;

        for (let i = 0; i < 4; i++) {
          const angle = Math.random() * Math.PI * 2;
          this.particles.push({
            id: `p_${Date.now()}_${Math.random()}`,
            position: { ...proj.position },
            velocity: { x: Math.cos(angle) * 40, y: Math.sin(angle) * 40 },
            color: proj.color,
            size: 2,
            life: 0.3,
            maxLife: 0.3,
          });
        }
      } else {
        proj.position.x += (dx / dist) * moveDist;
        proj.position.y += (dy / dist) * moveDist;
        remaining.push(proj);
      }
    }

    this.projectiles = remaining;
  }

  private updateFloatingTexts(dt: number): void {
    const now = Date.now();
    this.floatingTexts = this.floatingTexts.filter(
      (ft) => now - ft.createdAt < ft.duration
    );
    for (const ft of this.floatingTexts) {
      ft.position.y -= 30 * dt;
    }
  }

  private updateParticles(dt: number): void {
    for (const p of this.particles) {
      p.position.x += p.velocity.x * dt;
      p.position.y += p.velocity.y * dt;
      p.velocity.x *= 0.95;
      p.velocity.y *= 0.95;
      p.life -= dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
  }

  getGridSize(): { cols: number; rows: number; cellSize: number } {
    return this.levelData.gridSize;
  }

  isOnPath(gridPos: Point): boolean {
    return this.pathSystem.isOnPath(gridPos);
  }

  getTowers(): TowerInstance[] {
    return this.towerSystem.getTowers();
  }

  getCardChoices(): Card[] {
    return this.cardChoices;
  }

  getSelectedCards(): Card[] {
    return this.selectedCards;
  }

  getGlobalModifiers(): Modifier[] {
    return this.modifierEngine.getGlobalModifiers();
  }
}

function getDefaultCardIds(): string[] {
  const { CARDS } = require('@/data');
  return CARDS.filter((c: Card) => c.rarity === 'common').map((c: Card) => c.id);
}
