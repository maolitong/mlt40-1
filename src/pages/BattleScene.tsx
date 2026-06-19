import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useBattleStore, useMetaStore } from '@/store';
import { TOWERS, TOWER_MAP } from '@/data';
import { TowerInfo } from '@/components/TowerInfo';
import { CardDisplay } from '@/components/CardDisplay';
import { Point } from '@/types';
import {
  Heart, Coins, Play, Pause, FastForward, Home, SkipForward,
  Trophy, Skull, AlertTriangle, Crown, ChevronLeft, Trash2, Sparkles
} from 'lucide-react';

export default function BattleScene() {
  const { levelId } = useParams<{ levelId: string }>();
  const navigate = useNavigate();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const [selectedTowerInstance, setSelectedTowerInstance] = useState<string | null>(null);

  const {
    state, isInitialized, selectedTowerId, hoveredCell,
    initBattle, cleanup, setSelectedTowerId, setHoveredCell,
    tick, placeTower, sellTower, startWave, selectCard, skipCardSelection,
    setGameSpeed, togglePause,
  } = useBattleStore();

  const { progress, completeLevel, unlockTower, unlockCard } = useMetaStore();

  useEffect(() => {
    if (levelId) {
      initBattle(levelId, progress.unlockedCards);
    }
    return () => cleanup();
  }, [levelId]);

  useEffect(() => {
    if (!isInitialized || !state) return;

    const animate = (time: number) => {
      if (lastTimeRef.current === 0) lastTimeRef.current = time;
      const dt = Math.min(0.05, (time - lastTimeRef.current) / 1000);
      lastTimeRef.current = time;

      tick(dt);
      render();

      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
  }, [isInitialized]);

  useEffect(() => {
    if (state?.phase === 'victory' && levelId) {
      completeLevel(levelId, state.currentWave, state.gold, state.killCount);
      const levelData = useBattleStore.getState().tdCore?.getLevelData();
      if (levelData?.rewards) {
        levelData.rewards.unlockTowers?.forEach((t) => unlockTower(t));
        levelData.rewards.unlockCards?.forEach((c) => unlockCard(c));
      }
    }
  }, [state?.phase]);

  function render() {
    const canvas = canvasRef.current;
    if (!canvas || !state || !isInitialized) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const core = useBattleStore.getState().tdCore;
    if (!core) return;

    const grid = core.getGridSize();
    const cellSize = grid.cellSize;
    const W = grid.cols * cellSize;
    const H = grid.rows * cellSize;

    if (canvas.width !== W) canvas.width = W;
    if (canvas.height !== H) canvas.height = H;

    ctx.fillStyle = '#060d1a';
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = 'rgba(34, 211, 238, 0.06)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= grid.cols; x++) {
      ctx.beginPath();
      ctx.moveTo(x * cellSize, 0);
      ctx.lineTo(x * cellSize, H);
      ctx.stroke();
    }
    for (let y = 0; y <= grid.rows; y++) {
      ctx.beginPath();
      ctx.moveTo(0, y * cellSize);
      ctx.lineTo(W, y * cellSize);
      ctx.stroke();
    }

    const pathPoints = core.pathSystem.getPathWorldPoints();
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.2)';
    ctx.lineWidth = cellSize * 0.85;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(pathPoints[0].x, pathPoints[0].y);
    for (let i = 1; i < pathPoints.length; i++) {
      ctx.lineTo(pathPoints[i].x, pathPoints[i].y);
    }
    ctx.stroke();

    ctx.strokeStyle = 'rgba(34, 211, 238, 0.5)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(pathPoints[0].x, pathPoints[0].y);
    for (let i = 1; i < pathPoints.length; i++) {
      ctx.lineTo(pathPoints[i].x, pathPoints[i].y);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    const startPt = pathPoints[0];
    const endPt = pathPoints[pathPoints.length - 1];
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(startPt.x, startPt.y, cellSize * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#060d1a';
    ctx.font = `bold ${cellSize * 0.25}px Orbitron`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('S', startPt.x, startPt.y);

    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(endPt.x, endPt.y, cellSize * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#060d1a';
    ctx.fillText('E', endPt.x, endPt.y);

    if (selectedTowerId && hoveredCell) {
      const canPlace = core.canPlaceTower(selectedTowerId, hoveredCell);
      const cx = (hoveredCell.x + 0.5) * cellSize;
      const cy = (hoveredCell.y + 0.5) * cellSize;

      const td = TOWER_MAP[selectedTowerId];
      if (td) {
        ctx.fillStyle = canPlace ? 'rgba(34, 197, 94, 0.25)' : 'rgba(239, 68, 68, 0.25)';
        ctx.fillRect(hoveredCell.x * cellSize, hoveredCell.y * cellSize, cellSize, cellSize);
        ctx.strokeStyle = canPlace ? '#22c55e' : '#ef4444';
        ctx.lineWidth = 2;
        ctx.strokeRect(hoveredCell.x * cellSize + 1, hoveredCell.y * cellSize + 1, cellSize - 2, cellSize - 2);

        const rangePx = td.stats.range * cellSize;
        ctx.beginPath();
        ctx.arc(cx, cy, rangePx, 0, Math.PI * 2);
        ctx.fillStyle = canPlace ? 'rgba(34, 211, 238, 0.08)' : 'rgba(239, 68, 68, 0.08)';
        ctx.fill();
        ctx.strokeStyle = canPlace ? 'rgba(34, 211, 238, 0.5)' : 'rgba(239, 68, 68, 0.5)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }

    for (const tower of state.towers) {
      const td = TOWER_MAP[tower.towerId];
      if (!td) continue;

      if (selectedTowerInstance === tower.uid) {
        const stats = core.towerSystem.computeStats(tower);
        const rangePx = stats.range * cellSize;
        ctx.beginPath();
        ctx.arc(tower.position.x, tower.position.y, rangePx, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(34, 211, 238, 0.06)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.4)';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      drawTower(ctx, tower.position.x, tower.position.y, cellSize, td.color, td.shape, tower.angle);
    }

    for (const enemy of state.enemies) {
      if (enemy.isDead) continue;
      const ed = core.enemySystem.getEnemyData(enemy.enemyId);
      if (!ed) continue;

      const sizePx = ed.size * cellSize;

      if (enemy.slowTimer > 0) {
        ctx.fillStyle = 'rgba(96, 165, 250, 0.3)';
        ctx.beginPath();
        ctx.arc(enemy.position.x, enemy.position.y, sizePx * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = ed.color;
      ctx.shadowColor = ed.color;
      ctx.shadowBlur = ed.isBoss ? 20 : ed.isElite ? 12 : 6;

      if (ed.isBoss) {
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const angle = (Math.PI * 2 * i) / 8;
          const r = i % 2 === 0 ? sizePx : sizePx * 0.7;
          const px = enemy.position.x + Math.cos(angle) * r;
          const py = enemy.position.y + Math.sin(angle) * r;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
      } else if (ed.isElite) {
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const angle = (Math.PI * 2 * i) / 6 - Math.PI / 2;
          const px = enemy.position.x + Math.cos(angle) * sizePx;
          const py = enemy.position.y + Math.sin(angle) * sizePx;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(enemy.position.x, enemy.position.y, sizePx * 0.7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;

      const hpRatio = enemy.hp / enemy.maxHp;
      const hpBarW = sizePx * 1.6;
      const hpBarH = 4;
      const hpBarX = enemy.position.x - hpBarW / 2;
      const hpBarY = enemy.position.y - sizePx - 6;

      ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
      ctx.fillRect(hpBarX, hpBarY, hpBarW, hpBarH);
      const hpColor = hpRatio > 0.5 ? '#22c55e' : hpRatio > 0.25 ? '#f59e0b' : '#ef4444';
      ctx.fillStyle = hpColor;
      ctx.fillRect(hpBarX, hpBarY, hpBarW * hpRatio, hpBarH);
    }

    for (const proj of state.projectiles) {
      ctx.fillStyle = proj.color;
      ctx.shadowColor = proj.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(proj.position.x, proj.position.y, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    for (const p of state.particles) {
      const alpha = p.life / p.maxLife;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.position.x - p.size / 2, p.position.y - p.size / 2, p.size, p.size);
    }
    ctx.globalAlpha = 1;

    const now = Date.now();
    for (const ft of state.floatingTexts) {
      const t = (now - ft.createdAt) / ft.duration;
      if (t > 1) continue;
      ctx.globalAlpha = 1 - t;
      ctx.fillStyle = ft.color;
      ctx.font = 'bold 14px JetBrains Mono';
      ctx.textAlign = 'center';
      ctx.fillText(ft.text, ft.position.x, ft.position.y);
    }
    ctx.globalAlpha = 1;
  }

  function drawTower(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    cellSize: number,
    color: string,
    shape: string,
    angle: number
  ) {
    const r = cellSize * 0.35;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 10;

    switch (shape) {
      case 'circle':
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
        break;
      case 'square':
        ctx.fillRect(-r, -r, r * 2, r * 2);
        break;
      case 'triangle':
        ctx.beginPath();
        ctx.moveTo(r, 0);
        ctx.lineTo(-r * 0.6, -r * 0.8);
        ctx.lineTo(-r * 0.6, r * 0.8);
        ctx.closePath();
        ctx.fill();
        break;
      case 'diamond':
        ctx.beginPath();
        ctx.moveTo(r, 0);
        ctx.lineTo(0, r);
        ctx.lineTo(-r, 0);
        ctx.lineTo(0, -r);
        ctx.closePath();
        ctx.fill();
        break;
    }

    ctx.shadowBlur = 0;
    ctx.fillStyle = '#060d1a';
    ctx.fillRect(r * 0.4, -2, r * 0.8, 4);

    ctx.restore();
  }

  function handleCanvasClick(e: React.MouseEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas || !state || !isInitialized) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const wx = (e.clientX - rect.left) * scaleX;
    const wy = (e.clientY - rect.top) * scaleY;
    const core = useBattleStore.getState().tdCore;
    if (!core) return;

    const cellSize = core.getGridSize().cellSize;
    const gx = Math.floor(wx / cellSize);
    const gy = Math.floor(wy / cellSize);

    if (selectedTowerId) {
      placeTower(selectedTowerId, { x: gx, y: gy });
      return;
    }

    const clickedTower = state.towers.find((t) => {
      const dx = t.position.x - wx;
      const dy = t.position.y - wy;
      return Math.sqrt(dx * dx + dy * dy) < cellSize * 0.4;
    });

    setSelectedTowerInstance(clickedTower?.uid ?? null);
  }

  function handleCanvasMove(e: React.MouseEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas || !isInitialized) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const wx = (e.clientX - rect.left) * scaleX;
    const wy = (e.clientY - rect.top) * scaleY;
    const core = useBattleStore.getState().tdCore;
    if (!core) return;
    const cellSize = core.getGridSize().cellSize;
    setHoveredCell({ x: Math.floor(wx / cellSize), y: Math.floor(wy / cellSize) });
  }

  function handleCanvasLeave() {
    setHoveredCell(null);
  }

  if (!isInitialized || !state) {
    return (
      <div className="w-full h-full flex items-center justify-center grid-bg">
        <div className="text-neon-cyan font-display text-xl animate-pulse">加载中...</div>
      </div>
    );
  }

  const core = useBattleStore.getState().tdCore;
  const levelData = core?.getLevelData();
  const availableTowers = TOWERS.filter((t) => progress.unlockedTowers.includes(t.id));
  const selectedInst = state.towers.find((t) => t.uid === selectedTowerInstance);

  return (
    <div className="w-full h-full flex bg-deep-space overflow-hidden">
      <div className="w-64 flex-shrink-0 glass-panel border-r border-neon-cyan/15 flex flex-col p-3 gap-3 overflow-y-auto">
        <div className="flex items-center justify-between">
          <button onClick={() => navigate('/')} className="btn-neon !py-2 !px-3 !text-xs flex items-center gap-1">
            <ChevronLeft className="w-4 h-4" />
            返回
          </button>
        </div>

        <div className="glass-panel rounded-lg p-3 space-y-2">
          <h2 className="font-display font-bold text-neon-cyan text-sm">{levelData?.name}</h2>

          <div className="flex items-center gap-2">
            <Heart className="w-4 h-4 text-neon-red" />
            <div className="flex-1 h-3 bg-deep-space rounded-full overflow-hidden">
              <div
                className={state.lives > 10 ? 'hp-bar' : state.lives > 5 ? 'hp-bar-mid' : 'hp-bar-low'}
                style={{ width: `${Math.max(0, (state.lives / (levelData?.startLives ?? 20)) * 100)}%`, height: '100%' }}
              />
            </div>
            <span className="font-display font-bold text-white text-sm w-8 text-right">{state.lives}</span>
          </div>

          <div className="flex items-center gap-2">
            <Coins className="w-4 h-4 text-amber-gold" />
            <span className="font-display font-bold text-amber-gold text-sm">{state.gold}</span>
            <span className="text-[10px] text-slate-500 ml-auto font-body">击杀 {state.killCount}</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] text-slate-400 font-display uppercase">波次</span>
            <div className="flex-1 h-2 bg-deep-space rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-neon-cyan to-neon-cyan-2 shadow-neon-cyan"
                style={{ width: `${(state.currentWave / state.totalWaves) * 100}%`, height: '100%' }}
              />
            </div>
            <span className="font-display font-bold text-neon-cyan text-xs">{state.currentWave}/{state.totalWaves}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {state.phase === 'preparation' && (
            <button onClick={startWave} className="btn-gold flex-1 !py-2 !text-xs flex items-center justify-center gap-1">
              <Play className="w-4 h-4" />
              {core?.waveSystem.isNextWaveBoss() ? 'BOSS 战!' : core?.waveSystem.isNextWaveElite() ? '精英波!' : '开始波次'}
            </button>
          )}
          {state.phase === 'wave_active' && (
            <span className="flex-1 text-center text-neon-red font-display text-xs animate-pulse py-2 bg-neon-red/10 rounded border border-neon-red/30">
              <AlertTriangle className="w-3 h-3 inline mr-1" />
              战斗中...
            </span>
          )}
          <button onClick={() => togglePause()} className="btn-neon !py-2 !px-2">
            {state.isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
          </button>
          <button
            onClick={() => setGameSpeed(state.gameSpeed === 1 ? 2 : state.gameSpeed === 2 ? 3 : 1)}
            className="btn-neon !py-2 !px-2 !text-xs font-bold"
          >
            {state.gameSpeed}x
          </button>
        </div>

        {selectedInst ? (
          <div className="space-y-2">
            <TowerInfo
              towerData={TOWER_MAP[selectedInst.towerId]!}
              instance={selectedInst}
              globalModifiers={state.globalModifiers}
            />
            <button
              onClick={() => {
                sellTower(selectedInst.uid);
                setSelectedTowerInstance(null);
              }}
              className="btn-danger w-full !py-2 !text-xs flex items-center justify-center gap-1"
            >
              <Trash2 className="w-4 h-4" />
              出售 (+{Math.floor((TOWER_MAP[selectedInst.towerId]?.cost ?? 0) * 0.6)}金)
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            <h3 className="font-display text-xs text-slate-400 uppercase tracking-wider px-1">选择塔建造</h3>
            <div className="space-y-2">
              {availableTowers.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setSelectedTowerId(selectedTowerId === t.id ? null : t.id)}
                  disabled={state.gold < t.cost}
                  className={`w-full text-left transition-all ${selectedTowerId === t.id ? 'ring-2 ring-neon-cyan' : ''}`}
                >
                  <TowerInfo towerData={t} compact />
                </button>
              ))}
            </div>
          </div>
        )}

        {state.selectedCards.length > 0 && (
          <div className="mt-auto">
            <h3 className="font-display text-xs text-slate-400 uppercase tracking-wider px-1 mb-2">已选卡牌 ({state.selectedCards.length})</h3>
            <div className="flex flex-wrap gap-1">
              {state.selectedCards.map((c, i) => (
                <div
                  key={i}
                  className={`text-[10px] px-2 py-1 rounded border font-display
                    ${c.rarity === 'epic' ? 'border-neon-purple/50 text-neon-purple bg-neon-purple/10' :
                      c.rarity === 'rare' ? 'border-neon-cyan/50 text-neon-cyan bg-neon-cyan/10' :
                      'border-slate-600/50 text-slate-400 bg-slate-600/10'}`}
                >
                  {c.name}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex-1 relative flex items-center justify-center overflow-auto grid-bg">
        <canvas
          ref={canvasRef}
          onClick={handleCanvasClick}
          onMouseMove={handleCanvasMove}
          onMouseLeave={handleCanvasLeave}
          className="max-w-full max-h-full shadow-glass border border-neon-cyan/20 rounded-lg"
          style={{ cursor: selectedTowerId ? 'crosshair' : 'pointer' }}
        />

        {state.phase === 'card_selection' && (
          <div className="absolute inset-0 bg-deep-space/80 backdrop-blur-sm flex items-center justify-center z-20">
            <div className="flex flex-col items-center gap-6">
              <h2 className="font-display text-3xl font-bold text-amber-gold animate-glow">
                <Sparkles className="w-7 h-7 inline mr-2" />
                选择一张卡牌
              </h2>
              <div className="flex items-end gap-6">
                {state.cardChoices.map((card, i) => (
                  <CardDisplay key={card.id} card={card} size="lg" index={i} onClick={() => selectCard(i)} />
                ))}
              </div>
              <button onClick={skipCardSelection} className="btn-neon !text-sm">
                跳过 (+30 金币)
              </button>
            </div>
          </div>
        )}

        {state.phase === 'victory' && (
          <div className="absolute inset-0 victory-flash flex items-center justify-center z-20">
            <div className="glass-panel-gold rounded-xl p-10 text-center max-w-md">
              <Trophy className="w-20 h-20 text-amber-gold mx-auto mb-4 animate-glow" />
              <h2 className="font-display text-4xl font-black text-amber-gold mb-2">胜利!</h2>
              <p className="text-slate-300 mb-6 font-body">{levelData?.name} 已通关</p>
              <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
                <div className="glass-panel rounded-lg p-3">
                  <p className="text-slate-400 text-xs mb-1">击杀</p>
                  <p className="font-display font-bold text-2xl text-neon-cyan">{state.killCount}</p>
                </div>
                <div className="glass-panel rounded-lg p-3">
                  <p className="text-slate-400 text-xs mb-1">剩余金币</p>
                  <p className="font-display font-bold text-2xl text-amber-gold">{state.gold}</p>
                </div>
              </div>
              {levelData?.rewards && (levelData.rewards.unlockTowers?.length || levelData.rewards.unlockCards?.length) && (
                <div className="glass-panel rounded-lg p-3 mb-6">
                  <p className="text-xs text-slate-400 mb-2 font-display uppercase tracking-wider">解锁奖励</p>
                  <div className="flex flex-wrap gap-2 justify-center">
                    {levelData.rewards.unlockTowers?.map((t) => (
                      <span key={t} className="text-xs px-2 py-1 bg-neon-cyan/10 border border-neon-cyan/40 text-neon-cyan rounded font-display">
                        {TOWER_MAP[t]?.name ?? t}
                      </span>
                    ))}
                    {levelData.rewards.unlockCards?.map((c) => (
                      <span key={c} className="text-xs px-2 py-1 bg-neon-purple/10 border border-neon-purple/40 text-neon-purple rounded font-display">
                        新卡牌
                      </span>
                    ))}
                  </div>
                </div>
              )}
              <div className="flex items-center gap-3 justify-center">
                <button onClick={() => navigate('/')} className="btn-neon flex items-center gap-2">
                  <Home className="w-4 h-4" />
                  返回主菜单
                </button>
              </div>
            </div>
          </div>
        )}

        {state.phase === 'defeat' && (
          <div className="absolute inset-0 bg-deep-space/90 flex items-center justify-center z-20">
            <div className="glass-panel rounded-xl p-10 text-center max-w-md border-neon-red/40">
              <Skull className="w-20 h-20 text-neon-red mx-auto mb-4" />
              <h2 className="font-display text-4xl font-black text-neon-red mb-2">防线失守</h2>
              <p className="text-slate-300 mb-6 font-body">坚持到了第 {state.currentWave} 波</p>
              <div className="flex items-center gap-3 justify-center">
                <button
                  onClick={() => {
                    cleanup();
                    if (levelId) initBattle(levelId, progress.unlockedCards);
                  }}
                  className="btn-gold flex items-center gap-2"
                >
                  <SkipForward className="w-4 h-4" />
                  重新开始
                </button>
                <button onClick={() => navigate('/')} className="btn-neon flex items-center gap-2">
                  <Home className="w-4 h-4" />
                  主菜单
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
