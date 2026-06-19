import { Link } from 'react-router-dom';
import { useEditorStore } from '@/store';
import { TOWERS, CARDS, ENEMIES, LEVELS } from '@/data';
import { Point, EnemySpawnConfig } from '@/types';
import { useState, useRef, useEffect } from 'react';
import {
  ChevronLeft, Map, Waves, Gift, FileJson, Plus, Trash2, Save,
  FolderDown, FolderUp, RotateCcw, Star, Crown, Edit2, Check,
  Target, Sparkles
} from 'lucide-react';

type EditorTab = 'path' | 'waves' | 'rewards' | 'json';

export default function LevelEditor() {
  const {
    level, activeTab, isDirty,
    setActiveTab, createNewLevel, loadPresetLevel,
    setLevelName, setLevelDescription, setGridSize, setStartGold, setStartLives,
    setIsElite, setIsBoss,
    addPathPoint, updatePathPoint, removePathPoint, clearPath,
    addWave, updateWave, removeWave, addEnemySpawn, updateEnemySpawn, removeEnemySpawn,
    addRewardTower, removeRewardTower, addRewardCard, removeRewardCard,
    exportJson, importJson,
  } = useEditorStore();

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [jsonImport, setJsonImport] = useState('');
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [editingPoint, setEditingPoint] = useState<number | null>(null);
  const [tempX, setTempX] = useState('');
  const [tempY, setTempY] = useState('');

  useEffect(() => {
    renderPathPreview();
  }, [level, activeTab]);

  function renderPathPreview() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { cols, rows, cellSize } = level.gridSize;
    const W = cols * cellSize;
    const H = rows * cellSize;
    const scaleX = canvas.width / W;
    const scaleY = canvas.height / H;
    const scale = Math.min(scaleX, scaleY);
    const offsetX = (canvas.width - W * scale) / 2;
    const offsetY = (canvas.height - H * scale) / 2;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#060d1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);

    ctx.strokeStyle = 'rgba(34, 211, 238, 0.08)';
    ctx.lineWidth = 1 / scale;
    for (let x = 0; x <= cols; x++) {
      ctx.beginPath();
      ctx.moveTo(x * cellSize, 0);
      ctx.lineTo(x * cellSize, H);
      ctx.stroke();
    }
    for (let y = 0; y <= rows; y++) {
      ctx.beginPath();
      ctx.moveTo(0, y * cellSize);
      ctx.lineTo(W, y * cellSize);
      ctx.stroke();
    }

    if (level.path.length > 1) {
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.25)';
      ctx.lineWidth = cellSize * 0.7;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      const first = level.path[0];
      ctx.moveTo((first.x + 0.5) * cellSize, (first.y + 0.5) * cellSize);
      for (let i = 1; i < level.path.length; i++) {
        const p = level.path[i];
        ctx.lineTo((p.x + 0.5) * cellSize, (p.y + 0.5) * cellSize);
      }
      ctx.stroke();

      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 2 / scale;
      ctx.setLineDash([6 / scale, 4 / scale]);
      ctx.beginPath();
      ctx.moveTo((first.x + 0.5) * cellSize, (first.y + 0.5) * cellSize);
      for (let i = 1; i < level.path.length; i++) {
        const p = level.path[i];
        ctx.lineTo((p.x + 0.5) * cellSize, (p.y + 0.5) * cellSize);
      }
      ctx.stroke();
      ctx.setLineDash([]);
    }

    level.path.forEach((p, i) => {
      const cx = (p.x + 0.5) * cellSize;
      const cy = (p.y + 0.5) * cellSize;
      const isFirst = i === 0;
      const isLast = i === level.path.length - 1;

      ctx.fillStyle = isFirst ? '#22c55e' : isLast ? '#ef4444' : '#f59e0b';
      ctx.beginPath();
      ctx.arc(cx, cy, cellSize * 0.25, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#060d1a';
      ctx.font = `bold ${cellSize * 0.22}px Orbitron`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(isFirst ? 'S' : isLast ? 'E' : String(i), cx, cy);
    });
  }

  function handleCanvasClick(e: React.MouseEvent<HTMLCanvasElement>) {
    if (activeTab !== 'path') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const { cols, rows, cellSize } = level.gridSize;
    const W = cols * cellSize;
    const H = rows * cellSize;
    const scaleX = canvas.width / W;
    const scaleY = canvas.height / H;
    const scale = Math.min(scaleX, scaleY);
    const offsetX = (canvas.width - W * scale) / 2;
    const offsetY = (canvas.height - H * scale) / 2;

    const localX = (e.clientX - rect.left - offsetX) / scale;
    const localY = (e.clientY - rect.top - offsetY) / scale;
    const gx = Math.max(0, Math.min(cols, Math.floor(localX / cellSize)));
    const gy = Math.max(0, Math.min(rows, Math.floor(localY / cellSize)));

    if (e.shiftKey) {
      addPathPoint({ x: gx, y: gy });
    }
  }

  const tabs: { id: EditorTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'path', label: '路径', icon: Map },
    { id: 'waves', label: '波次', icon: Waves },
    { id: 'rewards', label: '奖励', icon: Gift },
    { id: 'json', label: 'JSON', icon: FileJson },
  ];

  return (
    <div className="w-full h-full flex flex-col bg-deep-space overflow-hidden">
      <div className="flex items-center gap-4 p-4 border-b border-neon-cyan/15 glass-panel">
        <Link to="/" className="btn-neon !py-2 !px-3 !text-xs flex items-center gap-1">
          <ChevronLeft className="w-4 h-4" />
          返回
        </Link>
        <div>
          <h1 className="font-display text-2xl font-bold text-neon-cyan flex items-center gap-2">
            <Edit2 className="w-6 h-6" />
            关卡编辑器
          </h1>
          {isDirty && <span className="text-[10px] text-amber-gold font-body">* 有未保存的更改</span>}
        </div>
        <div className="ml-auto flex items-center gap-2">
          <select
            onChange={(e) => loadPresetLevel(Number(e.target.value))}
            className="bg-deep-space border border-neon-cyan/30 rounded px-3 py-2 text-sm font-body text-white focus:outline-none focus:border-neon-cyan"
          >
            <option value="">加载预设关卡...</option>
            {LEVELS.map((l, i) => (
              <option key={l.id} value={i}>{l.name}</option>
            ))}
          </select>
          <button onClick={createNewLevel} className="btn-neon !py-2 !px-3 !text-xs flex items-center gap-1">
            <RotateCcw className="w-4 h-4" />
            新建
          </button>
          <button
            onClick={() => {
              const data = exportJson();
              navigator.clipboard?.writeText(data);
              alert('JSON 已复制到剪贴板');
            }}
            className="btn-gold !py-2 !px-3 !text-xs flex items-center gap-1"
          >
            <Save className="w-4 h-4" />
            导出 JSON
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 px-4 py-3 border-b border-neon-cyan/10">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`
              px-4 py-2 rounded font-display text-xs uppercase tracking-wider transition-all
              ${activeTab === id
                ? 'bg-neon-cyan/15 text-neon-cyan border border-neon-cyan/40'
                : 'text-slate-400 hover:text-neon-cyan border border-transparent hover:border-neon-cyan/20'}
            `}
          >
            <Icon className="w-4 h-4 inline mr-2" />
            {label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-hidden flex">
        <div className="flex-1 p-4 overflow-y-auto grid-bg">
          {activeTab === 'path' && (
            <div className="h-full flex flex-col gap-4">
              <div className="glass-panel rounded-lg p-4">
                <h3 className="font-display font-bold text-neon-cyan text-sm mb-3 flex items-center gap-2">
                  <Map className="w-4 h-4" />
                  关卡基础信息
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1 font-display uppercase">关卡名称</label>
                    <input
                      type="text"
                      value={level.name}
                      onChange={(e) => setLevelName(e.target.value)}
                      className="w-full bg-deep-space border border-neon-cyan/30 rounded px-3 py-2 text-sm font-body text-white focus:outline-none focus:border-neon-cyan"
                    />
                  </div>
                  <div className="flex items-end gap-2">
                    <label className="flex items-center gap-2 text-sm text-slate-300 font-body">
                      <input type="checkbox" checked={!!level.isElite} onChange={(e) => setIsElite(e.target.checked)} className="w-4 h-4" />
                      <Star className="w-4 h-4 text-neon-purple" />
                      精英关
                    </label>
                    <label className="flex items-center gap-2 text-sm text-slate-300 font-body">
                      <input type="checkbox" checked={!!level.isBoss} onChange={(e) => setIsBoss(e.target.checked)} className="w-4 h-4" />
                      <Crown className="w-4 h-4 text-neon-red" />
                      Boss 关
                    </label>
                  </div>
                  <div className="col-span-2">
                    <label className="text-xs text-slate-400 block mb-1 font-display uppercase">描述</label>
                    <textarea
                      value={level.description}
                      onChange={(e) => setLevelDescription(e.target.value)}
                      rows={2}
                      className="w-full bg-deep-space border border-neon-cyan/30 rounded px-3 py-2 text-sm font-body text-white focus:outline-none focus:border-neon-cyan resize-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1 font-display uppercase">列数</label>
                    <input
                      type="number"
                      min={4}
                      max={30}
                      value={level.gridSize.cols}
                      onChange={(e) => setGridSize(Number(e.target.value), level.gridSize.rows, level.gridSize.cellSize)}
                      className="w-full bg-deep-space border border-neon-cyan/30 rounded px-3 py-2 text-sm font-body text-white focus:outline-none focus:border-neon-cyan"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1 font-display uppercase">行数</label>
                    <input
                      type="number"
                      min={4}
                      max={20}
                      value={level.gridSize.rows}
                      onChange={(e) => setGridSize(level.gridSize.cols, Number(e.target.value), level.gridSize.cellSize)}
                      className="w-full bg-deep-space border border-neon-cyan/30 rounded px-3 py-2 text-sm font-body text-white focus:outline-none focus:border-neon-cyan"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1 font-display uppercase">起始金币</label>
                    <input
                      type="number"
                      min={0}
                      value={level.startGold}
                      onChange={(e) => setStartGold(Number(e.target.value))}
                      className="w-full bg-deep-space border border-neon-cyan/30 rounded px-3 py-2 text-sm font-body text-white focus:outline-none focus:border-neon-cyan"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1 font-display uppercase">起始生命</label>
                    <input
                      type="number"
                      min={1}
                      value={level.startLives}
                      onChange={(e) => setStartLives(Number(e.target.value))}
                      className="w-full bg-deep-space border border-neon-cyan/30 rounded px-3 py-2 text-sm font-body text-white focus:outline-none focus:border-neon-cyan"
                    />
                  </div>
                </div>
              </div>

              <div className="glass-panel rounded-lg p-4 flex-1 flex flex-col">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-display font-bold text-neon-cyan text-sm flex items-center gap-2">
                    <Map className="w-4 h-4" />
                    路径编辑
                  </h3>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-slate-400 font-body">按住 Shift 点击添加路径点</span>
                    <button onClick={clearPath} className="btn-danger !py-1 !px-2 !text-xs flex items-center gap-1">
                      <Trash2 className="w-3 h-3" />
                      清空
                    </button>
                  </div>
                </div>
                <canvas
                  ref={canvasRef}
                  width={800}
                  height={400}
                  onClick={handleCanvasClick}
                  className="w-full flex-1 rounded border border-neon-cyan/20 bg-deep-space-2"
                  style={{ cursor: activeTab === 'path' ? 'crosshair' : 'default' }}
                />
              </div>
            </div>
          )}

          {activeTab === 'waves' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-neon-cyan text-sm flex items-center gap-2">
                  <Waves className="w-4 h-4" />
                  波次配置 ({level.waves.length})
                </h3>
                <button onClick={addWave} className="btn-gold !py-1.5 !px-3 !text-xs flex items-center gap-1">
                  <Plus className="w-4 h-4" />
                  添加波次
                </button>
              </div>

              {level.waves.map((wave, wIdx) => (
                <div key={wIdx} className="glass-panel rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <h4 className="font-display font-bold text-white text-base">波次 {wave.waveNumber}</h4>
                      <label className="flex items-center gap-1.5 text-xs text-slate-300 font-body">
                        <input
                          type="checkbox"
                          checked={!!wave.isEliteWave}
                          onChange={(e) => updateWave(wIdx, { isEliteWave: e.target.checked })}
                        />
                        <Star className="w-3.5 h-3.5 text-neon-purple" />
                        精英波
                      </label>
                      <label className="flex items-center gap-1.5 text-xs text-slate-300 font-body">
                        <input
                          type="checkbox"
                          checked={!!wave.isBossWave}
                          onChange={(e) => updateWave(wIdx, { isBossWave: e.target.checked })}
                        />
                        <Crown className="w-3.5 h-3.5 text-neon-red" />
                        Boss 波
                      </label>
                    </div>
                    <button onClick={() => removeWave(wIdx)} className="text-neon-red hover:text-red-400 p-1">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <table className="w-full text-xs font-body">
                    <thead>
                      <tr className="text-slate-400 border-b border-slate-700">
                        <th className="text-left py-2 px-2 font-display uppercase text-[10px]">敌人类型</th>
                        <th className="text-left py-2 px-2 font-display uppercase text-[10px]">数量</th>
                        <th className="text-left py-2 px-2 font-display uppercase text-[10px]">间隔(秒)</th>
                        <th className="text-left py-2 px-2 font-display uppercase text-[10px]">延迟(秒)</th>
                        <th className="py-2 px-2 w-10"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {wave.enemies.map((spawn, sIdx) => (
                        <tr key={sIdx} className="border-b border-slate-800">
                          <td className="py-2 px-2">
                            <select
                              value={spawn.type}
                              onChange={(e) => updateEnemySpawn(wIdx, sIdx, { type: e.target.value })}
                              className="bg-deep-space border border-neon-cyan/30 rounded px-2 py-1 text-xs font-body text-white focus:outline-none focus:border-neon-cyan"
                            >
                              {ENEMIES.map((e) => (
                                <option key={e.id} value={e.id}>{e.name}{e.isBoss ? ' (Boss)' : e.isElite ? ' (Elite)' : ''}</option>
                              ))}
                            </select>
                          </td>
                          <td className="py-2 px-2">
                            <input
                              type="number"
                              min={1}
                              value={spawn.count}
                              onChange={(e) => updateEnemySpawn(wIdx, sIdx, { count: Number(e.target.value) })}
                              className="w-20 bg-deep-space border border-neon-cyan/30 rounded px-2 py-1 text-xs font-body text-white focus:outline-none focus:border-neon-cyan"
                            />
                          </td>
                          <td className="py-2 px-2">
                            <input
                              type="number"
                              min={0}
                              step={0.1}
                              value={spawn.interval}
                              onChange={(e) => updateEnemySpawn(wIdx, sIdx, { interval: Number(e.target.value) })}
                              className="w-20 bg-deep-space border border-neon-cyan/30 rounded px-2 py-1 text-xs font-body text-white focus:outline-none focus:border-neon-cyan"
                            />
                          </td>
                          <td className="py-2 px-2">
                            <input
                              type="number"
                              min={0}
                              step={0.1}
                              value={spawn.delay ?? 0}
                              onChange={(e) => updateEnemySpawn(wIdx, sIdx, { delay: Number(e.target.value) })}
                              className="w-20 bg-deep-space border border-neon-cyan/30 rounded px-2 py-1 text-xs font-body text-white focus:outline-none focus:border-neon-cyan"
                            />
                          </td>
                          <td className="py-2 px-2 text-right">
                            <button onClick={() => removeEnemySpawn(wIdx, sIdx)} className="text-neon-red hover:text-red-400">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  <button
                    onClick={() => addEnemySpawn(wIdx, { type: 'grunt', count: 5, interval: 1, delay: 0 })}
                    className="mt-3 btn-neon !py-1 !px-3 !text-xs flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    添加敌人
                  </button>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'rewards' && (
            <div className="grid grid-cols-2 gap-4">
              <div className="glass-panel rounded-lg p-4">
                <h3 className="font-display font-bold text-neon-cyan text-sm mb-3 flex items-center gap-2">
                  <Target className="w-4 h-4" />
                  解锁塔奖励
                </h3>
                <div className="space-y-2">
                  {TOWERS.map((t) => {
                    const selected = level.rewards.unlockTowers?.includes(t.id) ?? false;
                    return (
                      <label
                        key={t.id}
                        className={`flex items-center gap-3 p-2 rounded border cursor-pointer transition-all ${
                          selected
                            ? 'border-neon-cyan/50 bg-neon-cyan/10'
                            : 'border-slate-700 hover:border-slate-600'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={(e) => (e.target.checked ? addRewardTower(t.id) : removeRewardTower(t.id))}
                          className="w-4 h-4"
                        />
                        <div className="w-8 h-8 rounded-full flex-shrink-0" style={{ backgroundColor: t.color, boxShadow: `0 0 8px ${t.color}55` }} />
                        <div>
                          <p className="font-display font-bold text-sm text-white">{t.name}</p>
                          <p className="text-[10px] text-slate-400 font-body">{t.cost} 金</p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="glass-panel rounded-lg p-4">
                <h3 className="font-display font-bold text-neon-purple text-sm mb-3 flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  解锁卡牌奖励
                </h3>
                <div className="space-y-2 max-h-[600px] overflow-y-auto">
                  {CARDS.map((c) => {
                    const selected = level.rewards.unlockCards?.includes(c.id) ?? false;
                    return (
                      <label
                        key={c.id}
                        className={`flex items-center gap-3 p-2 rounded border cursor-pointer transition-all ${
                          selected
                            ? c.rarity === 'epic'
                              ? 'border-neon-purple/50 bg-neon-purple/10'
                              : c.rarity === 'rare'
                              ? 'border-neon-cyan/50 bg-neon-cyan/10'
                              : 'border-slate-500/50 bg-slate-500/10'
                            : 'border-slate-700 hover:border-slate-600'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={(e) => (e.target.checked ? addRewardCard(c.id) : removeRewardCard(c.id))}
                          className="w-4 h-4"
                        />
                        <div className="flex-1 min-w-0">
                          <p className={`font-display font-bold text-sm ${
                            c.rarity === 'epic' ? 'text-neon-purple' : c.rarity === 'rare' ? 'text-neon-cyan' : 'text-white'
                          }`}>
                            {c.name}
                          </p>
                          <p className="text-[10px] text-slate-400 font-body truncate">{c.description}</p>
                        </div>
                        <span className={`text-[9px] px-1.5 py-0.5 rounded font-display uppercase ${
                          c.rarity === 'epic' ? 'bg-neon-purple/20 text-neon-purple border border-neon-purple/40' :
                          c.rarity === 'rare' ? 'bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/40' :
                          'bg-slate-600/20 text-slate-400 border border-slate-600/40'
                        }`}>
                          {c.rarity}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'json' && (
            <div className="grid grid-cols-2 gap-4 h-full">
              <div className="glass-panel rounded-lg p-4 flex flex-col">
                <h3 className="font-display font-bold text-neon-cyan text-sm mb-3 flex items-center gap-2">
                  <FileJson className="w-4 h-4" />
                  JSON 预览（实时）
                </h3>
                <pre className="flex-1 overflow-auto bg-deep-space rounded p-3 text-xs font-body text-neon-green border border-slate-700 whitespace-pre-wrap break-all">
                  {exportJson()}
                </pre>
              </div>
              <div className="glass-panel rounded-lg p-4 flex flex-col">
                <h3 className="font-display font-bold text-amber-gold text-sm mb-3 flex items-center gap-2">
                  <FolderUp className="w-4 h-4" />
                  导入 JSON
                </h3>
                <textarea
                  value={jsonImport}
                  onChange={(e) => setJsonImport(e.target.value)}
                  placeholder="粘贴关卡 JSON 数据..."
                  className="flex-1 bg-deep-space border border-slate-700 rounded p-3 text-xs font-body text-white focus:outline-none focus:border-neon-cyan resize-none font-mono"
                />
                <button
                  onClick={() => {
                    if (importJson(jsonImport)) {
                      setJsonImport('');
                    } else {
                      alert('导入失败：无效的 JSON 数据');
                    }
                  }}
                  className="btn-gold mt-3 !text-xs flex items-center justify-center gap-1"
                >
                  <Check className="w-4 h-4" />
                  导入 JSON
                </button>
              </div>
            </div>
          )}
        </div>

        {activeTab === 'path' && (
          <div className="w-64 flex-shrink-0 border-l border-neon-cyan/15 glass-panel p-3 overflow-y-auto">
            <h3 className="font-display font-bold text-neon-cyan text-xs uppercase tracking-wider mb-3">路径点列表</h3>
            <div className="space-y-1">
              {level.path.map((p, i) => (
                <div
                  key={i}
                  draggable
                  onDragStart={() => setDraggedIndex(i)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (draggedIndex !== null && draggedIndex !== i) {
                      const arr = [...level.path];
                      const [moved] = arr.splice(draggedIndex, 1);
                      arr.splice(i, 0, moved);
                      arr.forEach((pt, idx) => updatePathPoint(idx, pt));
                    }
                    setDraggedIndex(null);
                  }}
                  className="flex items-center gap-2 p-2 rounded bg-deep-space-3/50 border border-slate-700 hover:border-neon-cyan/40 transition-colors cursor-move"
                >
                  <span className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-display font-bold bg-deep-space text-neon-cyan border border-neon-cyan/30 flex-shrink-0">
                    {i}
                  </span>
                  {editingPoint === i ? (
                    <>
                      <input
                        type="number"
                        value={tempX}
                        onChange={(e) => setTempX(e.target.value)}
                        className="w-14 bg-deep-space border border-neon-cyan/50 rounded px-1.5 py-0.5 text-xs font-body text-white text-center focus:outline-none"
                      />
                      <span className="text-slate-400 text-xs">,</span>
                      <input
                        type="number"
                        value={tempY}
                        onChange={(e) => setTempY(e.target.value)}
                        className="w-14 bg-deep-space border border-neon-cyan/50 rounded px-1.5 py-0.5 text-xs font-body text-white text-center focus:outline-none"
                      />
                      <button
                        onClick={() => {
                          updatePathPoint(i, { x: Number(tempX), y: Number(tempY) });
                          setEditingPoint(null);
                        }}
                        className="text-neon-green hover:text-green-400 p-0.5"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    </>
                  ) : (
                    <>
                      <span className="text-xs text-white font-body flex-1">({p.x}, {p.y})</span>
                      {i === 0 && <span className="text-[9px] px-1 py-0.5 bg-green-500/20 text-green-400 rounded font-display">S</span>}
                      {i === level.path.length - 1 && <span className="text-[9px] px-1 py-0.5 bg-red-500/20 text-red-400 rounded font-display">E</span>}
                      <button
                        onClick={() => {
                          setEditingPoint(i);
                          setTempX(String(p.x));
                          setTempY(String(p.y));
                        }}
                        className="text-slate-400 hover:text-neon-cyan p-0.5"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => removePathPoint(i)} className="text-neon-red hover:text-red-400 p-0.5">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                </div>
              ))}
            </div>
            <button
              onClick={() => addPathPoint({ x: Math.floor(level.gridSize.cols / 2), y: Math.floor(level.gridSize.rows / 2) })}
              className="mt-3 w-full btn-neon !py-1.5 !text-xs flex items-center justify-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              添加路径点
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
