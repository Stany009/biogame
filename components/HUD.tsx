import React, { useState } from 'react';
import { PlayerStats, GameState } from '../types';

interface HUDProps {
  stats: PlayerStats;
  gameState: GameState;
}

const HUD: React.FC<HUDProps> = ({ stats, gameState }) => {
  const [showObjectives, setShowObjectives] = useState(true);

  // Allow HUD to render in DIALOGUE state as well to see context
  if (gameState !== GameState.PLAYING && gameState !== GameState.LEVEL_UP && gameState !== GameState.VICTORY && gameState !== GameState.DIALOGUE) return null;

  // Calculate health color
  const hpPct = stats.currentHealth / stats.maxHealth;
  const healthColor = hpPct > 0.6 ? 'bg-green-500' : hpPct > 0.3 ? 'bg-yellow-500' : 'bg-red-500';
  const healthWidth = `${Math.max(0, hpPct) * 100}%`;
  
  const xpPct = stats.xp / stats.xpToNextLevel;
  const xpWidth = `${Math.max(0, xpPct) * 100}%`;

  const quest = stats.currentQuest;
  const weapon = stats.equippedWeapon;
  const dialogue = stats.currentDialogue;

  return (
    <div className="absolute inset-0 pointer-events-none p-2 md:p-4 flex flex-col justify-between text-xs md:text-sm">
      {/* Top Bar */}
      <div className="flex justify-between items-start gap-2 flex-wrap md:flex-nowrap">
        {/* Player Status */}
        <div className="flex flex-col gap-1 md:gap-2">
            <div className="flex items-center gap-1 md:gap-2 flex-wrap">
                <div className="bg-slate-800 text-white font-bold px-2 md:px-3 py-0.5 md:py-1 rounded border border-slate-600 shadow-md text-[10px] md:text-xs">
                    {stats.heroClass}
                </div>
                <div className="bg-blue-900 bg-opacity-90 p-0.5 px-2 md:p-1 md:px-3 rounded-lg border border-blue-700 text-white text-[9px] md:text-xs shadow-md">
                    LVL <span className="text-sm md:text-lg font-bold text-blue-300">{stats.level}</span>
                </div>
                <div className="bg-red-900 bg-opacity-90 p-0.5 px-2 md:p-1 md:px-3 rounded-lg border border-red-700 text-white text-[9px] md:text-xs shadow-md">
                    STAGE <span className="text-sm md:text-lg font-bold text-red-300">{stats.stage}</span>
                </div>
            </div>

            {/* Health Bar */}
            <div className="bg-slate-900 bg-opacity-90 p-1.5 md:p-2 rounded-lg border border-slate-600 w-40 sm:w-48 md:w-64 shadow-lg">
                <div className="flex justify-between text-[9px] md:text-[10px] text-slate-300 mb-0.5 md:mb-1 font-bold">
                    <span>HP</span>
                    <span>{Math.floor(stats.currentHealth)}/{stats.maxHealth}</span>
                </div>
                <div className="w-full h-3 md:h-4 bg-slate-700 rounded-full overflow-hidden border border-slate-600">
                    <div className={`h-full ${healthColor} transition-all duration-300`} style={{ width: healthWidth }}></div>
                </div>
            </div>

            {/* XP Bar */}
            <div className="w-40 sm:w-48 md:w-64 h-1.5 md:h-2 bg-slate-800 rounded-full overflow-hidden border border-slate-600">
                 <div className="h-full bg-purple-500 transition-all duration-300" style={{ width: xpWidth }}></div>
            </div>
            
            {/* Weapon Display */}
            <div className="bg-slate-900 bg-opacity-90 p-1.5 md:p-2 rounded-lg border border-slate-600 w-40 sm:w-48 md:w-64 shadow-lg mt-1 md:mt-2 flex items-center gap-2 md:gap-3">
                <div className="text-[9px] md:text-[10px] uppercase text-slate-400 font-bold shrink-0">Weapon:</div>
                <div className="flex-1 font-bold text-[10px] md:text-sm truncate" style={{ color: weapon ? weapon.color : '#ccc' }}>
                    {weapon ? weapon.name : 'Standard'}
                </div>
            </div>
            
            {/* Boss Weakness Indicator */}
            {stats.bossWeakness > 0 && (
              <div className="bg-slate-900 bg-opacity-90 p-1.5 md:p-2 rounded-lg border border-purple-500 w-40 sm:w-48 md:w-64 shadow-lg mt-1 md:mt-2">
                  <div className="flex items-center gap-2">
                      <div className="w-2 h-2 md:w-3 md:h-3 rounded-full bg-purple-400 animate-pulse"></div>
                      <span className="text-[9px] md:text-xs text-purple-200 font-bold uppercase">Boss Weakness</span>
                      <span className="ml-auto text-purple-400 font-mono text-[10px] md:text-sm">{stats.bossWeakness}%</span>
                  </div>
              </div>
            )}
        </div>

        {/* Quest Tracker (MMO Style) */}
        <div className="flex flex-col gap-1 md:gap-2 items-end">
          <button 
            onClick={() => setShowObjectives(!showObjectives)}
            className="pointer-events-auto bg-slate-800 hover:bg-slate-700 text-white text-[9px] md:text-[10px] font-bold px-1.5 md:px-2 py-0.5 md:py-1 rounded border border-slate-600 shadow-md transition-colors"
          >
            {showObjectives ? 'HIDE' : 'SHOW'}
          </button>

          {showObjectives && (
            <>
              <div className="bg-black bg-opacity-60 p-2 md:p-4 rounded-lg border-l-2 md:border-l-4 border-yellow-500 text-white w-40 sm:w-48 md:w-64 shadow-lg backdrop-blur-sm">
                  <h3 className="text-yellow-400 font-bold text-[10px] md:text-sm mb-0.5 md:mb-1 uppercase tracking-wider">Current Objective</h3>
                  <p className="font-bold text-[10px] md:text-sm mb-0.5 md:mb-1 leading-tight">{quest.title}</p>
                  <p className="text-[9px] md:text-xs text-slate-300 mb-1 md:mb-2 leading-tight">{quest.description}</p>
                  <div className="flex justify-between text-[9px] md:text-xs font-mono bg-slate-800 p-0.5 md:p-1 rounded">
                      <span>Progress:</span>
                      <span className={quest.completed ? "text-green-400" : "text-white"}>
                          {quest.currentAmount} / {quest.targetAmount}
                      </span>
                  </div>
              </div>
              
              <div className="bg-black bg-opacity-60 p-2 md:p-3 rounded-lg border-l-2 md:border-l-4 border-cyan-500 text-white w-40 sm:w-48 md:w-64 shadow-lg backdrop-blur-sm">
                 <h3 className="text-cyan-400 font-bold text-[9px] md:text-[10px] mb-0.5 md:mb-1 uppercase tracking-wider">Side Mission</h3>
                 <p className="text-[9px] md:text-xs text-slate-300 leading-tight">Destroy Toxic Waste & Traps to weaken the boss.</p>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Story Dialogue Overlay */}
      {dialogue && (
          <div className="absolute inset-x-0 bottom-12 md:bottom-20 flex justify-center pointer-events-auto px-2 md:px-4">
              <div className="bg-slate-900/95 border-2 border-white/50 p-3 md:p-6 rounded-xl w-full max-w-2xl shadow-2xl flex gap-3 md:gap-6 items-center animate-in slide-in-from-bottom-10 fade-in duration-300">
                  <div className="text-2xl md:text-4xl bg-slate-800 p-2 md:p-3 rounded-full border border-slate-600 shadow-inner w-12 h-12 md:w-16 md:h-16 flex items-center justify-center shrink-0">
                      {dialogue.avatar || '📡'}
                  </div>
                  <div className="flex-1 min-w-0">
                      <div className="text-yellow-400 font-bold uppercase tracking-widest text-[9px] md:text-xs mb-0.5 md:mb-1">{dialogue.speaker}</div>
                      <div className="text-white text-xs md:text-base lg:text-lg leading-relaxed font-mono">
                          {dialogue.text}
                      </div>
                      <div className="mt-1 md:mt-2 text-right text-[9px] md:text-[10px] text-slate-400 animate-pulse">
                          PRESS SPACE ►
                      </div>
                  </div>
              </div>
          </div>
      )}

      {/* Bottom Controls (Only show if not in dialogue) - Hidden on small screens */}
      {!dialogue && (
          <div className="hidden md:flex justify-center">
              <div className="bg-slate-900 bg-opacity-90 px-4 md:px-6 py-1.5 md:py-2 rounded-full border border-slate-600 text-[9px] md:text-[10px] text-slate-300 flex gap-3 md:gap-6 shadow-lg">
                 <span><b className="text-white bg-slate-700 px-1 rounded">WASD</b> MOVE</span>
                 <span><b className="text-white bg-slate-700 px-1 rounded">MOUSE</b> AIM/ATTACK</span>
                 <span><b className="text-white bg-slate-700 px-1 rounded">SPACE</b> DASH</span>
                 <span><b className="text-white bg-slate-700 px-1 rounded">C</b> BLOCK</span>
              </div>
          </div>
      )}
    </div>
  );
};

export default HUD;
