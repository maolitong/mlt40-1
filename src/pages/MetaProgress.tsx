import { Link } from 'react-router-dom';
import { useMetaStore } from '@/store';
import { TOWERS, CARDS, ENEMIES } from '@/data';
import { CardDisplay } from '@/components/CardDisplay';
import { TowerInfo } from '@/components/TowerInfo';
import { ChevronLeft, Trophy, Target, Sparkles, Sword, Download, Upload, RotateCcw } from 'lucide-react';
import { useState } from 'react';

type TabType = 'towers' | 'cards' | 'enemies' | 'progress';

export default function MetaProgress() {
  const { progress, isTowerUnlocked, isCardUnlocked, resetProgress, exportProgress, importProgress } = useMetaStore();
  const [activeTab, setActiveTab] = useState<TabType>('progress');
  const [importText, setImportText] = useState('');
  const [showImport, setShowImport] = useState(false);

  const unlockedTowerCount = TOWERS.filter((t) => isTowerUnlocked(t.id)).length;
  const unlockedCardCount = CARDS.filter((c) => isCardUnlocked(c.id)).length;

  const tabs: { id: TabType; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'progress', label: '进度总览', icon: Trophy },
    { id: 'towers', label: '塔图鉴', icon: Target },
    { id: 'cards', label: '卡牌图鉴', icon: Sparkles },
    { id: 'enemies', label: '敌人图鉴', icon: Sword },
  ];

  return (
    <div className="w-full h-full flex flex-col bg-deep-space overflow-hidden">
      <div className="flex items-center gap-4 p-4 border-b border-neon-cyan/15 glass-panel">
        <Link to="/" className="btn-neon !py-2 !px-3 !text-xs flex items-center gap-1">
          <ChevronLeft className="w-4 h-4" />
          返回
        </Link>
        <h1 className="font-display text-2xl font-bold text-neon-cyan">图鉴 / 元进度</h1>
        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={() => {
              const data = exportProgress();
              navigator.clipboard?.writeText(data);
            }}
            className="btn-neon !py-2 !px-3 !text-xs flex items-center gap-1"
          >
            <Download className="w-4 h-4" />
            导出存档
          </button>
          <button onClick={() => setShowImport(!showImport)} className="btn-neon !py-2 !px-3 !text-xs flex items-center gap-1">
            <Upload className="w-4 h-4" />
            导入存档
          </button>
          <button
            onClick={() => {
              if (confirm('确定要重置所有进度吗？此操作不可撤销。')) resetProgress();
            }}
            className="btn-danger !py-2 !px-3 !text-xs flex items-center gap-1"
          >
            <RotateCcw className="w-4 h-4" />
            重置
          </button>
        </div>
      </div>

      {showImport && (
        <div className="p-3 glass-panel border-b border-neon-cyan/15 flex items-center gap-2">
          <input
            type="text"
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            placeholder="粘贴存档 JSON..."
            className="flex-1 bg-deep-space border border-neon-cyan/30 rounded px-3 py-2 text-sm font-body text-white focus:outline-none focus:border-neon-cyan"
          />
          <button
            onClick={() => {
              if (importProgress(importText)) {
                setImportText('');
                setShowImport(false);
              } else {
                alert('导入失败：无效的存档数据');
              }
            }}
            className="btn-gold !py-2 !px-4 !text-xs"
          >
            确认导入
          </button>
        </div>
      )}

      <div className="flex items-center gap-2 px-4 py-3 border-b border-neon-cyan/10">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`
              px-4 py-2 rounded font-display text-xs uppercase tracking-wider transition-all
              ${activeTab === id
                ? 'bg-neon-cyan/15 text-neon-cyan border border-neon-cyan/40 shadow-neon-cyan'
                : 'text-slate-400 hover:text-neon-cyan border border-transparent hover:border-neon-cyan/20'}
            `}
          >
            <Icon className="w-4 h-4 inline mr-2" />
            {label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-6 grid-bg">
        {activeTab === 'progress' && (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="grid grid-cols-4 gap-4">
              <div className="glass-panel-gold rounded-lg p-5">
                <Trophy className="w-8 h-8 text-amber-gold mb-2" />
                <p className="text-[10px] text-slate-400 uppercase tracking-wider font-display mb-1">通关关卡</p>
                <p className="font-display font-black text-3xl text-amber-gold">
                  {progress.completedLevels.length}
                </p>
              </div>
              <div className="glass-panel rounded-lg p-5">
                <Target className="w-8 h-8 text-neon-cyan mb-2" />
                <p className="text-[10px] text-slate-400 uppercase tracking-wider font-display mb-1">已解锁塔</p>
                <p className="font-display font-black text-3xl text-neon-cyan">
                  {unlockedTowerCount}<span className="text-lg text-slate-500">/{TOWERS.length}</span>
                </p>
              </div>
              <div className="glass-panel rounded-lg p-5">
                <Sparkles className="w-8 h-8 text-neon-purple mb-2" />
                <p className="text-[10px] text-slate-400 uppercase tracking-wider font-display mb-1">已解锁卡牌</p>
                <p className="font-display font-black text-3xl text-neon-purple">
                  {unlockedCardCount}<span className="text-lg text-slate-500">/{CARDS.length}</span>
                </p>
              </div>
              <div className="glass-panel rounded-lg p-5">
                <Sword className="w-8 h-8 text-neon-red mb-2" />
                <p className="text-[10px] text-slate-400 uppercase tracking-wider font-display mb-1">累计击杀</p>
                <p className="font-display font-black text-3xl text-neon-red">
                  {progress.totalKills}
                </p>
              </div>
            </div>

            <div className="glass-panel rounded-lg p-5">
              <h3 className="font-display font-bold text-neon-cyan mb-4 flex items-center gap-2">
                <Trophy className="w-5 h-5" />
                关卡完成进度
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {['level_1', 'level_2', 'level_3', 'level_4'].map((lid, i) => {
                  const completed = progress.completedLevels.includes(lid);
                  const wave = progress.highestWaveReached[lid] ?? 0;
                  return (
                    <div
                      key={lid}
                      className={`p-4 rounded-lg border ${completed ? 'border-amber-gold/40 bg-amber-gold/5' : 'border-slate-700 bg-deep-space-3/30'}`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-display font-bold text-sm text-white">关卡 {i + 1}</span>
                        {completed && <Trophy className="w-4 h-4 text-amber-gold" />}
                      </div>
                      <p className="text-xs text-slate-400 mb-2">最高波次: {wave}</p>
                      <div className="h-1.5 bg-deep-space rounded-full overflow-hidden">
                        <div
                          className={completed ? 'bg-gradient-to-r from-amber-gold to-amber-gold-2 h-full' : 'bg-neon-cyan h-full'}
                          style={{ width: `${wave ? Math.min(100, (wave / (i + 4)) * 100) : 0}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'towers' && (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-6xl mx-auto">
            {TOWERS.map((t) => {
              const unlocked = isTowerUnlocked(t.id);
              return (
                <div key={t.id} className={unlocked ? '' : 'opacity-50 grayscale'}>
                  <TowerInfo towerData={t} />
                  {!unlocked && (
                    <p className="text-center text-xs text-slate-500 mt-2 font-body">🔒 未解锁</p>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'cards' && (
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 place-items-center">
              {CARDS.map((c) => {
                const unlocked = isCardUnlocked(c.id);
                return (
                  <div key={c.id} className={unlocked ? '' : 'opacity-40 grayscale'}>
                    <CardDisplay card={c} size="sm" />
                    {!unlocked && (
                      <p className="text-center text-xs text-slate-500 mt-2 font-body">🔒 未解锁</p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'enemies' && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-6xl mx-auto">
            {ENEMIES.map((e) => (
              <div key={e.id} className="glass-panel rounded-lg p-4">
                <div className="flex items-center gap-3 mb-3">
                  <div
                    className={`w-12 h-12 flex items-center justify-center flex-shrink-0 ${e.isBoss ? 'rounded-xl' : e.isElite ? 'rounded-lg' : 'rounded-full'}`}
                    style={{ backgroundColor: e.color, boxShadow: `0 0 15px ${e.color}55` }}
                  >
                    {e.isBoss && <span className="font-display font-black text-deep-space text-xl">B</span>}
                    {e.isElite && !e.isBoss && <span className="font-display font-bold text-deep-space">E</span>}
                  </div>
                  <div>
                    <h4 className={`font-display font-bold ${e.isBoss ? 'text-neon-red text-base' : e.isElite ? 'text-neon-purple text-sm' : 'text-white text-sm'}`}>
                      {e.name}
                    </h4>
                    <div className="flex gap-2 mt-0.5">
                      {e.isBoss && <span className="text-[9px] px-1.5 py-0.5 bg-neon-red/20 border border-neon-red/40 rounded text-neon-red font-display">BOSS</span>}
                      {e.isElite && !e.isBoss && <span className="text-[9px] px-1.5 py-0.5 bg-neon-purple/20 border border-neon-purple/40 rounded text-neon-purple font-display">ELITE</span>}
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[11px] font-body">
                  <div className="flex justify-between">
                    <span className="text-slate-400">生命</span>
                    <span className="text-white font-bold">{e.stats.hp}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">速度</span>
                    <span className="text-white font-bold">{e.stats.speed}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">护甲</span>
                    <span className="text-white font-bold">{e.stats.armor}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">奖励</span>
                    <span className="text-amber-gold font-bold">{e.stats.reward}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
