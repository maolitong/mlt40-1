import { TowerData, TowerInstance } from '@/types';
import { computeTowerStats } from '@/engine/modifiers';
import { Modifier } from '@/types';

interface TowerInfoProps {
  towerData: TowerData;
  instance?: TowerInstance;
  globalModifiers?: Modifier[];
  compact?: boolean;
}

export function TowerInfo({ towerData, instance, globalModifiers = [], compact }: TowerInfoProps) {
  const stats = instance
    ? computeTowerStats(instance.baseStats, instance.modifiers, globalModifiers, instance.towerId)
    : towerData.stats;

  const shapeStyles: Record<string, string> = {
    circle: 'rounded-full',
    square: 'rounded-sm',
    triangle: 'clip-path-triangle',
    diamond: 'rotate-45 rounded-sm',
  };

  return (
    <div className={`glass-panel rounded-lg p-3 ${compact ? '' : 'w-full'}`}>
      <div className="flex items-center gap-3 mb-2">
        <div
          className={`w-10 h-10 ${shapeStyles[towerData.shape] ?? 'rounded-full'} flex items-center justify-center`}
          style={{ backgroundColor: towerData.color, boxShadow: `0 0 12px ${towerData.color}66` }}
        >
          {towerData.shape === 'triangle' && (
            <div className="w-0 h-0 border-l-[8px] border-r-[8px] border-b-[14px] border-l-transparent border-r-transparent" style={{ borderBottomColor: '#0a1628' }} />
          )}
        </div>
        <div className="flex-1">
          <h4 className="font-display font-bold text-neon-cyan text-sm">{towerData.name}</h4>
          <p className="text-xs text-slate-400 font-body">{towerData.cost} 金币</p>
        </div>
      </div>

      {!compact && (
        <>
          <p className="text-xs text-slate-300 mb-2 font-body leading-relaxed">{towerData.description}</p>
          <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[11px] font-body">
            <div className="flex justify-between">
              <span className="text-slate-400">伤害</span>
              <span className="text-white font-bold">{stats.damage.toFixed(0)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">射程</span>
              <span className="text-white font-bold">{stats.range.toFixed(1)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">射速</span>
              <span className="text-white font-bold">{stats.fireRate.toFixed(2)}/s</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">弹速</span>
              <span className="text-white font-bold">{stats.projectileSpeed.toFixed(0)}</span>
            </div>
            {stats.splashRadius !== undefined && (
              <div className="flex justify-between">
                <span className="text-slate-400">溅射</span>
                <span className="text-amber-gold font-bold">{stats.splashRadius.toFixed(1)}</span>
              </div>
            )}
            {stats.slowFactor !== undefined && (
              <div className="flex justify-between">
                <span className="text-slate-400">减速</span>
                <span className="text-blue-400 font-bold">{(stats.slowFactor * 100).toFixed(0)}%</span>
              </div>
            )}
            {stats.armorPierce !== undefined && (
              <div className="flex justify-between">
                <span className="text-slate-400">穿甲</span>
                <span className="text-red-400 font-bold">{stats.armorPierce.toFixed(0)}</span>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
