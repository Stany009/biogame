
export enum GameState {
  MENU,
  PLAYING,
  PAUSED,
  GAME_OVER,
  LEVEL_UP,
  VICTORY,
  DIALOGUE,
  STAGE_CLEARED, // New state for transition animation
  GAME_COMPLETED // Game completed after 5 stages
}

export enum HeroClass {
  GUARDIAN = 'Guardian',
  SCOUT = 'Scout',
  SCIENTIST = 'Scientist'
}

export interface Item {
  name: string;
  effect: string;
  description?: string;
}

export interface Weapon {
  id: string;
  name: string;
  damageBonus: number;
  rangeBonus: number;
  cooldownMult: number; // 0.8 = 20% faster
  color: string;
  rarity: 'common' | 'rare' | 'legendary';
  type: 'melee' | 'ranged';
}

export interface Quest {
  id: number;
  title: string;
  description: string;
  targetType: 'kill' | 'collect';
  targetAmount: number;
  currentAmount: number;
  completed: boolean;
  rewardXp: number;
}

export interface CharacterAppearance {
  primaryColor: string; // Outfit/Armor
  secondaryColor: string; // Trim/Skin
}

export interface Dialogue {
  speaker: string;
  text: string;
  avatar?: string; // Emoji or color code
  isEndGame?: boolean; // If true, trigger next stage after reading
}

export interface PlayerStats {
  heroClass: HeroClass;
  name: string;
  level: number;
  xp: number;
  xpToNextLevel: number;
  maxHealth: number;
  currentHealth: number;
  strength: number;
  speed: number;
  attackRangeMultiplier: number; // Added for persistence
  inventory: Item[];
  score: number;
  currentQuest: Quest;
  questsCompleted: number;
  bossWeakness: number;
  appearance: CharacterAppearance;
  stage: number;
  equippedWeapon: Weapon | null;
  currentDialogue: Dialogue | null; 
  questTarget: { x: number, y: number } | null; // Nearest target for HUD arrow
  stageCompletionTimes: number[]; // Time in seconds for each stage cleared
  totalPlayTime: number; // Total time in seconds
  enemiesKilled: number; // Total enemies killed
  damageDealt: number; // Total damage dealt
  damageTaken: number; // Total damage taken
}

export interface Entity {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Perk {
  id: string;
  name: string;
  description: string;
  rarity: 'common' | 'rare' | 'legendary';
}
