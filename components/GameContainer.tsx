import React, { useEffect, useRef, useState } from 'react';
import { GameEngine } from '../game/GameEngine';
import { GameState, PlayerStats, HeroClass, Perk, CharacterAppearance } from '../types';
import { SCREEN_WIDTH, SCREEN_HEIGHT } from '../constants';
import Menu from './Menu';
import HUD from './HUD';
import Cutscene from './Cutscene';

const GameContainer: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const requestRef = useRef<number>(0);
  const lastPauseTimeRef = useRef<number>(0);
  const joystickRef = useRef<{ active: boolean; startX: number; startY: number; id: number }>({
    active: false, startX: 0, startY: 0, id: -1,
  });

  const [stats, setStats] = useState<PlayerStats | null>(null);
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [availablePerks, setAvailablePerks] = useState<Perk[]>([]);
  const [joystickPos, setJoystickPos] = useState<{ bx: number; by: number; kx: number; ky: number } | null>(null);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  useEffect(() => {
    setIsTouchDevice('ontouchstart' in window);
  }, []);

  // Game Engine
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
    (window as any).gameEngine = engine;
    setStats(engine.stats);

    const handleKeyChange = (e: KeyboardEvent, isPressed: boolean) => {
      if (!engineRef.current) return;
      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
      if (isPressed) {
        if (engineRef.current.state === GameState.DIALOGUE && e.code === 'Space') { engineRef.current.advanceDialogue(); return; }
        if (e.code === 'Space') engineRef.current.dash();
        if (e.key.toLowerCase() === 'k') engineRef.current.attack();
        if (e.key.toLowerCase() === 'i' || e.code === 'Escape') engineRef.current.setState(engineRef.current.state === GameState.PAUSED ? GameState.PLAYING : GameState.PAUSED);
      }
      engineRef.current.handleInput(e.key, isPressed);
    };
    const onKeyDown = (e: KeyboardEvent) => handleKeyChange(e, true);
    const onKeyUp = (e: KeyboardEvent) => handleKeyChange(e, false);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    let lastTime = performance.now();
    const fpsInterval = 1000 / 60;

    const loop = (time: number) => {
      requestRef.current = requestAnimationFrame(loop);
      
      const elapsed = time - lastTime;
      if (elapsed < fpsInterval) return;
      lastTime = time - (elapsed % fpsInterval);

      const gp = navigator.getGamepads()[0];
      if (gp && engineRef.current) {
        const buttons = { attack: gp.buttons[7]?.pressed || gp.buttons[0]?.pressed, dash: gp.buttons[4]?.pressed || gp.buttons[1]?.pressed, block: gp.buttons[6]?.pressed || gp.buttons[2]?.pressed };
        const axes = { lx: gp.axes[0], ly: gp.axes[1], rx: gp.axes[2], ry: gp.axes[3] };
        engineRef.current.inputGamepad(axes, buttons);
        if (gp.buttons[9]?.pressed && Date.now() - lastPauseTimeRef.current > 500) {
          lastPauseTimeRef.current = Date.now();
          engineRef.current.setState(engineRef.current.state === GameState.PAUSED ? GameState.PLAYING : GameState.PAUSED);
        }
      }
      if (engineRef.current && canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d');
        if (ctx) { engineRef.current.update(); engineRef.current.draw(ctx); }
      }
    };
    requestRef.current = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, []);

  const handleSelectClass = (heroClass: HeroClass, appearance: CharacterAppearance, playerName: string) => engineRef.current?.selectClass(heroClass, appearance, playerName);
  const handleSelectPerk = (perkId: string) => engineRef.current?.applyPerk(perkId);
  const handleRestart = () => { if (engineRef.current) { engineRef.current.state = GameState.MENU; setGameState(GameState.MENU); } };
  const handleResume = () => engineRef.current?.setState(GameState.PLAYING);

  // Mouse coords: translate CSS position → game canvas coords
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!engineRef.current || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * SCREEN_WIDTH;
    const y = ((e.clientY - rect.top) / rect.height) * SCREEN_HEIGHT;
    
    // Uncomment to debug mouse coordinates:
    // console.log('Mouse:', { screenX: e.clientX, screenY: e.clientY, gameX: x, gameY: y, rect });
    
    engineRef.current.updateMouse(x, y);
  };
  
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!engineRef.current) return;
    
    e.preventDefault();
    
    if (engineRef.current.state === GameState.DIALOGUE) { 
      engineRef.current.advanceDialogue(); 
      return; 
    }
    
    if (engineRef.current.state === GameState.PLAYING) {
      if (e.button === 0 || e.button === 2) {
        engineRef.current.attack();
      }
    }
  };

  const handleContextMenu = (e: React.MouseEvent<HTMLCanvasElement>) => {
    e.preventDefault();
  };

  // Touch joystick
  const handleTouchStart = (e: React.TouchEvent) => {
    if (!engineRef.current || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    Array.from(e.changedTouches).forEach(touch => {
      if ((touch.clientX - rect.left) < rect.width / 2 && !joystickRef.current.active) {
        joystickRef.current = { active: true, startX: touch.clientX, startY: touch.clientY, id: touch.identifier };
        setJoystickPos({ bx: touch.clientX, by: touch.clientY, kx: touch.clientX, ky: touch.clientY });
      }
    });
  };
  const handleTouchMove = (e: React.TouchEvent) => {
    if (!engineRef.current) return;
    e.preventDefault();
    Array.from(e.changedTouches).forEach(touch => {
      if (touch.identifier !== joystickRef.current.id) return;
      const dx = touch.clientX - joystickRef.current.startX;
      const dy = touch.clientY - joystickRef.current.startY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const angle = Math.atan2(dy, dx);
      const c = Math.min(dist, 55);
      setJoystickPos(prev => prev ? { ...prev, kx: joystickRef.current.startX + Math.cos(angle) * c, ky: joystickRef.current.startY + Math.sin(angle) * c } : null);
      const nx = dx / Math.max(dist, 1), ny = dy / Math.max(dist, 1), t = 0.35;
      engineRef.current!.handleInput('ArrowLeft', nx < -t);
      engineRef.current!.handleInput('ArrowRight', nx > t);
      engineRef.current!.handleInput('ArrowUp', ny < -t);
      engineRef.current!.handleInput('ArrowDown', ny > t);
    });
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    Array.from(e.changedTouches).forEach(touch => {
      if (touch.identifier !== joystickRef.current.id) return;
      joystickRef.current = { active: false, startX: 0, startY: 0, id: -1 };
      setJoystickPos(null);
      ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].forEach(k => engineRef.current?.handleInput(k, false));
    });
  };

  const isPlaying = gameState === GameState.PLAYING || gameState === GameState.DIALOGUE;

  return (
    <div className="relative w-full max-w-[800px] mx-auto">
      <div 
        className="relative rounded-xl overflow-hidden shadow-2xl border-2 md:border-4 border-slate-700 bg-black w-full"
        style={{ paddingBottom: '75%' }} // 75% = 3/4 for 4:3 aspect ratio
      >
        {/* Canvas */}
        <canvas
          ref={canvasRef}
          width={SCREEN_WIDTH}
          height={SCREEN_HEIGHT}
          className="absolute top-0 left-0 block bg-slate-900 cursor-crosshair"
          style={{ 
            width: '100%',
            height: '100%',
            imageRendering: 'auto'
          }}
          onMouseMove={handleMouseMove}
          onMouseDown={handleMouseDown}
          onContextMenu={handleContextMenu}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        />

        {/* UI overlays */}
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

            {/* Cutscene overlay */}
            {gameState === GameState.CUTSCENE && stats.currentCutscene && (
              <Cutscene 
                  panels={stats.currentCutscene} 
                  onComplete={() => engineRef.current?.advanceCutscene()} 
              />
            )}

            {/* Mobile touch buttons — only on real touch devices during gameplay */}
            {isTouchDevice && isPlaying && (
              <div className="absolute inset-0 pointer-events-none">
                {joystickPos && (
                  <svg className="absolute inset-0 w-full h-full overflow-visible pointer-events-none">
                    <circle cx={joystickPos.bx} cy={joystickPos.by} r={55} fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.3)" strokeWidth={2} />
                    <circle cx={joystickPos.kx} cy={joystickPos.ky} r={24} fill="rgba(255,255,255,0.28)" stroke="rgba(255,255,255,0.7)" strokeWidth={2} />
                  </svg>
                )}
                <div className="absolute bottom-8 right-6 flex flex-col gap-4 pointer-events-auto">
                  <button 
                    onTouchStart={(e) => { e.preventDefault(); engineRef.current?.attack(); }}
                    className="w-16 h-16 rounded-full bg-red-600/85 border-2 border-red-400 text-white text-xs font-bold"
                  >
                    ATK
                  </button>
                  <button 
                    onTouchStart={(e) => { e.preventDefault(); engineRef.current?.dash(); }}
                    className="w-14 h-14 rounded-full bg-blue-600/85 border-2 border-blue-400 text-white text-xs font-bold"
                  >
                    DASH
                  </button>
                </div>
                <div className="absolute top-4 right-4 pointer-events-auto">
                  <button 
                    onTouchStart={(e) => { e.preventDefault(); engineRef.current?.setState(gameState === GameState.PAUSED ? GameState.PLAYING : GameState.PAUSED); }}
                    className="w-10 h-10 rounded-full bg-slate-700/85 border border-slate-400 text-white text-base"
                  >
                    ⏸
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default GameContainer;
