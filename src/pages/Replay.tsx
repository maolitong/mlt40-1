import { Link } from 'react-router-dom';
import { ChevronLeft, Play, Pause, SkipBack, SkipForward, Upload, Download, Clock, Target, Users, Swords } from 'lucide-react';
import { useState } from 'react';

export default function Replay() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(35);
  const [speed, setSpeed] = useState(1);

  return (
    <div className="w-full h-full flex flex-col bg-deep-space overflow-hidden">
      <div className="flex items-center gap-4 p-4 border-b border-neon-cyan/15 glass-panel">
        <Link to="/" className="btn-neon !py-2 !px-3 !text-xs flex items-center gap-1">
          <ChevronLeft className="w-4 h-4" />
          返回
        </Link>
        <h1 className="font-display text-2xl font-bold text-neon-cyan">战斗回放 <span className="text-slate-500 text-sm font-body ml-2">(占位功能)</span></h1>
      </div>

      <div className="flex-1 grid-bg flex flex-col items-center justify-center gap-8 p-8">
        <div className="glass-panel rounded-xl p-8 max-w-2xl w-full text-center">
          <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-neon-cyan/10 border border-neon-cyan/30 flex items-center justify-center">
            <Play className="w-12 h-12 text-neon-cyan" />
          </div>
          <h2 className="font-display text-2xl font-bold text-white mb-2">战斗回放系统</h2>
          <p className="text-slate-400 font-body mb-6">
            此模块为占位功能。在完整版本中将支持：
          </p>
          <div className="grid grid-cols-2 gap-3 text-left mb-6">
            <div className="glass-panel rounded-lg p-3 flex items-start gap-3">
              <Clock className="w-5 h-5 text-neon-cyan mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="font-display font-bold text-sm text-white mb-1">时间轴控制</h4>
                <p className="text-[11px] text-slate-400 font-body">播放/暂停/倍速/逐帧步进</p>
              </div>
            </div>
            <div className="glass-panel rounded-lg p-3 flex items-start gap-3">
              <Target className="w-5 h-5 text-amber-gold mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="font-display font-bold text-sm text-white mb-1">战斗导出</h4>
                <p className="text-[11px] text-slate-400 font-body">JSON 格式记录整场战斗</p>
              </div>
            </div>
            <div className="glass-panel rounded-lg p-3 flex items-start gap-3">
              <Users className="w-5 h-5 text-neon-purple mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="font-display font-bold text-sm text-white mb-1">多视角切换</h4>
                <p className="text-[11px] text-slate-400 font-body">塔视角/敌人视角/全局视角</p>
              </div>
            </div>
            <div className="glass-panel rounded-lg p-3 flex items-start gap-3">
              <Swords className="w-5 h-5 text-neon-red mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="font-display font-bold text-sm text-white mb-1">伤害统计</h4>
                <p className="text-[11px] text-slate-400 font-body">实时 DPS 图表、塔伤害排行</p>
              </div>
            </div>
          </div>
        </div>

        <div className="glass-panel rounded-xl p-5 max-w-3xl w-full">
          <div className="flex items-center justify-between mb-4 text-xs text-slate-400 font-body">
            <span>关卡: 新手训练营</span>
            <span>时长: 04:32</span>
            <span>击杀: 156</span>
          </div>

          <div className="h-2 bg-deep-space rounded-full overflow-hidden mb-4 cursor-pointer">
            <div
              className="h-full bg-gradient-to-r from-neon-cyan to-amber-gold transition-all"
              style={{ width: `${progress}%` }}
              onClick={(e) => {
                const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                setProgress(((e.clientX - rect.left) / rect.width) * 100);
              }}
            />
          </div>

          <div className="flex items-center justify-center gap-3">
            <button
              onClick={() => setProgress(Math.max(0, progress - 10))}
              className="btn-neon !py-2 !px-3"
            >
              <SkipBack className="w-4 h-4" />
            </button>
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="btn-gold !py-3 !px-5"
            >
              {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
            </button>
            <button
              onClick={() => setProgress(Math.min(100, progress + 10))}
              className="btn-neon !py-2 !px-3"
            >
              <SkipForward className="w-4 h-4" />
            </button>
            <div className="w-px h-8 bg-slate-700 mx-2" />
            {[0.5, 1, 2, 4].map((s) => (
              <button
                key={s}
                onClick={() => setSpeed(s)}
                className={`px-3 py-1.5 rounded text-xs font-display ${
                  speed === s
                    ? 'bg-neon-cyan/20 border border-neon-cyan/50 text-neon-cyan'
                    : 'border border-slate-700 text-slate-400 hover:border-slate-500'
                }`}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button className="btn-neon !py-2 !px-4 !text-xs flex items-center gap-2">
            <Upload className="w-4 h-4" />
            导入回放
          </button>
          <button className="btn-neon !py-2 !px-4 !text-xs flex items-center gap-2">
            <Download className="w-4 h-4" />
            示例回放
          </button>
        </div>
      </div>
    </div>
  );
}
