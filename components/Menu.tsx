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

  useEffect(() => {
    if (gameState === GameState.MENU) {
        setSelectedClass(null);
        setNameEntered(false);
        setPlayerName('');
    }
  }, [gameState]);

  // Don't render menu overlay during gameplay or dialogue
  if (gameState === GameState.PLAYING || gameState === GameState.DIALOGUE) return null;

  // Stage Cleared Overlay (Animated)
  if (gameState === GameState.STAGE_CLEARED) {
      return (
        <div className="absolute inset-0 flex flex-col items-center justify-center z-50 bg-black/60 backdrop-blur-sm">
             <div className="flex flex-col items-center animate-pulse">
                 <h1 className="text-6xl text-transparent bg-clip-text bg-gradient-to-br from-yellow-300 to-orange-500 font-extrabold drop-shadow-[0_5px_5px_rgba(0,0,0,0.8)] mb-6 tracking-tighter transform scale-110 transition-all duration-500 text-center">
                   STAGE COMPLETE
                 </h1>
                 <div className="bg-slate-900/80 p-6 rounded-xl border-2 border-yellow-500/50 backdrop-blur-md shadow-2xl flex flex-col items-center min-w-[300px]">
                    <p className="text-xl text-yellow-100 mb-4 font-bold tracking-widest uppercase">Biomass Preserved</p>
                    <div className="w-64 h-6 bg-slate-800 rounded-full overflow-hidden border border-slate-600 mb-6 relative">
                         <div className="h-full bg-green-500 transition-all duration-1000 ease-out" style={{ width: `${(stats.currentHealth / stats.maxHealth) * 100}%` }}></div>
                         <div className="absolute inset-0 flex items-center justify-center text-xs text-white font-mono font-bold drop-shadow-md">
                             {Math.floor(stats.currentHealth)} / {stats.maxHealth}
                         </div>
                    </div>
                    <div className="flex gap-2 items-center text-slate-400 text-sm animate-bounce mt-4">
                        <span>Preparing next sector</span>
                        <span className="text-yellow-400 text-xl">...</span>
                    </div>
                 </div>
             </div>
        </div>
      );
  }

  // Class Selection Screen
  if (gameState === GameState.MENU) {
    // Name Entry Screen (NEW!)
    if (!nameEntered) {
      return (
        <div className="absolute inset-0 flex items-center justify-center z-20 bg-slate-900 overflow-y-auto">
          <div className="text-center w-full max-w-2xl px-4 py-8">
            <div className="mb-8">
              <h1 className="text-3xl md:text-5xl text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-600 mb-4 font-bold tracking-tight drop-shadow-lg break-words px-2">
                BIODIVERSITY DEFENDER
              </h1>
              <p className="text-slate-400 mb-2 text-lg">Welcome, Guardian!</p>
              <p className="text-slate-500 text-sm">Enter your name to begin your mission</p>
            </div>

            <div className="bg-slate-800 border-2 border-slate-600 rounded-xl p-8 mb-6">
              <label className="block text-slate-300 text-sm font-bold mb-4">
                DEFENDER NAME
              </label>
              <input
                type="text"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value.slice(0, 20))}
                placeholder="Enter your name"
                className="w-full px-6 py-4 bg-slate-900 border-2 border-slate-700 rounded-lg text-white text-xl text-center placeholder-slate-500 focus:border-green-500 focus:outline-none mb-4"
                maxLength={20}
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && playerName.trim()) {
                    e.preventDefault();
                    setNameEntered(true);
                  }
                }}
              />
              <p className="text-slate-500 text-xs mb-6">
                This name will appear on the leaderboard
              </p>
              <button
                onClick={() => setNameEntered(true)}
                disabled={!playerName.trim()}
                className={`w-full py-4 rounded-lg font-bold text-lg transition-all ${
                  playerName.trim()
                    ? 'bg-green-600 hover:bg-green-500 text-white shadow-lg hover:scale-105'
                    : 'bg-slate-700 text-slate-500 cursor-not-allowed'
                }`}
              >
                CONTINUE
              </button>
            </div>

            {/* Leaderboard Button */}
            <button
              onClick={() => setShowLeaderboard(true)}
              className="bg-yellow-600 hover:bg-yellow-500 text-white font-bold py-3 px-6 rounded-lg shadow-lg transition-all hover:scale-105 flex items-center gap-2 mx-auto"
            >
              <span>🏆</span>
              <span>VIEW LEADERBOARD</span>
            </button>

            {/* Leaderboard Modal */}
            {showLeaderboard && (
              <Leaderboard
                onClose={() => setShowLeaderboard(false)}
                currentScore={null}
              />
            )}
          </div>
        </div>
      );
    }

    // Class Selection Screen
    if (!selectedClass) {
      return (
        <div className="absolute inset-0 flex items-center justify-center z-20 bg-slate-900 overflow-y-auto">
          <div className="text-center w-full max-w-5xl px-4 min-h-screen md:min-h-0 py-8 md:py-0 flex flex-col justify-center">
            <div className="mb-4">
              <h1 className="text-3xl md:text-5xl text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-600 mb-2 font-bold tracking-tighter drop-shadow-lg">
                BIODIVERSITY DEFENDER
              </h1>
              <p className="text-slate-400 mb-2 text-xs md:text-base">
                Welcome, <span className="text-green-400 font-bold">{playerName}</span>!
              </p>
              <p className="text-slate-500 text-xs md:text-sm">The ecosystem is under attack. Choose a guardian.</p>
            </div>
            
            {/* Leaderboard Button */}
            <div className="mb-6">
              <button
                onClick={() => setShowLeaderboard(true)}
                className="bg-yellow-600 hover:bg-yellow-500 text-white font-bold py-2 px-6 rounded-lg shadow-lg transition-all hover:scale-105 flex items-center gap-2 mx-auto"
              >
                <span>🏆</span>
                <span>VIEW LEADERBOARD</span>
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 w-full max-w-4xl mx-auto pb-4">
              {Object.values(HeroClass).map((c) => {
                const config = CLASS_CONFIG[c];
                return (
                  <button 
                    key={c}
                    onClick={() => {
                      setSelectedClass(c);
                      setAppearance({
                        primaryColor: config.color,
                        secondaryColor: PALETTES.secondary[0]
                      });
                    }}
                    className="bg-slate-800 border-2 border-slate-700 hover:border-white hover:bg-slate-750 p-4 rounded-xl transition-all transform hover:-translate-y-1 group shadow-xl relative overflow-hidden flex flex-col items-center h-[380px] md:h-[420px] justify-between"
                  >
                    <div className="absolute top-0 right-0 bg-slate-900 border-l border-b border-slate-600 text-white text-[10px] font-bold px-3 py-1 rounded-bl tracking-wider uppercase">
                      {config.attackType}
                    </div>
                    
                    {/* Top Section */}
                    <div className="mt-6 flex flex-col items-center w-full">
                       <div className="w-16 h-16 md:w-20 md:h-20 rounded-full shadow-[0_0_20px_rgba(255,255,255,0.1)] border-4 border-white mb-4 transition-transform group-hover:scale-110" style={{ backgroundColor: config.color }}></div>
                       <h3 className="text-xl md:text-2xl font-bold text-white uppercase tracking-wide">{c}</h3>
                       <div className="w-12 h-1 bg-slate-600 rounded-full mt-2 mb-2"></div>
                    </div>

                    {/* Middle Section: Description */}
                    <div className="flex-grow flex items-center justify-center px-2">
                        <p className="text-[11px] md:text-xs text-slate-300 text-center leading-relaxed">
                          {config.description}
                        </p>
                    </div>
                    
                    {/* Bottom Section: Stats */}
                    <div className="w-full grid grid-cols-2 gap-2 mt-2">
                       <div className="bg-slate-900 p-2 rounded border border-slate-700 flex justify-between items-center">
                          <span className="text-[10px] text-slate-500 font-bold">HP</span>
                          <span className="text-xs text-white font-mono">{config.maxHealth}</span>
                       </div>
                       <div className="bg-slate-900 p-2 rounded border border-slate-700 flex justify-between items-center">
                          <span className="text-[10px] text-slate-500 font-bold">PWR</span>
                          <span className="text-xs text-white font-mono">{config.strength}</span>
                       </div>
                       <div className="bg-slate-900 p-2 rounded border border-slate-700 flex justify-between items-center">
                          <span className="text-[10px] text-slate-500 font-bold">SPD</span>
                          <span className="text-xs text-white font-mono">{config.speed}</span>
                       </div>
                       <div className="bg-slate-900 p-2 rounded border border-slate-700 flex justify-between items-center">
                          <span className="text-[10px] text-slate-500 font-bold">RNG</span>
                          <span className="text-xs text-white font-mono">{config.attackRange}</span>
                       </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Back Button */}
            <button
              onClick={() => setNameEntered(false)}
              className="mt-4 text-slate-500 hover:text-slate-300 text-sm transition-colors"
            >
              ← Change Name
            </button>

            {/* Leaderboard Modal */}
            {showLeaderboard && (
              <Leaderboard
                onClose={() => setShowLeaderboard(false)}
                currentScore={null}
              />
            )}
          </div>
        </div>
      );
    } else {
      // Customization Screen
      const config = CLASS_CONFIG[selectedClass];
      return (
        <div className="absolute inset-0 flex items-center justify-center z-20 bg-slate-900/95 overflow-y-auto p-4">
          <div className="bg-slate-800 border-4 border-slate-600 p-6 md:p-8 rounded-xl max-w-2xl w-full flex flex-col items-center shadow-2xl my-auto">
             <h2 className="text-2xl md:text-3xl text-white font-bold mb-6">Customize {selectedClass}</h2>
             
             {/* Character Preview Circle */}
             <div className="relative mb-6">
                 <div className="w-32 h-32 md:w-40 md:h-40 rounded-full border-8 border-white shadow-2xl" style={{ backgroundColor: appearance.primaryColor }}>
                     <div className="absolute top-1/4 w-full flex justify-center gap-6">
                         <div className="w-3 h-3 md:w-4 md:h-4 bg-white rounded-full shadow-lg"></div>
                         <div className="w-3 h-3 md:w-4 md:h-4 bg-white rounded-full shadow-lg"></div>
                     </div>
                     <div className="absolute bottom-1/4 w-full flex justify-center">
                         <div className="w-8 md:w-12 h-1 md:h-2 rounded-full shadow-lg" style={{ backgroundColor: appearance.secondaryColor }}></div>
                     </div>
                 </div>
             </div>

             {/* Color Selection */}
             <div className="w-full mb-6 space-y-6">
                 <div>
                     <label className="text-white text-sm font-bold mb-3 block">Primary Color</label>
                     <div className="grid grid-cols-4 md:grid-cols-5 gap-3">
                         {PALETTES.primary.map(color => (
                             <button 
                                 key={color} 
                                 onClick={() => setAppearance({...appearance, primaryColor: color})}
                                 className={`w-full h-12 md:h-14 rounded-lg transition-all transform ${appearance.primaryColor === color ? 'ring-4 ring-white scale-105 shadow-xl' : 'ring-2 ring-slate-600 hover:scale-105'}`}
                                 style={{ backgroundColor: color }}
                             />
                         ))}
                     </div>
                 </div>
                 <div>
                     <label className="text-white text-sm font-bold mb-3 block">Accent Color</label>
                     <div className="grid grid-cols-4 md:grid-cols-5 gap-3">
                         {PALETTES.secondary.map(color => (
                             <button 
                                 key={color} 
                                 onClick={() => setAppearance({...appearance, secondaryColor: color})}
                                 className={`w-full h-12 md:h-14 rounded-lg transition-all transform ${appearance.secondaryColor === color ? 'ring-4 ring-white scale-105 shadow-xl' : 'ring-2 ring-slate-600 hover:scale-105'}`}
                                 style={{ backgroundColor: color }}
                             />
                         ))}
                     </div>
                 </div>
             </div>

             {/* Action Buttons */}
             <div className="flex gap-4 w-full">
                 <button 
                     onClick={() => setSelectedClass(null)}
                     className="flex-1 bg-slate-700 hover:bg-slate-600 text-white font-bold py-3 md:py-4 px-6 rounded-lg shadow-lg transition-all"
                 >
                     BACK
                 </button>
                 <button 
                     onClick={() => onSelectClass(selectedClass, appearance, playerName)}
                     className="flex-1 bg-green-600 hover:bg-green-500 text-white font-bold py-3 md:py-4 px-6 rounded-lg shadow-lg transition-transform hover:scale-105"
                 >
                     START MISSION
                 </button>
             </div>
          </div>
        </div>
      );
    }
  }

  // Level Up / Perk Selection Overlay
  if (gameState === GameState.LEVEL_UP && availablePerks && availablePerks.length > 0) {
    return (
      <div className="absolute inset-0 flex items-center justify-center z-50 bg-black/70 backdrop-blur-sm p-4 overflow-y-auto">
        <div className="bg-slate-800 border-4 border-yellow-500/50 p-6 md:p-8 rounded-xl max-w-4xl w-full shadow-2xl">
           <h2 className="text-3xl md:text-4xl text-yellow-400 mb-2 font-bold text-center drop-shadow-md">EVOLUTION POINT</h2>
           <p className="text-slate-300 mb-6 text-center">Choose an adaptation to enhance your abilities</p>
           
           <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
               {availablePerks.map(perk => (
                   <button 
                       key={perk.id}
                       onClick={() => setSelectedPerkId(perk.id)}
                       className={`p-4 md:p-5 rounded-xl transition-all transform hover:-translate-y-1 text-left ${
                           selectedPerkId === perk.id 
                               ? 'bg-green-700 border-4 border-green-400 shadow-2xl scale-105' 
                               : 'bg-slate-700 border-2 border-slate-600 hover:border-green-500'
                       }`}
                   >
                       <div className="text-2xl md:text-3xl mb-2">{perk.icon || '⚡'}</div>
                       <h3 className="text-base md:text-lg font-bold text-white mb-2">{perk.name}</h3>
                       <p className="text-xs md:text-sm text-slate-300 leading-relaxed">{perk.description}</p>
                   </button>
               ))}
           </div>

           <button 
               onClick={() => {
                   if (selectedPerkId) {
                       onSelectPerk(selectedPerkId);
                       setSelectedPerkId(null);
                   }
               }}
               disabled={!selectedPerkId}
               className={`w-full py-3 md:py-4 font-bold text-lg rounded-lg transition-all ${
                   selectedPerkId 
                       ? 'bg-green-600 hover:bg-green-500 text-white shadow-lg hover:scale-105 cursor-pointer' 
                       : 'bg-slate-600 text-slate-400 cursor-not-allowed'
               }`}
           >
               ADAPT & CONTINUE
           </button>
        </div>
      </div>
    );
  }

  // Victory / Game Over / Pause States Container
  if ([GameState.VICTORY, GameState.GAME_OVER, GameState.PAUSED, GameState.GAME_COMPLETED].includes(gameState)) {
    return (
      <div className="absolute inset-0 flex items-center justify-center z-50 bg-black/80 backdrop-blur-sm overflow-y-auto p-4">
        <div className="text-center max-w-4xl w-full">
          {/* Victory (Boss Defeated) */}
          {gameState === GameState.VICTORY && (
            <div className="flex flex-col items-center">
                 <h1 className="text-5xl md:text-6xl text-green-400 mb-4 font-bold drop-shadow-lg animate-pulse">GUARDIAN DEFEATED</h1>
                 <p className="text-slate-300 mb-8 text-lg">You've cleared this biome, but the mission continues...</p>
                 <div className="flex gap-4">
                     <button onClick={onRestart} className="bg-green-600 hover:bg-green-500 text-white font-bold py-3 px-8 rounded shadow-lg transition-transform hover:scale-105">PLAY AGAIN</button>
                 </div>
            </div>
          )}

          {/* Game Over */}
          {gameState === GameState.GAME_OVER && (
            <div>
              <h1 className="text-4xl md:text-5xl text-red-500 mb-4 font-bold drop-shadow-md">DEFEAT</h1>
              <p className="text-slate-400 mb-8">The invasive forces were too strong.</p>
              <button 
                onClick={onRestart}
                className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 px-8 rounded shadow-lg transition-transform hover:scale-105"
              >
                RETRY
              </button>
            </div>
          )}

          {/* Game Completed - Victory Screen with Scoreboard */}
          {gameState === GameState.GAME_COMPLETED && (
            <div className="max-w-2xl w-full max-h-[80vh] overflow-y-auto">
              <div className="mb-6 text-center">
                <div className="text-6xl mb-4 animate-bounce">🏆</div>
                <h1 className="text-5xl md:text-6xl text-yellow-400 mb-2 font-bold drop-shadow-lg">VICTORY!</h1>
                <p className="text-xl text-green-400 font-semibold">PLANET SAVED</p>
                <p className="text-slate-300 mt-2">You defeated all 5 biome guardians and restored nature!</p>
              </div>

              {/* Scoreboard */}
              <div className="bg-slate-900/80 p-6 rounded-xl border-2 border-yellow-500/50 space-y-3 text-left">
                <h2 className="text-2xl text-yellow-400 font-bold mb-4 text-center border-b border-yellow-500/30 pb-2">MISSION REPORT</h2>
                
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-slate-800/50 p-3 rounded border border-slate-700">
                    <div className="text-slate-400 text-xs uppercase">Total Time</div>
                    <div className="text-lg md:text-2xl font-bold text-white">
                      {Math.floor(stats.totalPlayTime / 60)}m {stats.totalPlayTime % 60}s
                    </div>
                  </div>

                  <div className="bg-slate-800/50 p-3 rounded border border-slate-700">
                    <div className="text-slate-400 text-xs uppercase">Final Level</div>
                    <div className="text-lg md:text-2xl font-bold text-blue-400">{stats.level}</div>
                  </div>

                  <div className="bg-slate-800/50 p-3 rounded border border-slate-700">
                    <div className="text-slate-400 text-xs uppercase">Enemies Defeated</div>
                    <div className="text-lg md:text-2xl font-bold text-red-400">{stats.enemiesKilled}</div>
                  </div>

                  <div className="bg-slate-800/50 p-3 rounded border border-slate-700">
                    <div className="text-slate-400 text-xs uppercase">Damage Dealt</div>
                    <div className="text-lg md:text-2xl font-bold text-orange-400">{Math.floor(stats.damageDealt)}</div>
                  </div>

                  <div className="bg-slate-800/50 p-3 rounded border border-slate-700">
                    <div className="text-slate-400 text-xs uppercase">Damage Taken</div>
                    <div className="text-lg md:text-2xl font-bold text-purple-400">{Math.floor(stats.damageTaken)}</div>
                  </div>

                  <div className="bg-slate-800/50 p-3 rounded border border-slate-700">
                    <div className="text-slate-400 text-xs uppercase">Final Score</div>
                    <div className="text-2xl font-bold text-yellow-400">{stats.score}</div>
                  </div>
                </div>

                {/* Stage Completion Times */}
                <div className="mt-4 pt-4 border-t border-slate-700">
                  <div className="text-slate-400 text-sm uppercase mb-2">Stage Clear Times</div>
                  <div className="grid grid-cols-5 gap-2">
                    {stats.stageCompletionTimes.map((time, i) => (
                      <div key={i} className="bg-slate-800 p-2 rounded text-center">
                        <div className="text-xs text-slate-400">S{i + 1}</div>
                        <div className="text-sm font-mono text-white">{Math.floor(time / 60)}:{(time % 60).toString().padStart(2, '0')}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button 
                  onClick={() => {
                    setCurrentScore({
                      name: stats.name,
                      totalTime: stats.totalPlayTime,
                      score: stats.score,
                      heroClass: stats.heroClass
                    });
                    setShowLeaderboard(true);
                  }}
                  className="flex-1 bg-yellow-600 hover:bg-yellow-500 text-white font-bold py-3 px-6 rounded shadow-lg transition-transform hover:scale-105 flex items-center justify-center gap-2"
                >
                  <span>🏆</span>
                  <span>SUBMIT TO LEADERBOARD</span>
                </button>
                <button 
                  onClick={onRestart}
                  className="flex-1 bg-green-600 hover:bg-green-500 text-white font-bold py-3 px-6 rounded shadow-lg transition-transform hover:scale-105"
                >
                  PLAY AGAIN
                </button>
              </div>
            </div>
          )}

          {/* Pause */}
          {gameState === GameState.PAUSED && (
            <div>
                <h2 className="text-3xl text-white mb-6 font-bold tracking-[0.2em] border-b border-slate-600 pb-4 inline-block">PAUSED</h2>
                
                <div className="text-left bg-slate-900/50 p-6 rounded-lg mb-8 text-sm space-y-3 border border-slate-700">
                   <div className="flex justify-between border-b border-slate-800 pb-2">
                       <span className="text-slate-400">Class</span>
                       <span className="font-bold text-green-400">{stats.heroClass}</span>
                   </div>
                   <div className="flex justify-between border-b border-slate-800 pb-2">
                       <span className="text-slate-400">Mission</span>
                       <span className="font-bold text-white">{stats.currentQuest.title}</span>
                   </div>
                   <div className="flex justify-between">
                       <span className="text-slate-400">Level</span>
                       <span className="font-bold text-blue-400">{stats.level}</span>
                   </div>
                </div>

                <div className="flex justify-center gap-4">
                  <button onClick={onResume} className="bg-green-600 hover:bg-green-500 text-white font-bold py-2 px-6 rounded transition-colors w-32">RESUME</button>
                  <button onClick={onRestart} className="bg-red-600 hover:bg-red-500 text-white font-bold py-2 px-6 rounded transition-colors w-32">QUIT</button>
              </div>
            </div>
          )}
        </div>
       
        {/* Leaderboard Modal */}
        {showLeaderboard && (
          <Leaderboard
            onClose={() => {
              setShowLeaderboard(false);
              setCurrentScore(null);
            }}
            currentScore={currentScore}
          />
        )}
      </div>
    );
  }

  return null;
};
  
export default Menu;
