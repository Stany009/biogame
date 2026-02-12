import React, { useState, useEffect } from 'react';
import { PlayerStats, GameState, HeroClass, Perk, CharacterAppearance } from '../types';
import { CLASS_CONFIG, PALETTES } from '../constants';
import Leaderboard from './Leaderboard';

interface MenuProps {
  stats: PlayerStats;
  gameState: GameState;
  availablePerks?: Perk[];
  onSelectClass: (heroClass: HeroClass, appearance: CharacterAppearance, playerName: string) => void;
  onSelectPerk: (perkId: string) => void;
  onResume: () => void;
  onRestart: () => void;
}

const Menu: React.FC<MenuProps> = ({ stats, gameState, availablePerks, onSelectClass, onSelectPerk, onResume, onRestart }) => {
  const [selectedClass, setSelectedClass] = useState<HeroClass | null>(null);
  const [appearance, setAppearance] = useState<CharacterAppearance>({
    primaryColor: PALETTES.primary[0],
    secondaryColor: PALETTES.secondary[0]
  });
  const [selectedPerkId, setSelectedPerkId] = useState<string | null>(null);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [currentScore, setCurrentScore] = useState<{
    name: string;
    totalTime: number;
    score: number;
    heroClass: string;
  } | null>(null);
  const [playerName, setPlayerName] = useState('');
  const [nameEntered, setNameEntered] = useState(false);

  // Calculate final score properly
  const calculateFinalScore = () => {
    if (stats.score > 0) return stats.score;
    
    return Math.floor(
      stats.enemiesKilled * 100 +
      stats.damageDealt * 0.5 +
      stats.questsCompleted * 500 -
      stats.damageTaken * 0.25
    );
  };

  useEffect(() => {
    if (gameState === GameState.MENU) {
        setSelectedClass(null);
        setNameEntered(false);
        setPlayerName('');
    }
  }, [gameState]);

  if (gameState === GameState.PLAYING || gameState === GameState.DIALOGUE) return null;

  // GLASSMORPHISM STYLES
  const glassCard = "bg-white/10 backdrop-blur-md border border-white/20 rounded-xl shadow-2xl";
  const glassButton = "bg-white/20 hover:bg-white/30 backdrop-blur-sm border border-white/30 rounded-lg transition-all duration-300 hover:scale-105 hover:shadow-xl";
  const glassInput = "bg-white/10 backdrop-blur-sm border-2 border-white/30 focus:border-emerald-400 rounded-lg transition-all";

  // Stage Cleared with Glass
  if (gameState === GameState.STAGE_CLEARED) {
      return (
        <div className="absolute inset-0 flex items-center justify-center z-50 bg-gradient-to-br from-slate-900/95 via-slate-800/95 to-slate-900/95 backdrop-blur-md">
          <div className={`${glassCard} p-12 text-center animate-[pulse_2s_ease-in-out_infinite]`}>
            <h1 className="text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 mb-6 drop-shadow-2xl animate-[bounce_1s_ease-in-out_3]">
              ⭐ STAGE {stats.stage} COMPLETE! ⭐
            </h1>
            <p className="text-3xl text-white font-bold animate-[fadeIn_1s_ease-in]">
              Preparing next challenge...
            </p>
          </div>
        </div>
      );
  }

  // Main Menu with Glass
  if (gameState === GameState.MENU) {
    if (showLeaderboard) {
      return <Leaderboard onClose={() => setShowLeaderboard(false)} currentScore={currentScore} />;
    }

    if (!nameEntered) {
      return (
        <div className="absolute inset-0 flex items-center justify-center z-20 bg-gradient-to-br from-emerald-900/90 via-teal-900/90 to-cyan-900/90 backdrop-blur-sm overflow-y-auto">
          <div className="text-center w-full max-w-2xl px-4 py-8">
            <div className="mb-8 animate-[fadeIn_0.5s_ease-in]">
              <h1 className="text-5xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400 mb-4 drop-shadow-2xl tracking-tight px-2 animate-[slideDown_0.6s_ease-out]">
                BIODIVERSITY DEFENDER
              </h1>
              <p className="text-slate-200 mb-2 text-xl font-semibold">🌍 Welcome, Guardian! 🌍</p>
              <p className="text-slate-300 text-sm">Enter your name to begin your mission</p>
            </div>

            <div className={`${glassCard} p-8 mb-6 animate-[slideUp_0.7s_ease-out]`}>
              <div className="mb-6">
                <label className="text-white font-bold text-lg mb-3 block">DEFENDER NAME</label>
                <input
                  type="text"
                  placeholder="Enter your hero name..."
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && playerName.trim() && setNameEntered(true)}
                  className={`${glassInput} w-full px-6 py-4 text-white text-center text-xl font-semibold placeholder-white/50 outline-none`}
                  maxLength={20}
                  autoFocus
                />
              </div>
              <button
                onClick={() => playerName.trim() && setNameEntered(true)}
                disabled={!playerName.trim()}
                className={`${glassButton} w-full text-white font-bold py-4 px-8 text-xl ${!playerName.trim() ? 'opacity-40 cursor-not-allowed hover:scale-100' : ''}`}
              >
                CONTINUE →
              </button>
            </div>

            <button
              onClick={() => setShowLeaderboard(true)}
              className={`${glassButton} text-yellow-300 font-bold py-3 px-8 flex items-center justify-center mx-auto gap-2 animate-[fadeIn_1s_ease-in]`}
            >
              <span>🏆</span>
              <span>VIEW LEADERBOARD</span>
            </button>
          </div>
        </div>
      );
    }

    // Class Selection with Glass + Difficulty
    return (
      <div className="absolute inset-0 flex items-center justify-center z-20 bg-gradient-to-br from-slate-900/95 via-slate-800/95 to-slate-900/95 backdrop-blur-md overflow-y-auto p-4">
        <div className="text-center w-full max-w-6xl">
          <div className="mb-8 animate-[fadeIn_0.5s]">
            <h1 className="text-5xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400 mb-3 drop-shadow-2xl tracking-tight">
              SELECT YOUR GUARDIAN
            </h1>
            <p className="text-slate-300 text-lg font-medium">Choose your difficulty and playstyle</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {Object.entries(CLASS_CONFIG).map(([className, config]) => (
              <button
                key={className}
                onClick={() => setSelectedClass(className as HeroClass)}
                className={`${glassCard} p-8 transition-all duration-300 hover:scale-105 hover:shadow-2xl group ${
                  selectedClass === className ? 'ring-4 ring-emerald-400 scale-105 shadow-2xl shadow-emerald-500/50' : ''
                }`}
              >
                {/* Icon and Title */}
                <div className="mb-6">
                  <div className="text-7xl mb-4 transform transition-transform group-hover:scale-110 group-hover:rotate-6">
                    {config.difficultyIcon}
                  </div>
                  <h3 className="text-3xl font-black text-white mb-3 tracking-wide">{className.toUpperCase()}</h3>
                  <div className={`inline-block px-6 py-2 rounded-full text-sm font-bold mb-4 transition-all ${
                    config.difficulty === 'Easy' ? 'bg-green-500/30 text-green-300 ring-2 ring-green-400/50' :
                    config.difficulty === 'Moderate' ? 'bg-yellow-500/30 text-yellow-300 ring-2 ring-yellow-400/50' :
                    'bg-red-500/30 text-red-300 ring-2 ring-red-400/50'
                  }`}>
                    {config.difficulty.toUpperCase()}
                  </div>
                </div>

                {/* Description */}
                <p className="text-slate-300 text-sm leading-relaxed mb-6 px-2">{config.description}</p>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 gap-3">
                  <div className={`${glassCard} p-3 transition-all group-hover:bg-white/20`}>
                    <div className="flex items-center justify-center gap-2">
                      <span className="text-red-400 text-lg">❤️</span>
                      <span className="text-slate-400 text-xs font-semibold">HP:</span>
                    </div>
                    <div className="text-white font-black text-xl mt-1">{config.maxHealth}</div>
                  </div>
                  <div className={`${glassCard} p-3 transition-all group-hover:bg-white/20`}>
                    <div className="flex items-center justify-center gap-2">
                      <span className="text-orange-400 text-lg">⚔️</span>
                      <span className="text-slate-400 text-xs font-semibold">DMG:</span>
                    </div>
                    <div className="text-white font-black text-xl mt-1">{config.strength}</div>
                  </div>
                  <div className={`${glassCard} p-3 transition-all group-hover:bg-white/20`}>
                    <div className="flex items-center justify-center gap-2">
                      <span className="text-cyan-400 text-lg">⚡</span>
                      <span className="text-slate-400 text-xs font-semibold">SPD:</span>
                    </div>
                    <div className="text-white font-black text-xl mt-1">{config.speed}</div>
                  </div>
                  <div className={`${glassCard} p-3 transition-all group-hover:bg-white/20`}>
                    <div className="flex items-center justify-center gap-2">
                      <span className="text-purple-400 text-lg">🎯</span>
                      <span className="text-slate-400 text-xs font-semibold">RNG:</span>
                    </div>
                    <div className="text-white font-black text-xl mt-1">{config.attackRange}</div>
                  </div>
                </div>

                {/* Selection indicator */}
                {selectedClass === className && (
                  <div className="mt-6 text-emerald-400 font-bold text-sm animate-pulse">
                    ✓ SELECTED
                  </div>
                )}
              </button>
            ))}
          </div>

          {selectedClass && (
            <div className="animate-[slideUp_0.3s_ease-out]">
              <div className={`${glassCard} p-6 mb-6`}>
                <h3 className="text-white font-bold text-xl mb-4">🎨 CUSTOMIZE APPEARANCE</h3>
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="text-slate-300 text-sm mb-2 block">Primary Color</label>
                    <div className="flex gap-2 flex-wrap justify-center">
                      {PALETTES.primary.map(color => (
                        <button
                          key={color}
                          onClick={() => setAppearance({...appearance, primaryColor: color})}
                          className={`w-12 h-12 rounded-full transition-all hover:scale-110 ${appearance.primaryColor === color ? 'ring-4 ring-white scale-110' : ''}`}
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="text-slate-300 text-sm mb-2 block">Secondary Color</label>
                    <div className="flex gap-2 flex-wrap justify-center">
                      {PALETTES.secondary.map(color => (
                        <button
                          key={color}
                          onClick={() => setAppearance({...appearance, secondaryColor: color})}
                          className={`w-12 h-12 rounded-full transition-all hover:scale-110 ${appearance.secondaryColor === color ? 'ring-4 ring-white scale-110' : ''}`}
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <button
                onClick={() => onSelectClass(selectedClass!, appearance, playerName)}
                className={`${glassButton} bg-emerald-500/30 hover:bg-emerald-500/50 text-white font-black py-4 px-12 text-2xl`}
              >
                🚀 START MISSION
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Game Over with Glass
  if (gameState === GameState.GAME_OVER) {
    return (
      <div className="absolute inset-0 flex items-center justify-center z-20 bg-gradient-to-br from-red-900/90 via-slate-900/90 to-black/90 backdrop-blur-md">
        <div className={`${glassCard} p-12 text-center max-w-2xl animate-[zoomIn_0.5s_ease-out]`}>
          <h1 className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-orange-600 mb-6 drop-shadow-2xl">
            💀 MISSION FAILED 💀
          </h1>
          <p className="text-2xl text-white font-bold mb-2">The corruption spreads...</p>
          <p className="text-slate-300 mb-8">But hope is not lost, Guardian!</p>

          <div className={`${glassCard} p-6 mb-6`}>
            <div className="grid grid-cols-2 gap-4 text-left">
              <div><span className="text-slate-400">Stage Reached:</span> <span className="text-white font-bold">Stage {stats.stage}</span></div>
              <div><span className="text-slate-400">Level:</span> <span className="text-white font-bold">{stats.level}</span></div>
              <div><span className="text-slate-400">Enemies Defeated:</span> <span className="text-white font-bold">{stats.enemiesKilled}</span></div>
              <div><span className="text-slate-400">Time Survived:</span> <span className="text-white font-bold">{Math.floor(stats.totalPlayTime / 60)}m {stats.totalPlayTime % 60}s</span></div>
            </div>
          </div>

          <button
            onClick={onRestart}
            className={`${glassButton} bg-red-500/30 hover:bg-red-500/50 text-white font-bold py-4 px-12 text-xl`}
          >
            🔄 TRY AGAIN
          </button>
        </div>
      </div>
    );
  }

  // Level Up with Glass
  if (gameState === GameState.LEVEL_UP && availablePerks && availablePerks.length > 0) {
    return (
      <div className="absolute inset-0 flex items-center justify-center z-30 bg-black/80 backdrop-blur-sm">
        <div className={`${glassCard} p-8 max-w-4xl w-full mx-4 animate-[zoomIn_0.3s_ease-out]`}>
          <h2 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 mb-6 text-center">
            ⚡ EVOLUTION POINT ⚡
          </h2>
          <p className="text-center text-white mb-6 text-lg">Level {stats.level} - Choose your upgrade</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {availablePerks.map(perk => (
              <button
                key={perk.id}
                onClick={() => setSelectedPerkId(perk.id)}
                className={`${glassCard} p-6 transition-all hover:scale-105 ${
                  selectedPerkId === perk.id ? 'ring-4 ring-purple-400 scale-105' : ''
                } ${perk.rarity === 'legendary' ? 'bg-gradient-to-br from-yellow-500/20 to-orange-500/20' : ''}`}
              >
                <div className="text-4xl mb-3">{perk.icon || '⚡'}</div>
                <h3 className="text-xl font-bold text-white mb-2">{perk.name}</h3>
                <p className="text-slate-300 text-sm mb-3">{perk.description}</p>
                <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                  perk.rarity === 'legendary' ? 'bg-yellow-500/40 text-yellow-200' :
                  perk.rarity === 'rare' ? 'bg-purple-500/40 text-purple-200' :
                  'bg-gray-500/40 text-gray-200'
                }`}>
                  {perk.rarity.toUpperCase()}
                </span>
              </button>
            ))}
          </div>

          <button
            onClick={() => selectedPerkId && onSelectPerk(selectedPerkId)}
            disabled={!selectedPerkId}
            className={`${glassButton} w-full bg-purple-500/30 hover:bg-purple-500/50 text-white font-bold py-4 text-xl ${!selectedPerkId ? 'opacity-40 cursor-not-allowed hover:scale-100' : ''}`}
          >
            CONFIRM UPGRADE
          </button>
        </div>
      </div>
    );
  }

  // Paused with Glass
  if (gameState === GameState.PAUSED) {
    return (
      <div className="absolute inset-0 flex items-center justify-center z-20 bg-black/70 backdrop-blur-md">
        <div className={`${glassCard} p-12 text-center animate-[fadeIn_0.2s]`}>
          <h1 className="text-5xl font-black text-white mb-8">⏸️ PAUSED</h1>
          <div className="flex flex-col gap-4">
            <button onClick={onResume} className={`${glassButton} bg-emerald-500/30 hover:bg-emerald-500/50 text-white font-bold py-4 px-12 text-xl`}>
              ▶️ RESUME
            </button>
            <button onClick={onRestart} className={`${glassButton} bg-red-500/30 hover:bg-red-500/50 text-white font-bold py-4 px-12 text-xl`}>
              🔄 RESTART
            </button>
          </div>
          <p className="text-slate-400 mt-6 text-sm">Press ESC or I to resume</p>
        </div>
      </div>
    );
  }

  // Victory with Glass - FIX FINAL SCORE HERE
  if (gameState === GameState.GAME_COMPLETED) {
    const finalScore = calculateFinalScore();
    
    return (
      <div className="absolute inset-0 flex items-center justify-center z-20 bg-gradient-to-br from-yellow-900/90 via-orange-900/90 to-red-900/90 backdrop-blur-md overflow-y-auto">
        <div className="max-w-4xl w-full mx-4 my-8">
          <div className={`${glassCard} p-8 text-center mb-6 animate-[zoomIn_0.5s_ease-out]`}>
            <div className="text-8xl mb-6 animate-bounce">🏆</div>
            <h1 className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-yellow-400 to-orange-500 mb-4 drop-shadow-2xl">
              VICTORY!
            </h1>
            <p className="text-3xl text-emerald-400 font-bold mb-2">🌍 PLANET SAVED! 🌍</p>
            <p className="text-white text-xl">You defeated all 5 biome guardians!</p>
          </div>

          <div className={`${glassCard} p-8 mb-6`}>
            <h2 className="text-3xl font-black text-yellow-400 mb-6 text-center border-b-2 border-yellow-500/30 pb-4">
              📊 MISSION REPORT
            </h2>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div className={`${glassCard} p-4 text-center`}>
                <div className="text-slate-400 text-sm mb-1">⏱️ Total Time</div>
                <div className="text-2xl font-bold text-white">
                  {Math.floor(stats.totalPlayTime / 60)}m {stats.totalPlayTime % 60}s
                </div>
              </div>
              <div className={`${glassCard} p-4 text-center`}>
                <div className="text-slate-400 text-sm mb-1">📈 Final Level</div>
                <div className="text-2xl font-bold text-cyan-400">{stats.level}</div>
              </div>
              <div className={`${glassCard} p-4 text-center`}>
                <div className="text-slate-400 text-sm mb-1">💀 Enemies</div>
                <div className="text-2xl font-bold text-red-400">{stats.enemiesKilled}</div>
              </div>
              <div className={`${glassCard} p-4 text-center`}>
                <div className="text-slate-400 text-sm mb-1">⚔️ Damage Dealt</div>
                <div className="text-2xl font-bold text-orange-400">{Math.floor(stats.damageDealt)}</div>
              </div>
              <div className={`${glassCard} p-4 text-center`}>
                <div className="text-slate-400 text-sm mb-1">🛡️ Damage Taken</div>
                <div className="text-2xl font-bold text-purple-400">{Math.floor(stats.damageTaken)}</div>
              </div>
              <div className={`${glassCard} p-4 text-center bg-gradient-to-br from-yellow-500/20 to-orange-500/20`}>
                <div className="text-yellow-300 text-sm mb-1 font-bold">⭐ FINAL SCORE</div>
                <div className="text-3xl font-black text-yellow-400">{finalScore.toLocaleString()}</div>
              </div>
            </div>

            <div className={`${glassCard} p-4 mt-6`}>
              <div className="text-slate-300 text-sm mb-3 font-semibold">🏁 Stage Clear Times</div>
              <div className="grid grid-cols-5 gap-2">
                {stats.stageCompletionTimes.map((time, i) => (
                  <div key={i} className={`${glassCard} p-2 text-center`}>
                    <div className="text-xs text-slate-400">S{i + 1}</div>
                    <div className="text-sm font-bold text-white">{Math.floor(time / 60)}:{(time % 60).toString().padStart(2, '0')}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex gap-4">
            <button
              onClick={() => {
                setCurrentScore({
                  name: stats.name,
                  totalTime: stats.totalPlayTime,
                  score: finalScore,
                  heroClass: stats.heroClass
                });
                setShowLeaderboard(true);
              }}
              className={`${glassButton} flex-1 bg-yellow-500/30 hover:bg-yellow-500/50 text-white font-bold py-4 text-xl flex items-center justify-center gap-2`}
            >
              <span>🏆</span>
              <span>SUBMIT TO LEADERBOARD</span>
            </button>
            <button
              onClick={onRestart}
              className={`${glassButton} flex-1 bg-emerald-500/30 hover:bg-emerald-500/50 text-white font-bold py-4 text-xl`}
            >
              🔄 PLAY AGAIN
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default Menu;
