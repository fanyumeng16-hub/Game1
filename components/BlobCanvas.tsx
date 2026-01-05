
import React, { useEffect, useRef, useCallback } from 'react';
import { lerp, getNearestWallPoint } from '../utils/math';
import { Point, MonsterState } from '../types';

interface BlobCanvasProps {
  mousePos: Point;
  monsterState: MonsterState;
  thinkingProgress: number;
  onEscape: () => void;
}

const INTERNAL_WIDTH = 320;
const INTERNAL_HEIGHT = 180;

const BlobCanvas: React.FC<BlobCanvasProps> = ({ mousePos, monsterState, thinkingProgress, onEscape }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bufferRef = useRef<HTMLCanvasElement>(document.createElement('canvas'));
  
  // Monster position and targeting
  const blobPos = useRef<Point>({ x: INTERNAL_WIDTH, y: INTERNAL_HEIGHT / 2 });
  const settledPos = useRef<Point>({ x: INTERNAL_WIDTH, y: INTERNAL_HEIGHT / 2 });
  
  const particles = useRef<Array<{ x: number, y: number, ox: number, oy: number, size: number }>>(
    Array.from({ length: 18 }, (_, i) => ({ 
      x: INTERNAL_WIDTH, 
      y: INTERNAL_HEIGHT / 2, 
      ox: Math.random() * 16 - 8, 
      oy: Math.random() * 16 - 8,
      size: 3 + Math.random() * 5
    }))
  );
  
  const timeRef = useRef<number>(0);

  const getScales = () => ({
    x: window.innerWidth / INTERNAL_WIDTH,
    y: window.innerHeight / INTERNAL_HEIGHT
  });

  const isEmergency = thinkingProgress > 0.7 && monsterState === 'THINKING';
  const isHunting = monsterState === 'CHASING';

  const drawToBuffer = useCallback((ctx: CanvasRenderingContext2D) => {
    ctx.clearRect(0, 0, INTERNAL_WIDTH, INTERNAL_HEIGHT);
    timeRef.current += 0.05;

    const scales = getScales();
    const mx = mousePos.x / scales.x;
    const my = mousePos.y / scales.y;

    // 1. Position Logic
    if (monsterState === 'IDLE') {
      // Monster stays at settled wall position, no movement
      blobPos.current.x = lerp(blobPos.current.x, settledPos.current.x, 0.1);
      blobPos.current.y = lerp(blobPos.current.y, settledPos.current.y, 0.1);
    } else if (monsterState === 'THINKING') {
      // Stays fixed while accumulating threat
      blobPos.current.x = settledPos.current.x;
      blobPos.current.y = settledPos.current.y;
    } else if (isHunting) {
      // Moves toward mouse
      blobPos.current.x = lerp(blobPos.current.x, mx, 0.09);
      blobPos.current.y = lerp(blobPos.current.y, my, 0.09);
    } else if (monsterState === 'RETURNING') {
      // Retreats to a wall
      const wallPoint = getNearestWallPoint(blobPos.current, INTERNAL_WIDTH, INTERNAL_HEIGHT);
      settledPos.current = wallPoint; // Update new home
      blobPos.current.x = lerp(blobPos.current.x, wallPoint.x, 0.06);
      blobPos.current.y = lerp(blobPos.current.y, wallPoint.y, 0.06);
    }

    // 2. Liquid Blob Rendering
    const onWall = (blobPos.current.x <= 4 || blobPos.current.x >= INTERNAL_WIDTH - 4 || blobPos.current.y <= 4 || blobPos.current.y >= INTERNAL_HEIGHT - 4);
    const bodyColor = (isHunting || (isEmergency && Math.sin(timeRef.current * 25) > 0)) ? '#ff4444' : '#e0f0e0';

    ctx.fillStyle = bodyColor;

    particles.current.forEach((p, i) => {
      // Agitation jitter
      const jitterAmount = isHunting ? 3 : (monsterState === 'THINKING' ? (thinkingProgress * 4) : 0.8);
      const jitterX = Math.sin(timeRef.current * 4 + i) * jitterAmount;
      const jitterY = Math.cos(timeRef.current * 3 + i) * jitterAmount;
      
      const targetX = blobPos.current.x + p.ox + jitterX;
      const targetY = blobPos.current.y + p.oy + jitterY;

      p.x = lerp(p.x, targetX, 0.15);
      p.y = lerp(p.y, targetY, 0.15);

      let drawW = p.size;
      let drawH = p.size;
      let dx = p.x;
      let dy = p.y;

      if (onWall && !isHunting) {
        // Flatten effect
        if (blobPos.current.x <= 6 || blobPos.current.x >= INTERNAL_WIDTH - 6) { drawW *= 0.6; drawH *= 1.4; }
        if (blobPos.current.y <= 6 || blobPos.current.y >= INTERNAL_HEIGHT - 6) { drawH *= 0.6; drawW *= 1.4; }
      }

      ctx.fillRect(Math.floor(dx - drawW/2), Math.floor(dy - drawH/2), Math.ceil(drawW), Math.ceil(drawH));
    });

    // 3. Eyes (Always Watching)
    const eyeDist = 4;
    const eyeDX = mx - blobPos.current.x;
    const eyeDY = my - blobPos.current.y;
    const eyeDistMag = Math.sqrt(eyeDX * eyeDX + eyeDY * eyeDY) + 0.1;
    const lookX = (eyeDX / eyeDistMag) * 3;
    const lookY = (eyeDY / eyeDistMag) * 2;
    const isBlinking = Math.sin(timeRef.current * 0.4) > 0.97;

    if (!isBlinking) {
      ctx.fillStyle = isHunting ? '#fff' : '#0c0c14';
      const sz = isHunting ? 4 : 3;
      // Left eye
      ctx.fillRect(Math.floor(blobPos.current.x - eyeDist + lookX - sz/2), Math.floor(blobPos.current.y + lookY - sz/2), sz, sz);
      // Right eye
      ctx.fillRect(Math.floor(blobPos.current.x + eyeDist + lookX - sz/2), Math.floor(blobPos.current.y + lookY - sz/2), sz, sz);
    }

    // 4. Thinking UI
    if (monsterState === 'THINKING') {
      const barW = 40;
      const barH = 6;
      const bx = Math.floor(blobPos.current.x - barW / 2);
      const by = Math.floor(blobPos.current.y - 20); // Show bar above monster

      ctx.strokeStyle = '#e0f0e0';
      ctx.lineWidth = 1;
      ctx.strokeRect(bx, by, barW, barH);
      
      const fillW = Math.floor((barW - 2) * thinkingProgress);
      ctx.fillStyle = isEmergency ? '#ff4444' : '#e0f0e0';
      for (let x = 0; x < fillW; x += 2) {
        ctx.fillRect(bx + 1 + x, by + 1, 1, barH - 2);
      }
    }

  }, [mousePos, monsterState, thinkingProgress, isEmergency, isHunting]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    bufferRef.current.width = INTERNAL_WIDTH;
    bufferRef.current.height = INTERNAL_HEIGHT;
    const bCtx = bufferRef.current.getContext('2d');
    if (!bCtx) return;

    let animationFrameId: number;
    const render = () => {
      drawToBuffer(bCtx);
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bufferRef.current, 0, 0, INTERNAL_WIDTH, INTERNAL_HEIGHT, 0, 0, canvas.width, canvas.height);
      animationFrameId = window.requestAnimationFrame(render);
    };

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    render();

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, [drawToBuffer]);

  return <canvas ref={canvasRef} className="absolute top-0 left-0 w-full h-full pointer-events-none z-50" />;
};

export default BlobCanvas;
