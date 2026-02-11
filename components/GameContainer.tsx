import React, { useEffect, useRef, useState } from 'react';
import { GameEngine } from '../game/GameEngine';
import { GameState, PlayerStats, HeroClass, Perk, CharacterAppearance } from '../types';
import { SCREEN_WIDTH, SCREEN_HEIGHT } from '../constants';
import Menu from './Menu';
import HUD from './HUD';

const GameContainer: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const requestRef = useRef<number>(0);
  const lastPauseTimeRef = useRef<number>(0);
  
  const [stats, setStats] = useState<PlayerStats | null>(null);
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [availablePerks, setAvailablePerks] = useState<Perk[]>([]);

  // 🎮 CHEAT FUNCTION - Can be called from anywhere
  const activateCheat = () => {
    if (!engineRef.current) {
      alert('Game engine not ready!');
      return;
    }

    console.log('🎮 CHEAT ACTIVATED!');

    // Auto-select class if needed
    if (engineRef.current.state === GameState.MENU && typeof engineRef.current.selectClass === 'function') {
      console.log('Selecting class...');
      engineRef.current.selectClass(
        HeroClass.GUARDIAN,
        { primaryColor: '#22c55e', secondaryColor: '#10b981' },
        'CheatWinner'
      );
    }

    // Set winning stats
    engineRef.current.stats.stage = 5;
    engineRef.current.stats.questsCompleted = 5;
    engineRef.current.stats.enemiesKilled = 89;
    engineRef.current.stats.damageDealt = 29535;
    engineRef.current.stats.damageTaken = 1275;
    engineRef.current.stats.level = 11;
    engineRef.current.stats.totalPlayTime = 612;
    engineRef.current.stats.stageCompletionTimes = [118, 111, 85, 130, 151];
    engineRef.current.stats.heroClass = HeroClass.GUARDIAN;
    
    // Calculate score
    engineRef.current.stats.score = Math.floor(
      engineRef.current.stats.enemiesKilled * 100 +
      engineRef.current.stats.damageDealt * 0.5 +
      engineRef.current.stats.questsCompleted * 500 -
      engineRef.current.stats.damageTaken * 0.25
    );

    console.log('Stats set:', engineRef.current.stats);

    // Force state change
    engineRef.current.state = GameState.GAME_COMPLETED;
    setGameState(GameState.GAME_COMPLETED);
    setStats({...engineRef.current.stats});

    console.log('✅ Victory screen triggered!');
  };

  useEffect(() => {
    if (!canvasRef.current) return;
    
    const engine = new GameEngine(
      (newStats) => setStats(newStats),
      (newState) => {
          setGameState(newState);
          if (newState === GameState.LEVEL_UP && engineRef.current) {
              setAvailablePerks(engineRef.current.availablePerks);
          }
      }
    );
    engineRef.current = engine;
    setStats(engine.stats);

    // Key Listeners
    const handleKeyChange = (e: KeyboardEvent, isPressed: boolean) => {
        if (!engineRef.current) return;
        
        // Ignore keyboard inputs when typing
        const target = e.target as HTMLElement;
        if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
            return;
        }
        
        // 🎮 CHEAT CODE: Ctrl+Shift+W
        if (isPressed && e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'w') {
            e.preventDefault();
            activateCheat();
            return;
        }
        
        // Prevent scrolling
        if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
            e.preventDefault();
        }

        if (isPressed) {
            if (engineRef.current.state === GameState.DIALOGUE && e.code === 'Space') {
                if (typeof engineRef.current.advanceDialogue === 'function') {
                    engineRef.current.advanceDialogue();
                }
                return;
            }

            if (e.code === 'Space' && typeof engineRef.current.dash === 'function') {
                engineRef.current.dash();
            }
            if (e.key.toLowerCase() === 'k' && typeof engineRef.current.attack === 'function') {
                engineRef.current.attack();
            }
            if (e.key.toLowerCase() === 'i' || e.code === 'Escape') {
                const newState = engineRef.current.state === GameState.PAUSED ? GameState.PLAYING : GameState.PAUSED;
                if (typeof engineRef.current.setState === 'function') {
                    engineRef.current.setState(newState);
                } else {
                    engineRef.current.state = newState;
                    setGameState(newState);
                }
            }
        }

        if (typeof engineRef.current.handleInput === 'function') {
            engineRef.current.handleInput(e.key, isPressed);
        }
    };

    const onKeyDown = (e: KeyboardEvent) => handleKeyChange(e, true);
    const onKeyUp = (e: KeyboardEvent) => handleKeyChange(e, false);

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    // Game Loop
    const loop = () => {
      const gp = navigator.getGamepads()[0];
      if (gp && engineRef.current && typeof engineRef.current.inputGamepad === 'function') {
          const buttons = {
             attack: (gp.buttons[7]?.pressed) || (gp.buttons[0]?.pressed),
             dash: (gp.buttons[4]?.pressed) || (gp.buttons[1]?.pressed),
             block: (gp.buttons[6]?.pressed) || (gp.buttons[2]?.pressed)
          };

          const axes = {
              lx: gp.axes[0],
              ly: gp.axes[1],
              rx: gp.axes[2],
              ry: gp.axes[3]
          };

          engineRef.current.inputGamepad(axes, buttons);
          
          if (gp.buttons[9]?.pressed && Date.now() - lastPauseTimeRef.current > 500) {
              lastPauseTimeRef.current = Date.now();
              const newState = engineRef.current.state === GameState.PAUSED ? GameState.PLAYING : GameState.PAUSED;
              if (typeof engineRef.current.setState === 'function') {
                  engineRef.current.setState(newState);
              } else {
                  engineRef.current.state = newState;
                  setGameState(newState);
              }
          }
      }

      if (engineRef.current && canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d');
        if (ctx) {
           if (typeof engineRef.current.update === 'function') engineRef.current.update();
           if (typeof engineRef.current.draw === 'function') engineRef.current.draw(ctx);
        }
      }
      requestRef.current = requestAnimationFrame(loop);
    };
    
    requestRef.current = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, []);

  const handleSelectClass = (heroClass: HeroClass, appearance: CharacterAppearance, playerName: string) => {
      if (engineRef.current && typeof engineRef.current.selectClass === 'function') {
          engineRef.current.selectClass(heroClass, appearance, playerName);
      }
  };

  const handleSelectPerk = (perkId: string) => {
      if (engineRef.current && typeof engineRef.current.applyPerk === 'function') {
          engineRef.current.applyPerk(perkId);
      }
  };

  const handleRestart = () => {
      if (engineRef.current) {
          engineRef.current.state = GameState.MENU;
          setGameState(GameState.MENU);
      }
  };

  const handleResume = () => {
    if (engineRef.current) {
        if (typeof engineRef.current.setState === 'function') {
            engineRef.current.setState(GameState.PLAYING);
        } else {
            engineRef.current.state = GameState.PLAYING;
            setGameState(GameState.PLAYING);
        }
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (!engineRef.current || !canvasRef.current) return;
      const rect = canvasRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (typeof engineRef.current.updateMouse === 'function') {
          engineRef.current.updateMouse(x, y);
      }
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (!engineRef.current) return;
      
      if (engineRef.current.state === GameState.DIALOGUE) {
          if (typeof engineRef.current.advanceDialogue === 'function') {
              engineRef.current.advanceDialogue();
          }
          return;
      }

      if (e.button === 0 && typeof engineRef.current.attack === 'function') {
          engineRef.current.attack();
      }
  };

  return (
    <div className="relative w-full max-w-[800px] mx-auto">
      <div 
        className="relative rounded-xl overflow-hidden shadow-2xl border-2 md:border-4 border-slate-700 bg-black w-full"
        style={{ aspectRatio: '4/3' }}
      >
        <canvas 
          ref={canvasRef} 
          width={SCREEN_WIDTH} 
          height={SCREEN_HEIGHT} 
          className="block bg-slate-900 cursor-crosshair w-full h-full"
          onMouseMove={handleMouseMove}
          onMouseDown={handleMouseDown}
        />
        
        {stats && (
          <>
            <HUD stats={stats} gameState={gameState} />
            <Menu 
              stats={stats} 
              gameState={gameState} 
              availablePerks={availablePerks}
              onSelectClass={handleSelectClass}
              onSelectPerk={handleSelectPerk}
              onResume={handleResume}
              onRestart={handleRestart}
            />
          </>
        )}
      </div>
      
      {/* 🎮 CHEAT BUTTON - Click this OR press Ctrl+Shift+W */}
      <div className="mt-2 text-center">
        <button
          onClick={activateCheat}
          className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white text-sm rounded font-bold shadow-lg transition-all"
        >
          🎮 TEST VICTORY SCREEN
        </button>
        <p className="text-xs text-slate-500 mt-1">
          Or press Ctrl+Shift+W
        </p>
      </div>
    </div>
  );
};

export default GameContainer;
