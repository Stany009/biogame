import { Quest, Weapon } from './types';

export const SCREEN_WIDTH = 800;
export const SCREEN_HEIGHT = 600;
export const WORLD_WIDTH = 1600; // Larger world
export const WORLD_HEIGHT = 1200;
export const FPS = 60;
export const AGGRO_RANGE = 350; // Enemies won't attack unless you are this close
export const DEAGGRO_RANGE = 700; // Enemies stop chasing if you run this far

export const COLORS = {
  SKY: '#2c3e50',
  GROUND: '#27ae60',
  GROUND_DARK: '#1e8449',
  PLAYER: '#e74c3c',
  TEXT: '#ecf0f1',
  UI_BG: 'rgba(20, 20, 30, 0.95)',
  ACCENT: '#f1c40f',
  DAMAGE: '#e74c3c',
  HEAL: '#2ecc71',
  XP: '#9b59b6',
  SHIELD: '#3498db'
};

export const STORY_SCRIPTS = {
  1: {
    start: { speaker: "HQ", text: "Guardian, the Ancient Forest is detecting high toxicity levels. Invasive species are rooting in. Clear the area.", avatar: "📡" },
    boss: { speaker: "SYSTEM", text: "WARNING: A Corrupted Treant has been detected. It's defending the pollution source!", avatar: "⚠️" },
    end: { speaker: "HQ", text: "Excellent work. The forest is stabilizing. However, the source seems to be coming from the Wastelands. Proceed immediately.", avatar: "📡" }
  },
  2: {
    start: { speaker: "HQ", text: "This used to be a river delta. Now it's the Scorched Wasteland. Poachers are harvesting the geothermal energy. Stop them.", avatar: "📡" },
    boss: { speaker: "Poacher Lord", text: "Hey! You're interrupting my profits! Deploying the Iron Tank!", avatar: "💀" },
    end: { speaker: "HQ", text: "Tank destroyed. We've traced the sludge pipeline to a Refinery. That's the heart of the corruption. Prepare yourself.", avatar: "📡" }
  },
  3: {
    start: { speaker: "HQ", text: "The Toxic Refinery. The air here is deadly. Watch out for sludge vents and chemical spills.", avatar: "📡" },
    boss: { speaker: "The Director", text: "Profit is the only nature I care about! You will be liquidated!", avatar: "🎩" },
    end: { speaker: "HQ", text: "Refinery shut down. The corruption is spreading north. Move to the Frozen Tundra!", avatar: "📡" }
  },
  4: {
    start: { speaker: "HQ", text: "The Frozen Tundra. Ice drilling operations have awakened something ancient. Tread carefully.", avatar: "📡" },
    boss: { speaker: "SYSTEM", text: "ALERT: Cryogenic war machine activated! Temperature dropping rapidly!", avatar: "❄️" },
    end: { speaker: "HQ", text: "The ice fortress is destroyed. Final contamination source detected in the Deep Ocean. This is it, Guardian!", avatar: "📡" }
  },
  5: {
    start: { speaker: "HQ", text: "Deep Ocean Trench. This is where it all began. The ancient corruption's heart. End this!", avatar: "📡" },
    boss: { speaker: "Ancient Entity", text: "I am eternal. Your world was mine before you existed...", avatar: "🌊" },
    end: { speaker: "HQ", text: "INCREDIBLE! The entity is destroyed! The planet is healing! YOU SAVED THE WORLD, GUARDIAN!", avatar: "🏆", isEndGame: true }
  }
};

export const BIOMES = [
  { 
    name: 'Ancient Forest', 
    ground: '#27ae60', 
    groundDark: '#1e8449', 
    water: '#5dade2',
    treeLeaf: '#27ae60',
    treeTrunk: '#5d4037',
    rock: '#7f8c8d',
    decor: '#2ecc71'
  },
  { 
    name: 'Scorched Wasteland', 
    ground: '#d35400', 
    groundDark: '#a04000', 
    water: '#c0392b', // Lava-ish or muddy
    treeLeaf: '#e67e22', // Dead leaves
    treeTrunk: '#4e342e',
    rock: '#566573',
    decor: '#f39c12'
  },
  { 
    name: 'Toxic Refinery', 
    ground: '#2c3e50', 
    groundDark: '#17202a', 
    water: '#8e44ad', // Sludge
    treeLeaf: '#5d6d7e', // Metal/Dead
    treeTrunk: '#212f3d',
    rock: '#283747',
    decor: '#3498db'
  },
  { 
    name: 'Frozen Tundra', 
    ground: '#ecf0f1', 
    groundDark: '#bdc3c7', 
    water: '#5dade2', // Ice water
    treeLeaf: '#d5f4e6', // Snowy
    treeTrunk: '#566573',
    rock: '#95a5a6',
    decor: '#3498db'
  },
  { 
    name: 'Deep Ocean', 
    ground: '#16a085', 
    groundDark: '#0e6655', 
    water: '#1abc9c', // Ocean
    treeLeaf: '#48c9b0', // Coral
    treeTrunk: '#117a65',
    rock: '#154360',
    decor: '#85c1e9'
  }
];

