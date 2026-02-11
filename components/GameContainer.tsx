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
        
        // CRITICAL FIX: Ignore keyboard inputs when user is typing in an input field
        const target = e.target as HTMLElement;
        if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
            return; // Don't process game controls when typing
        }
        
        // 🎮 CHEAT CODE: Press Ctrl+Shift+W to instantly win the game!
        if (isPressed && e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'w') {
            e.preventDefault();
            console.log('🎮 CHEAT CODE PRESSED!');
            
            // Force select a class if not already playing
            if (engineRef.current.state === GameState.MENU) {
                console.log('Auto-selecting Guardian class...');
                engineRef.current.selectClass(
                    HeroClass.GUARDIAN,
                    { primaryColor: '#22c55e', secondaryColor: '#10b981' },
                    'CheatTester'
                );
            }
            
            // Set stats to look like game was completed
            engineRef.current.stats.stage = 5;
            engineRef.current.stats.questsCompleted = 5;
            engineRef.current.stats.enemiesKilled = 89;
            engineRef.current.stats.damageDealt = 29535;
            engineRef.current.stats.damageTaken = 1275;
            engineRef.current.stats.level = 11;
            engineRef.current.stats.totalPlayTime = 612; // 10 minutes 12 seconds
            engineRef.current.stats.stageCompletionTimes = [118, 111, 85, 130, 151]; // Realistic times
            engineRef.current.stats.heroClass = 'Guardian';
            
            // Calculate final score
            engineRef.current.stats.score = Math.floor(
                engineRef.current.stats.enemiesKilled * 100 +
                engineRef.current.stats.damageDealt * 0.5 +
                engineRef.current.stats.questsCompleted * 500 -
                engineRef.current.stats.damageTaken * 0.25
            );
            
            console.log('✅ Stats set:', engineRef.current.stats);
            
            // Update stats state
            setStats({...engineRef.current.stats});
            
            // Trigger game completed state
            engineRef.current.state = GameState.GAME_COMPLETED;
            setGameState(GameState.GAME_COMPLETED);
            
            console.log('🎉 Victory screen triggered! State:', GameState.GAME_COMPLETED);
            
            // Show alert after a tiny delay so user can see the console logs
            setTimeout(() => {
                alert('🎮 CHEAT ACTIVATED!\n\n✅ Victory screen should appear\n✅ Check the leaderboard submission!');
            }, 100);
            
            return;
        }
        
        // Prevent default scrolling for movement keys or space interaction
        if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
            e.preventDefault();
        }

        if (isPressed) {
            // Dialogue advancement logic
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
      // Gamepad Polling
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
          
          // Pause Toggle (Debounced)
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
      
      {/* Cheat Code Help - Only visible in dev */}
      {process.env.NODE_ENV === 'development' && (
        <div className="mt-2 text-xs text-slate-500 text-center">
          Press Ctrl+Shift+W to test victory screen & leaderboard
        </div>
      )}
    </div>
  );
};

export default GameContainer;
