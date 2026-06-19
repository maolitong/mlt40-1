import { Card } from '@/types';
import { Zap, Target, Timer, Flame, Crosshair, Bomb, Snowflake, Coins, Banknote, Award, Heart, Sparkles, PauseCircle, ZapOff, ShieldPlus, Swords, Shield } from 'lucide-react';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Zap, Target, Timer, Flame, Crosshair, Bomb, Snowflake,
  Coins, Banknote, Award, Heart, Sparkles, PauseCircle,
  ZapOff, ShieldPlus, Swords, Shield,
};

interface CardDisplayProps {
  card: Card;
  onClick?: () => void;
  selected?: boolean;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  style?: React.CSSProperties;
  index?: number;
}

export function CardDisplay({ card, onClick, selected, disabled, size = 'md', style, index }: CardDisplayProps) {
  const Icon = ICON_MAP[card.icon] ?? Zap;

  const sizeClasses = {
    sm: 'w-32 h-44',
    md: 'w-44 h-60',
    lg: 'w-56 h-72',
  };

  const rarityBorder = {
    common: 'card-rarity-common',
    rare: 'card-rarity-rare',
    epic: 'card-rarity-epic',
  };

  const rarityGlow = {
    common: 'from-slate-500/20 to-slate-600/10',
    rare: 'from-cyan-500/20 to-cyan-600/10',
    epic: 'from-purple-500/30 to-purple-600/20',
  };

  const rarityText = {
    common: 'text-slate-300',
    rare: 'text-neon-cyan',
    epic: 'text-neon-purple',
  };

  const categoryLabel: Record<string, string> = {
    tower_buff: '塔强化',
    global_rule: '全局规则',
    instant_skill: '即时技能',
  };

  const rot = index !== undefined ? `${(index - 1) * 4}deg` : '0deg';

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        ${sizeClasses[size]}
        ${rarityBorder[card.rarity]}
        card-fan-in
        relative rounded-lg border-2 bg-gradient-to-br ${rarityGlow[card.rarity]}
        backdrop-blur-sm overflow-hidden transition-all duration-300
        ${selected ? 'scale-105 ring-2 ring-amber-gold shadow-neon-gold' : ''}
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105 hover:-translate-y-2 cursor-pointer'}
        flex flex-col p-3 font-body
      `}
      style={{
        ...style,
        '--rot': rot,
        animationDelay: `${(index ?? 0) * 0.08}s`,
      } as React.CSSProperties}
    >
      <div className="flex items-center justify-between mb-2">
        <span className={`text-[10px] uppercase tracking-wider ${rarityText[card.rarity]} font-display`}>
          {card.rarity}
        </span>
        <span className="text-[10px] text-slate-400 font-display">
          {categoryLabel[card.category]}
        </span>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center gap-2">
        <div className={`w-14 h-14 rounded-full flex items-center justify-center bg-gradient-to-br ${rarityGlow[card.rarity]} border ${rarityBorder[card.rarity]}`}>
          <Icon className={`w-7 h-7 ${rarityText[card.rarity]}`} />
        </div>
        <h3 className={`font-display font-bold text-center ${rarityText[card.rarity]} ${size === 'sm' ? 'text-xs' : 'text-sm'}`}>
          {card.name}
        </h3>
      </div>

      <div className="mt-2 pt-2 border-t border-slate-600/30">
        <p className={`text-center text-slate-300 leading-tight ${size === 'sm' ? 'text-[10px]' : 'text-xs'}`}>
          {card.description}
        </p>
      </div>
    </button>
  );
}
