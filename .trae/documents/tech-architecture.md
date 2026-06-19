## 1. 架构设计

```mermaid
graph TB
    subgraph "UI 层 (React)"
        A1["主菜单 MainMenu"]
        A2["战斗界面 BattleScene"]
        A3["关卡编辑器 LevelEditor"]
        A4["元进度 MetaProgress"]
        A5["回放界面 Replay (占位)"]
    end

    subgraph "状态管理层 (Zustand)"
        B1["battleStore 战斗状态"]
        B2["cardStore 卡牌状态"]
        B3["metaStore 元进度"]
        B4["editorStore 编辑器状态"]
    end

    subgraph "核心引擎层 (纯逻辑 / Canvas)"
        C1["TDCore 塔防核心"]
        C2["PathSystem 路径系统"]
        C3["TowerSystem 塔系统"]
        C4["EnemySystem 敌人系统"]
        C5["WaveSystem 波次系统"]
    end

    subgraph "卡牌 Modifier 系统"
        D1["ModifierEngine 结算引擎"]
        D2["CardEffect 卡牌效果定义"]
        D3["EffectComposer 效果组合器"]
    end

    subgraph "数据层 (JSON / LocalStorage)"
        E1["levels/*.json 关卡数据"]
        E2["cards/*.json 卡牌数据"]
        E3["towers/*.json 塔数据"]
        E4["metaSave.json 存档"]
    end

    A1 --> B3
    A2 --> B1
    A2 --> B2
    A3 --> B4
    A4 --> B3

    B1 --> C1
    B2 --> D1
    B3 --> E4
    B4 --> E1

    C1 --> C2
    C1 --> C3
    C1 --> C4
    C1 --> C5

    D1 --> D2
    D1 --> D3
    C3 --> D1
    C5 --> D1
```

## 2. 技术描述
- **前端框架**：React 18 + TypeScript
- **构建工具**：Vite 5
- **样式方案**：TailwindCSS 3
- **状态管理**：Zustand
- **渲染引擎**：HTML5 Canvas（TD 战场）+ React DOM（UI）
- **数据持久化**：LocalStorage（元进度存档）
- **后端**：无，纯前端
- **图标**：Lucide React

## 3. 路由定义
| 路由 | 用途 |
|------|------|
| `/` | 主菜单 |
| `/battle/:levelId` | 战斗场景 |
| `/editor` | 关卡 JSON 编辑器 |
| `/meta` | 元进度与图鉴 |
| `/replay` | 战斗回放（占位） |

## 4. 核心数据模型

### 4.1 卡牌 Effect 可组合数据结构

```typescript
type TargetType =
  | 'global'           // 全局规则
  | 'all_towers'       // 所有塔
  | 'tower_type'       // 指定塔类型
  | 'tower_instance'   // 指定塔实例
  | 'enemy'            // 对敌人生效
  | 'single_shot';     // 一次性即时技能

type ModifierOp =
  | 'add'              // value += amount
  | 'multiply'         // value *= amount
  | 'set'              // value = amount
  | 'add_flag'         // 增加标签
  | 'remove_flag'      // 移除标签
  | 'spawn'            // 生成实体
  | 'heal'             // 治疗
  | 'damage';          // 伤害

interface Modifier {
  target: TargetType;
  towerId?: string;           // TargetType = tower_type/tower_instance 时
  stat?: keyof TowerStats | keyof EnemyStats;
  op: ModifierOp;
  amount: number;
  duration?: 'permanent' | 'wave' | number; // 持续波次或永久
  flags?: string[];           // add_flag / remove_flag 时使用
  sourceCardId: string;
}

interface CardEffect {
  modifiers: Modifier[];
  condition?: {                // 可选触发条件
    type: 'on_place' | 'on_kill' | 'on_wave_start' | 'on_damage' | 'instant';
    filter?: string;
  };
}

interface Card {
  id: string;
  name: string;
  description: string;
  rarity: 'common' | 'rare' | 'epic';
  category: 'tower_buff' | 'global_rule' | 'instant_skill';
  effect: CardEffect;
  icon: string;
}
```

### 4.2 塔防核心数据模型

