
import React, { useState, useEffect, useCallback, useRef } from 'react';
import BlobCanvas from './components/BlobCanvas';
import { Point, MonsterState } from './types';

const THINKING_THRESHOLD_MS = 6000;
const SHAKE_OFF_THRESHOLD = 200;

const App: React.FC = () => {
  const [mousePos, setMousePos] = useState<Point>({ x: -100, y: -100 });
  const [monsterState, setMonsterState] = useState<MonsterState>('IDLE');
  const [thinkingProgress, setThinkingProgress] = useState(0);
  
  const lastMoveTimeRef = useRef<number>(Date.now());
  const cumulativeShakeRef = useRef<number>(0);
  const lastPosRef = useRef<Point>({ x: 0, y: 0 });

  const handleMouseMove = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    const x = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const y = 'touches' in e ? e.touches[0].clientY : e.clientY;
    
    const dist = Math.sqrt(Math.pow(x - lastPosRef.current.x, 2) + Math.pow(y - lastPosRef.current.y, 2));
    
    if (monsterState === 'CHASING') {
      cumulativeShakeRef.current += dist;
      if (cumulativeShakeRef.current > SHAKE_OFF_THRESHOLD) {
        onEscape();
      }
    }

    setMousePos({ x, y });
    lastPosRef.current = { x, y };
    lastMoveTimeRef.current = Date.now();

    // Reset thinking if mouse moves
    if (monsterState === 'THINKING') {
      setMonsterState('IDLE');
      setThinkingProgress(0);
    }
  }, [monsterState]);

  const onEscape = useCallback(() => {
    setMonsterState('RETURNING');
    setThinkingProgress(0);
    cumulativeShakeRef.current = 0;
    setTimeout(() => setMonsterState('IDLE'), 2000);
  }, []);

  const onCaught = useCallback(() => {
    cumulativeShakeRef.current = 0;
  }, []);

  const isEmergency = thinkingProgress > 0.7 && monsterState === 'THINKING';

  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const idleTime = now - lastMoveTimeRef.current;

      if (monsterState === 'IDLE' && idleTime > 800) {
        setMonsterState('THINKING');
      }

      if (monsterState === 'THINKING') {
        const progress = Math.min(1, (idleTime - 800) / (THINKING_THRESHOLD_MS - 800));
        setThinkingProgress(progress);
        
        if (progress >= 1) {
          setMonsterState('CHASING');
          onCaught();
        }
      }

      if (monsterState === 'CHASING' && cumulativeShakeRef.current > 0) {
        cumulativeShakeRef.current *= 0.96;
      }
    }, 100);

    return () => clearInterval(interval);
  }, [monsterState, onCaught]);

  return (
    <div 
      className={`relative w-screen h-screen overflow-hidden bg-[#0c0c14] cursor-none transition-colors duration-700 ${isEmergency ? 'bg-[#150a0a]' : ''}`}
      onMouseMove={handleMouseMove}
      onTouchMove={handleMouseMove}
    >
      {/* Pixel Crosshair and Coordinates */}
      <div 
        className="fixed pointer-events-none z-[300] flex flex-col items-start gap-1"
        style={{ left: mousePos.x, top: mousePos.y, transform: 'translate(-50%, -50%)' }}
      >
        <div className="relative w-6 h-6 flex items-center justify-center">
          <div className="absolute w-full h-0.5 bg-[#e0f0e0] opacity-50"></div>
          <div className="absolute h-full w-0.5 bg-[#e0f0e0] opacity-50"></div>
          <div className="w-1.5 h-1.5 bg-[#e0f0e0]"></div>
        </div>
        <div className="text-[10px] font-mono whitespace-nowrap opacity-60 translate-x-4">
          {Math.floor(mousePos.x).toString().padStart(4, '0')} : {Math.floor(mousePos.y).toString().padStart(4, '0')}
        </div>
      </div>

      {/* The Monster Canvas */}
      <BlobCanvas 
        mousePos={mousePos} 
        monsterState={monsterState} 
        thinkingProgress={thinkingProgress}
        onEscape={onEscape}
      />

      {/* Minimal Shake Prompt */}
      {monsterState === 'CHASING' && (
        <div className="fixed bottom-12 left-1/2 -translate-x-1/2 text-[#e0f0e0] font-mono text-xl animate-pulse tracking-[0.4em] uppercase">
          [ Shake to retreat ]
        </div>
      )}

      {/* Minimal Emergency Overlay */}
      {isEmergency && (
        <div className="fixed inset-0 pointer-events-none border-[4px] border-red-900/20 z-[200] animate-[pulse_0.1s_infinite]" />
      )}
    </div>
  );
};

export default App;
