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
            console.log('🎮 CHEAT ACTIVATED: Instant Win!');
            e.preventDefault();
            
            // Set stats to look like game was completed
            engineRef.current.stats.stage = 5;
            engineRef.current.stats.questsCompleted = 5;
            engineRef.current.stats.enemiesKilled = 89;
            engineRef.current.stats.damageDealt = 29535;
            engineRef.current.stats.damageTaken = 1275;
            engineRef.current.stats.level = 11;
            engineRef.current.stats.totalPlayTime = 612; // 10 minutes 12 seconds
            engineRef.current.stats.stageCompletionTimes = [118, 111, 85, 130, 151]; // Realistic times
            
            // Calculate final score
            engineRef.current.stats.score = Math.floor(
                engineRef.current.stats.enemiesKilled * 100 +
                engineRef.current.stats.damageDealt * 0.5 +
                engineRef.current.stats.questsCompleted * 500 -
                engineRef.current.stats.damageTaken * 0.25
            );
            
            // Trigger game completed state
            engineRef.current.setState(GameState.GAME_COMPLETED);
            setGameState(GameState.GAME_COMPLETED);
            
            alert('🎮 CHEAT ACTIVATED! Game completed! Check the victory screen and test the leaderboard submission.');
            return;
        }
        
        // Prevent default scrolling for movement keys or space interaction
        if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
            e.preventDefault();
        }

        if (isPressed) {
            // Dialogue advancement logic
            if (engineRef.current.state === GameState.DIALOGUE && e.code === 'Space') {
                engineRef.current.advanceDialogue();
                return;
            }

            if (e.code === 'Space') engineRef.current.dash();
            if (e.key.toLowerCase() === 'k') engineRef.current.attack();
            if (e.key.toLowerCase() === 'i' || e.code === 'Escape') engineRef.current.setState(
                engineRef.current.state === GameState.PAUSED ? GameState.PLAYING : GameState.PAUSED
            );
        }

        engineRef.current.handleInput(e.key, isPressed);
    };

    const onKeyDown = (e: KeyboardEvent) => handleKeyChange(e, true);
    const onKeyUp = (e: KeyboardEvent) => handleKeyChange(e, false);

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    // Game Loop
    const loop = () => {
      // Gamepad Polling
      const gp = navigator.getGamepads()[0];
      if (gp && engineRef.current) {
          // Standard Gamepad Mapping
          // 0: A (South), 1: B (East), 2: X (West), 3: Y (North)
          // 4: L1, 5: R1, 6: L2, 7: R2
          // 8: Select, 9: Start
          // 10: L3, 11: R3
          // 12: DpadUp, 13: DpadDown, 14: DpadLeft, 15: DpadRight

          const buttons = {
             // Attack: R2 (7) or South (0)
             attack: (gp.buttons[7]?.pressed) || (gp.buttons[0]?.pressed),
             // Dash: L1 (4) or East (1)
             dash: (gp.buttons[4]?.pressed) || (gp.buttons[1]?.pressed),
             // Block: L2 (6) or West (2)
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
              engineRef.current.setState(newState);
          }
      }

      if (engineRef.current && canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d');
        if (ctx) {
           engineRef.current.update();
           engineRef.current.draw(ctx);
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
      if (engineRef.current) {
          engineRef.current.selectClass(heroClass, appearance, playerName);
      }
  };

  const handleSelectPerk = (perkId: string) => {
      if (engineRef.current) {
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
    engineRef.current?.setState(GameState.PLAYING);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (!engineRef.current || !canvasRef.current) return;
      const rect = canvasRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      engineRef.current.updateMouse(x, y);
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (!engineRef.current) return;
      
      if (engineRef.current.state === GameState.DIALOGUE) {
          engineRef.current.advanceDialogue();
          return;
      }

      if (e.button === 0) { // Left click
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
    </div>
  );
};

export default GameContainer;