export const PALETTES = {
  primary: ['#2ecc71', '#3498db', '#e74c3c', '#9b59b6', '#f1c40f', '#ecf0f1', '#34495e'],
  secondary: ['#f1c40f', '#e0ac69', '#8d5524', '#c68642', '#5dade2', '#e74c3c', '#2c3e50']
};

// No gravity in top-down
export const INVULNERABILITY_FRAMES = 60; // Increased to 1s

export const CLASS_CONFIG = {
  Guardian: {
    maxHealth: 350,
    strength: 35,
    speed: 1.4,
    color: '#2ecc71',
    description: "🛡️ EASY MODE - Forest Warden with high defense and health",
    difficulty: "Easy",
    difficultyIcon: "🟢",
    attackType: 'melee',
    attackRange: 80,
    attackCooldown: 30,
    blockKey: 'c'
  },
  Scout: {
    maxHealth: 200,
    strength: 22,
    speed: 2.2,
    color: '#f1c40f',
    description: "⚡ MODERATE MODE - Bio-Ranger with balanced fast combat",
    difficulty: "Moderate",
    difficultyIcon: "🟡",
    attackType: 'melee',
    attackRange: 55,
    attackCooldown: 18,
    blockKey: 'c'
  },
  Scientist: {
    maxHealth: 140,
    strength: 28,
    speed: 1.6,
    color: '#3498db',
    description: "🔥 HARD MODE - Ecologist with powerful ranged attacks",
    difficulty: "Hard",
    difficultyIcon: "🔴",
    attackType: 'ranged',
    attackRange: 450,
    attackCooldown: 48, // 48 frames ÷ 60 fps = 0.8 seconds between shots
    blockKey: 'c'
  }
};

export const PERKS = [
  { id: 'vitality', name: 'Oak Skin', description: 'Max Health +50', rarity: 'common' },
  { id: 'strength', name: 'Thorn Spikes', description: 'Damage +15', rarity: 'common' },
  { id: 'haste', name: 'Cheetah Swiftness', description: 'Move Speed +20%', rarity: 'rare' },
  { id: 'heal', name: 'Photosynthesis', description: 'Full Heal', rarity: 'rare' },
  { id: 'cleave', name: 'Canopy Reach', description: 'Attack Range +50%', rarity: 'legendary' },
];

export const WEAPONS: Weapon[] = [
    { id: 'w1', name: 'Power Gauntlets', damageBonus: 10, rangeBonus: 0, cooldownMult: 0.9, color: '#e74c3c', rarity: 'common', type: 'melee' },
    { id: 'w2', name: 'Neo-Saber', damageBonus: 25, rangeBonus: 20, cooldownMult: 1.0, color: '#3498db', rarity: 'rare', type: 'melee' },
    { id: 'w3', name: 'Gaia Hammer', damageBonus: 50, rangeBonus: 40, cooldownMult: 1.2, color: '#f1c40f', rarity: 'legendary', type: 'melee' },
    
    { id: 'w4', name: 'Plasma Pistol', damageBonus: 10, rangeBonus: 50, cooldownMult: 0.9, color: '#00ff00', rarity: 'common', type: 'ranged' },
    { id: 'w5', name: 'Railgun', damageBonus: 30, rangeBonus: 200, cooldownMult: 1.3, color: '#8e44ad', rarity: 'rare', type: 'ranged' },
    { id: 'w6', name: 'Storm Cannon', damageBonus: 60, rangeBonus: 100, cooldownMult: 0.7, color: '#00ffff', rarity: 'legendary', type: 'ranged' }
];

export function getQuestsForStage(stage: number): Quest[] {
  // Biome names loop
  const biomeNames = ["Rainforest", "Wasteland", "Refinery", "Tundra", "Ocean"];
  const location = biomeNames[(stage - 1) % biomeNames.length];
  
  return [
    {
      id: 1,
      title: `Clear the ${location}`,
      description: `Invasive forces have been spotted in the ${location}. Defeat 5 scouts.`,
      targetType: 'kill',
      targetAmount: 5,
      currentAmount: 0,
      completed: false,
      rewardXp: 100 * stage
    },
    {
      id: 2,
      title: "Heavy Resistance",
      description: "Armored units are guarding the area. Destroy 3 heavy units.",
      targetType: 'kill',
      targetAmount: 3,
      currentAmount: 0,
      completed: false,
      rewardXp: 200 * stage
    },
    {
      id: 3,
      title: "Biome Guardian",
      description: `The Corrupted Controller of the ${location} has awakened. Destroy it!`,
      targetType: 'kill',
      targetAmount: 1, // Boss
      currentAmount: 0,
      completed: false,
      rewardXp: 1000 * stage
    }
  ];
}

// Backward compatibility for initial load if needed, though we will use the generator
export const QUESTS: Quest[] = getQuestsForStage(1);
