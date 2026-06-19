import { WaveData, LevelData, EnemySpawnConfig } from '@/types';

interface SpawnQueueItem {
  enemyType: string;
  spawnTime: number;
}

export class WaveSystem {
  private waves: WaveData[] = [];
  private currentWaveIndex: number = -1;
  private spawnQueue: SpawnQueueItem[] = [];
  private waveStartTime: number = 0;
  private isWaveActive: boolean = false;
  private totalWaves: number = 0;

  constructor(levelData: LevelData) {
    this.waves = levelData.waves;
    this.totalWaves = levelData.waves.length;
  }

  getTotalWaves(): number {
    return this.totalWaves;
  }

  getCurrentWaveIndex(): number {
    return this.currentWaveIndex;
  }

  getCurrentWaveNumber(): number {
    return this.currentWaveIndex + 1;
  }

  getCurrentWave(): WaveData | null {
    if (this.currentWaveIndex < 0 || this.currentWaveIndex >= this.waves.length) {
      return null;
    }
    return this.waves[this.currentWaveIndex];
  }

  isActive(): boolean {
    return this.isWaveActive;
  }

  hasMoreWaves(): boolean {
    return this.currentWaveIndex < this.waves.length - 1;
  }

  isCurrentWaveElite(): boolean {
    return this.getCurrentWave()?.isEliteWave ?? false;
  }

  isCurrentWaveBoss(): boolean {
    return this.getCurrentWave()?.isBossWave ?? false;
  }

  isNextWaveElite(): boolean {
    const next = this.waves[this.currentWaveIndex + 1];
    return next?.isEliteWave ?? false;
  }

  isNextWaveBoss(): boolean {
    const next = this.waves[this.currentWaveIndex + 1];
    return next?.isBossWave ?? false;
  }

  startNextWave(): {
    success: boolean;
    waveNumber: number;
    isElite: boolean;
    isBoss: boolean;
    totalEnemies: number;
  } {
    if (this.isWaveActive) {
      return { success: false, waveNumber: -1, isElite: false, isBoss: false, totalEnemies: 0 };
    }
    if (!this.hasMoreWaves()) {
      return { success: false, waveNumber: -1, isElite: false, isBoss: false, totalEnemies: 0 };
    }

    this.currentWaveIndex++;
    this.waveStartTime = 0;
    this.isWaveActive = true;
    this.spawnQueue = [];

    const wave = this.getCurrentWave()!;
    let totalEnemies = 0;

    for (const spawn of wave.enemies) {
      this.queueEnemySpawns(spawn);
      totalEnemies += spawn.count;
    }

    this.spawnQueue.sort((a, b) => a.spawnTime - b.spawnTime);

    return {
      success: true,
      waveNumber: this.getCurrentWaveNumber(),
      isElite: wave.isEliteWave ?? false,
      isBoss: wave.isBossWave ?? false,
      totalEnemies,
    };
  }

  private queueEnemySpawns(spawn: EnemySpawnConfig): void {
    const baseDelay = spawn.delay ?? 0;
    for (let i = 0; i < spawn.count; i++) {
      this.spawnQueue.push({
        enemyType: spawn.type,
        spawnTime: baseDelay + i * spawn.interval,
      });
    }
  }

  update(dt: number): string[] {
    if (!this.isWaveActive) return [];

    this.waveStartTime += dt;
    const toSpawn: string[] = [];

    while (
      this.spawnQueue.length > 0 &&
      this.spawnQueue[0].spawnTime <= this.waveStartTime
    ) {
      const item = this.spawnQueue.shift()!;
      toSpawn.push(item.enemyType);
    }

    return toSpawn;
  }

  endWave(): void {
    this.isWaveActive = false;
    this.spawnQueue = [];
  }

  allSpawned(): boolean {
    return this.spawnQueue.length === 0;
  }

  setCurrentWave(index: number): void {
    if (index >= 0 && index < this.waves.length) {
      this.currentWaveIndex = index - 1;
    }
  }

  reset(): void {
    this.currentWaveIndex = -1;
    this.spawnQueue = [];
    this.waveStartTime = 0;
    this.isWaveActive = false;
  }
}