```typescript
interface Point { x: number; y: number; }

interface LevelData {
  id: string;
  name: string;
  gridSize: { cols: number; rows: number; cellSize: number };
  path: Point[];
  startGold: number;
  startLives: number;
  waves: WaveData[];
  rewards: {
    unlockTowers?: string[];
    unlockCards?: string[];
  };
  isElite?: boolean;
  isBoss?: boolean;
}

interface WaveData {
  waveNumber: number;
  enemies: { type: string; count: number; interval: number; delay?: number }[];
  isEliteWave?: boolean;
  isBossWave?: boolean;
}

interface TowerData {
  id: string;
  name: string;
  cost: number;
  damage: number;
  range: number;
  fireRate: number;   // shots per second
  projectileSpeed: number;
  splashRadius?: number;
  slowFactor?: number;
  color: string;
  shape: 'circle' | 'square' | 'triangle' | 'diamond';
  unlocked: boolean;
}

interface EnemyData {
  id: string;
  name: string;
  hp: number;
  speed: number;       // cells per second
  reward: number;
  armor?: number;
  isElite?: boolean;
  isBoss?: boolean;
  color: string;
  size: number;
}

interface TowerInstance {
  uid: string;
  towerId: string;
  position: Point;
  level: number;
  baseStats: TowerStats;
  modifiers: Modifier[];
  cooldown: number;
}

interface EnemyInstance {
  uid: string;
  enemyId: string;
  position: Point;
  pathIndex: number;
  hp: number;
  maxHp: number;
  baseStats: EnemyStats;
  modifiers: Modifier[];
  isDead: boolean;
}
```

### 4.3 ER 图（概念层）

```mermaid
erDiagram
    LEVEL ||--o{ WAVE : contains
    LEVEL ||--o{ REWARD : grants
    WAVE ||--o{ ENEMY_SPAWN : spawns
    ENEMY_SPAWN }o--|| ENEMY_DATA : references
    BATTLE ||--o{ TOWER_INSTANCE : has
    BATTLE ||--o{ ENEMY_INSTANCE : has
    BATTLE ||--o{ MODIFIER : active_modifiers
    TOWER_INSTANCE }o--|| TOWER_DATA : references
    TOWER_INSTANCE ||--o{ MODIFIER : has
    ENEMY_INSTANCE ||--o{ MODIFIER : has
    CARD ||--o{ MODIFIER : applies
    META_SAVE ||--o{ UNLOCKED_TOWER : unlocks
    META_SAVE ||--o{ UNLOCKED_CARD : unlocks
```

## 5. 模块拆分说明

| 模块 | 文件路径 | 职责 |
|------|----------|------|
| TD 核心 | `src/engine/tdcore/` | 主循环、碰撞检测、战斗结算 |
| 路径系统 | `src/engine/tdcore/PathSystem.ts` | 路径生成、沿路径移动、寻路 |
| 塔系统 | `src/engine/tdcore/TowerSystem.ts` | 塔放置、攻击、升级、目标选择 |
| 敌人系统 | `src/engine/tdcore/EnemySystem.ts` | 敌人生成、移动、受伤、死亡奖励 |
| 波次系统 | `src/engine/tdcore/WaveSystem.ts` | 波次调度、精英/Boss 波次处理 |
| Modifier 引擎 | `src/engine/modifiers/ModifierEngine.ts` | modifier 应用、叠加、过期结算 |
| 卡牌效果 | `src/engine/modifiers/CardEffect.ts` | 卡牌 → modifier 解析 |
| 效果组合 | `src/engine/modifiers/EffectComposer.ts` | 多 modifier 组合计算最终属性 |
| 状态 Store | `src/store/` | Zustand stores 分割 |
| 战斗 UI | `src/pages/BattleScene/` | Canvas 渲染 + HUD + 卡牌选择 |
| 编辑器 | `src/pages/LevelEditor/` | JSON 可视化编辑器 |
| 元进度 | `src/pages/MetaProgress/` | 图鉴、解锁、存档 |
| 数据定义 | `src/data/` | 塔/敌人/卡牌/关卡 JSON |

## 6. 初始化命令
- Windows 初始化：`npm init vite-init@latest -y . "--" --template react-ts --force`
- 安装依赖：`npm install`
- 开发模式：`npm run dev`
