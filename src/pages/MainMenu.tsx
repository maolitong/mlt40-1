import { Link } from 'react-router-dom';
import { useMetaStore } from '@/store';
import { LEVELS, TOWERS, CARDS } from '@/data';
import { Swords, Settings, BookOpen, PlayCircle, Sparkles, Trophy, Target, Coins } from 'lucide-react';

export default function MainMenu() {
  const { progress, isLevelCompleted } = useMetaStore();

  const totalTowers = TOWERS.length;
  const totalCards = CARDS.length;
  const unlockedTowers = progress.unlockedTowers.length;
  const unlockedCards = progress.unlockedCards.length;

  return (
    <div className="w-full h-full flex flex-col items-center justify-center relative overflow-hidden grid-bg">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-20 left-20 w-64 h-64 rounded-full bg-neon-cyan/5 blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-20 right-20 w-80 h-80 rounded-full bg-amber-gold/5 blur-3xl animate-pulse-slow" style={{ animationDelay: '1.5s' }} />
      </div>

      <div className="relative z-10 flex flex-col items-center gap-8 px-4">
        <div className="text-center">
          <h1 className="font-display text-6xl md:text-7xl font-black tracking-widest mb-3">
            <span className="bg-gradient-to-r from-neon-cyan via-white to-amber-gold bg-clip-text text-transparent animate-glow">
              TOWER
            </span>
            <span className="text-amber-gold mx-2">×</span>
            <span className="bg-gradient-to-r from-amber-gold via-white to-neon-cyan bg-clip-text text-transparent animate-glow" style={{ animationDelay: '0.5s' }}>
              CARDS
            </span>
          </h1>
          <p className="font-body text-slate-400 text-lg tracking-widest">塔防 × 卡牌构筑 · 策略对战</p>
        </div>

        <div className="glass-panel-gold rounded-lg px-8 py-4 flex items-center gap-8">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-gold" />
            <div>
              <p className="text-[10px] text-slate-400 uppercase tracking-wider font-display">通关</p>
              <p className="font-display font-bold text-amber-gold text-xl">{progress.completedLevels.length}/{LEVELS.length}</p>
            </div>
          </div>
          <div className="w-px h-10 bg-amber-gold/30" />
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-neon-cyan" />
            <div>
              <p className="text-[10px] text-slate-400 uppercase tracking-wider font-display">塔</p>
              <p className="font-display font-bold text-neon-cyan text-xl">{unlockedTowers}/{totalTowers}</p>
            </div>
          </div>
          <div className="w-px h-10 bg-neon-cyan/30" />
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-neon-purple" />
            <div>
              <p className="text-[10px] text-slate-400 uppercase tracking-wider font-display">卡牌</p>
              <p className="font-display font-bold text-neon-purple text-xl">{unlockedCards}/{totalCards}</p>
            </div>
          </div>
          <div className="w-px h-10 bg-neon-purple/30" />
          <div className="flex items-center gap-2">
            <Coins className="w-5 h-5 text-amber-gold" />
            <div>
              <p className="text-[10px] text-slate-400 uppercase tracking-wider font-display">击杀</p>
              <p className="font-display font-bold text-amber-gold text-xl">{progress.totalKills}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 w-full max-w-2xl">
          {LEVELS.slice(0, 4).map((level, idx) => {
            const completed = isLevelCompleted(level.id);
            return (
              <Link
                key={level.id}
                to={`/battle/${level.id}`}
                className={`
                  glass-panel rounded-lg p-5 transition-all duration-300
                  hover:scale-105 hover:border-neon-cyan/50 hover:shadow-neon-cyan cursor-pointer
                  group relative overflow-hidden
                `}
              >
                {completed && (
                  <div className="absolute top-2 right-2">
                    <Trophy className="w-5 h-5 text-amber-gold animate-glow" />
                  </div>
                )}
                {level.isBoss && (
                  <div className="absolute top-2 left-2">
                    <span className="text-[9px] px-2 py-0.5 bg-neon-red/20 border border-neon-red/50 rounded text-neon-red font-display uppercase tracking-wider">Boss</span>
                  </div>
                )}
                {level.isElite && !level.isBoss && (
                  <div className="absolute top-2 left-2">
                    <span className="text-[9px] px-2 py-0.5 bg-neon-purple/20 border border-neon-purple/50 rounded text-neon-purple font-display uppercase tracking-wider">Elite</span>
                  </div>
                )}

                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-deep-space-3 to-deep-space border border-neon-cyan/20 flex items-center justify-center flex-shrink-0 group-hover:border-neon-cyan/50 transition-colors">
                    <span className="font-display font-bold text-neon-cyan text-xl">{idx + 1}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-display font-bold text-white text-base group-hover:text-neon-cyan transition-colors mb-1">
                      {level.name}
                    </h3>
                    <p className="text-xs text-slate-400 font-body line-clamp-2">{level.description}</p>
                    <div className="flex items-center gap-3 mt-2 text-[11px] font-body">
                      <span className="text-slate-500">{level.waves.length} 波</span>
                      <span className="text-amber-gold">{level.startGold}金</span>
                      <span className="text-neon-red">{level.startLives}命</span>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-4">
          <Link to="/editor" className="btn-neon flex items-center gap-2">
            <Settings className="w-4 h-4" />
            关卡编辑器
          </Link>
          <Link to="/meta" className="btn-neon flex items-center gap-2">
            <BookOpen className="w-4 h-4" />
            图鉴 / 进度
          </Link>
          <Link to="/replay" className="btn-neon flex items-center gap-2">
            <PlayCircle className="w-4 h-4" />
            战斗回放
          </Link>
        </div>
      </div>
    </div>
  );
}
