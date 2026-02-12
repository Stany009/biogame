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

  // RETRO STYLES - SOLID COLORS, NO BLUR
  const retroCard = "bg-slate-800 border-4 border-green-500 rounded-lg shadow-xl";
  const retroButton = "bg-green-600 hover:bg-green-500 border-2 border-green-400 text-white font-bold rounded transition-all hover:scale-105";
  const retroInput = "bg-slate-900 border-4 border-green-500 text-white rounded px-4 py-3 focus:outline-none focus:border-yellow-400";

  // Stage Cleared
  if (gameState === GameState.STAGE_CLEARED) {
      return (
        <div className="absolute inset-0 flex items-center justify-center z-50 bg-slate-900">
          <div className={`${retroCard} p-12 text-center`}>
            <h1 className="text-7xl font-black text-yellow-400 mb-6 animate-pulse">
              ⭐ STAGE {stats.stage} COMPLETE! ⭐
            </h1>
            <p className="text-3xl text-white font-bold">
              Preparing next challenge...
            </p>
          </div>
        </div>
      );
  }

  // Main Menu
  if (gameState === GameState.MENU) {
    if (showLeaderboard) {
      return <Leaderboard onClose={() => setShowLeaderboard(false)} currentScore={currentScore} />;
    }

    if (!nameEntered) {
      return (
        <div className="absolute inset-0 flex items-center justify-center z-20 bg-gradient-to-b from-green-900 to-teal-900 overflow-y-auto">
          <div className="text-center w-full max-w-2xl px-4 py-8">
            <div className="mb-8">
              <h1 className="text-6xl md:text-7xl font-black text-green-400 mb-4 tracking-tight" style={{textShadow: '4px 4px 0px #000'}}>
                BIODIVERSITY<br/>DEFENDER
              </h1>
              <p className="text-white mb-2 text-xl font-bold">🌍 Welcome, Guardian! 🌍</p>
              <p className="text-green-200 text-sm font-bold">Enter your name to begin your mission</p>
            </div>

            <div className={`${retroCard} p-8 mb-6`}>
              <div className="mb-6">
                <label className="text-green-400 font-black text-2xl mb-3 block">DEFENDER NAME</label>
                <input
                  type="text"
                  placeholder="Enter your hero name..."
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value.slice(0, 20))}
                  className={`${retroInput} w-full text-xl placeholder-green-600`}
                  maxLength={20}
                  autoFocus
                />
              </div>
              <button
                onClick={() => setNameEntered(true)}
                disabled={!playerName.trim()}
                className={`${retroButton} px-8 py-4 text-xl w-full ${!playerName.trim() ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                CONTINUE →
              </button>
            </div>

            <button
              onClick={() => setShowLeaderboard(true)}
              className="bg-yellow-600 hover:bg-yellow-500 border-2 border-yellow-400 text-white font-bold px-6 py-3 rounded transition-all"
            >
              🏆 VIEW LEADERBOARD
            </button>
          </div>
        </div>
      );
    }

    // Class Selection
    if (!selectedClass) {
      return (
        <div className="absolute inset-0 flex items-center justify-center z-20 bg-gradient-to-b from-green-900 to-teal-900 overflow-y-auto p-4">
          <div className={`${retroCard} p-8 max-w-4xl w-full`}>
            <h2 className="text-4xl md:text-5xl font-black text-yellow-400 text-center mb-6" style={{textShadow: '3px 3px 0px #000'}}>
              SELECT YOUR CLASS
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {Object.entries(CLASS_CONFIG).map(([key, config]) => (
                <button
                  key={key}
                  onClick={() => setSelectedClass(key as HeroClass)}
                  className="bg-slate-900 border-4 border-green-500 hover:border-yellow-400 rounded-lg p-6 transition-all hover:scale-105 text-left"
                >
                  <div className="text-5xl mb-3 text-center">{config.icon}</div>
                  <h3 className="text-2xl font-black text-green-400 mb-2 text-center">{config.name}</h3>
                  <p className="text-white text-sm mb-3">{config.description}</p>
                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between text-green-300">
                      <span>❤️ Health:</span>
                      <span className="font-bold">{config.maxHealth}</span>
                    </div>
                    <div className="flex justify-between text-red-300">
                      <span>⚔️ Strength:</span>
                      <span className="font-bold">{config.strength}</span>
                    </div>
                    <div className="flex justify-between text-blue-300">
                      <span>⚡ Speed:</span>
                      <span className="font-bold">{config.speed}</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      );
    }

    // Color Selection
    return (
      <div className="absolute inset-0 flex items-center justify-center z-20 bg-gradient-to-b from-green-900 to-teal-900 overflow-y-auto p-4">
        <div className={`${retroCard} p-8 max-w-2xl w-full`}>
          <h2 className="text-4xl font-black text-yellow-400 text-center mb-6" style={{textShadow: '3px 3px 0px #000'}}>
            CUSTOMIZE HERO
          </h2>

          <div className="mb-6">
            <label className="text-green-400 font-bold text-xl mb-3 block">PRIMARY COLOR</label>
            <div className="grid grid-cols-4 gap-3">
              {PALETTES.primary.map((color) => (
                <button
                  key={color}
                  onClick={() => setAppearance({...appearance, primaryColor: color})}
                  className={`h-16 rounded border-4 transition-all ${appearance.primaryColor === color ? 'border-yellow-400 scale-110' : 'border-slate-600'}`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          <div className="mb-8">
            <label className="text-green-400 font-bold text-xl mb-3 block">SECONDARY COLOR</label>
            <div className="grid grid-cols-4 gap-3">
              {PALETTES.secondary.map((color) => (
                <button
                  key={color}
                  onClick={() => setAppearance({...appearance, secondaryColor: color})}
                  className={`h-16 rounded border-4 transition-all ${appearance.secondaryColor === color ? 'border-yellow-400 scale-110' : 'border-slate-600'}`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setSelectedClass(null)}
              className="bg-red-600 hover:bg-red-500 border-2 border-red-400 text-white font-bold px-6 py-3 rounded flex-1"
            >
              ← BACK
            </button>
            <button
              onClick={() => onSelectClass(selectedClass!, appearance, playerName)}
              className={`${retroButton} px-6 py-3 flex-1 text-xl`}
            >
              START MISSION →
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Level Up
  if (gameState === GameState.LEVEL_UP && availablePerks) {
    return (
      <div className="absolute inset-0 flex items-center justify-center z-50 bg-slate-900/95 p-4">
        <div className={`${retroCard} p-8 max-w-4xl w-full`}>
          <h2 className="text-5xl font-black text-yellow-400 text-center mb-6 animate-pulse" style={{textShadow: '3px 3px 0px #000'}}>
            ⬆️ LEVEL UP! ⬆️
          </h2>
          <p className="text-white text-center mb-6 text-xl font-bold">Choose a perk:</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {availablePerks.map((perk) => (
              <button
                key={perk.id}
                onClick={() => {
                  setSelectedPerkId(perk.id);
                  onSelectPerk(perk.id);
                }}
                className={`bg-slate-900 border-4 ${perk.rarity === 'legendary' ? 'border-yellow-500' : perk.rarity === 'rare' ? 'border-purple-500' : 'border-green-500'} hover:scale-105 rounded-lg p-6 transition-all text-left`}
              >
                <h3 className={`text-2xl font-black mb-2 ${perk.rarity === 'legendary' ? 'text-yellow-400' : perk.rarity === 'rare' ? 'text-purple-400' : 'text-green-400'}`}>
                  {perk.name}
                </h3>
                <p className="text-white text-sm">{perk.description}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Pause/Game Over/Victory
  if ([GameState.VICTORY, GameState.GAME_OVER, GameState.PAUSED, GameState.GAME_COMPLETED].includes(gameState)) {
    if (showLeaderboard) {
      return <Leaderboard onClose={() => setShowLeaderboard(false)} currentScore={currentScore} />;
    }

    return (
      <div className="absolute inset-0 flex items-center justify-center z-50 bg-slate-900/95 p-4 overflow-y-auto">
        <div className={`${retroCard} p-8 max-w-2xl w-full`}>
          
          {/* Game Over */}
          {gameState === GameState.GAME_OVER && (
            <div className="text-center">
              <h1 className="text-6xl font-black text-red-500 mb-4" style={{textShadow: '4px 4px 0px #000'}}>
                GAME OVER
              </h1>
              <p className="text-white text-xl mb-6">Stage {stats.stage} • Level {stats.level}</p>
              <div className="flex gap-3 justify-center">
                <button onClick={onRestart} className={`${retroButton} px-8 py-3 text-xl`}>
                  TRY AGAIN
                </button>
              </div>
            </div>
          )}

          {/* Paused */}
          {gameState === GameState.PAUSED && (
            <div className="text-center">
              <h1 className="text-6xl font-black text-yellow-400 mb-6" style={{textShadow: '4px 4px 0px #000'}}>
                PAUSED
              </h1>
              <div className="space-y-3">
                <button onClick={onResume} className={`${retroButton} px-8 py-3 w-full text-xl`}>
                  RESUME
                </button>
                <button onClick={onRestart} className="bg-red-600 hover:bg-red-500 border-2 border-red-400 text-white font-bold px-8 py-3 w-full rounded text-xl">
                  RESTART
                </button>
              </div>
            </div>
          )}

          {/* Victory - Game Completed */}
          {gameState === GameState.GAME_COMPLETED && (
            <div className="max-w-2xl w-full">
              <div className="mb-6 text-center">
                <div className="text-6xl mb-4">🏆</div>
                <h1 className="text-5xl md:text-6xl text-yellow-400 mb-2 font-black" style={{textShadow: '3px 3px 0px #000'}}>
                  VICTORY!
                </h1>
                <p className="text-xl text-green-400 font-bold">PLANET SAVED</p>
                <p className="text-white mt-2">All 5 biomes restored!</p>
              </div>

              <div className="bg-slate-900 p-6 rounded-xl border-4 border-yellow-500 space-y-3 text-left mb-6">
                <h2 className="text-2xl text-yellow-400 font-black mb-4 text-center border-b-2 border-yellow-500 pb-2">
                  MISSION REPORT
                </h2>
                
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-slate-800 p-3 rounded border-2 border-green-500">
                    <div className="text-green-400 text-xs font-bold">TOTAL TIME</div>
                    <div className="text-2xl font-black text-white">
                      {Math.floor(stats.totalPlayTime / 60)}m {stats.totalPlayTime % 60}s
                    </div>
                  </div>

                  <div className="bg-slate-800 p-3 rounded border-2 border-blue-500">
                    <div className="text-blue-400 text-xs font-bold">FINAL LEVEL</div>
                    <div className="text-2xl font-black text-blue-400">{stats.level}</div>
                  </div>

                  <div className="bg-slate-800 p-3 rounded border-2 border-red-500">
                    <div className="text-red-400 text-xs font-bold">ENEMIES DEFEATED</div>
                    <div className="text-2xl font-black text-red-400">{stats.enemiesKilled}</div>
                  </div>

                  <div className="bg-slate-800 p-3 rounded border-2 border-orange-500">
                    <div className="text-orange-400 text-xs font-bold">DAMAGE DEALT</div>
                    <div className="text-2xl font-black text-orange-400">{Math.floor(stats.damageDealt)}</div>
                  </div>

                  <div className="bg-slate-800 p-3 rounded border-2 border-purple-500">
                    <div className="text-purple-400 text-xs font-bold">DAMAGE TAKEN</div>
                    <div className="text-2xl font-black text-purple-400">{Math.floor(stats.damageTaken)}</div>
                  </div>

                  <div className="bg-slate-800 p-3 rounded border-2 border-yellow-500">
                    <div className="text-yellow-400 text-xs font-bold">FINAL SCORE</div>
                    <div className="text-2xl font-black text-yellow-400">{calculateFinalScore()}</div>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t-2 border-slate-700">
                  <div className="text-slate-400 text-sm font-bold mb-2">STAGE CLEAR TIMES</div>
                  <div className="grid grid-cols-5 gap-2">
                    {stats.stageCompletionTimes.map((time, i) => (
                      <div key={i} className="bg-slate-800 p-2 rounded text-center border-2 border-green-600">
                        <div className="text-xs text-green-400 font-bold">S{i + 1}</div>
                        <div className="text-sm font-black text-white">{Math.floor(time / 60)}:{(time % 60).toString().padStart(2, '0')}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <button
                  onClick={() => {
                    setCurrentScore({
                      name: stats.name,
                      totalTime: stats.totalPlayTime,
                      score: calculateFinalScore(),
                      heroClass: stats.heroClass
                    });
                    setShowLeaderboard(true);
                  }}
                  className={`${retroButton} px-8 py-4 w-full text-xl`}
                >
                  🏆 SUBMIT TO LEADERBOARD
                </button>
                <button onClick={onRestart} className="bg-slate-700 hover:bg-slate-600 border-2 border-slate-500 text-white font-bold px-8 py-3 w-full rounded text-xl">
                  PLAY AGAIN
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return null;
};

export default Menu;
