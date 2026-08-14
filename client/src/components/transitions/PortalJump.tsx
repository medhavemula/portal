import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Destination } from '../../types';

interface PortalJumpProps {
  targetDestination: Destination;
  onJumpComplete: () => void;
}

export const PortalJump: React.FC<PortalJumpProps> = ({
  targetDestination,
  onJumpComplete,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null!);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    let progress = 0;
    const duration = 2.4; // 2.4 seconds total portal jump duration
    const startTime = performance.now();

    // Create vortex warp particles
    const particles = Array.from({ length: 220 }, () => ({
      angle: Math.random() * Math.PI * 2,
      radius: Math.random() * Math.max(width, height),
      speed: Math.random() * 8 + 4,
      size: Math.random() * 3 + 1,
      color: Math.random() > 0.5 ? '#38bdf8' : '#38bdf8',
    }));

    const render = (currentTime: number) => {
      const elapsed = (currentTime - startTime) / 1000;
      progress = Math.min(elapsed / duration, 1.0);

      ctx.clearRect(0, 0, width, height);

      const centerX = width / 2;
      const centerY = height / 2;

      // 1. Draw Radial Portal Tunnel Gradient
      const tunnelRadius = progress * Math.max(width, height) * 0.9;
      const portalGrad = ctx.createRadialGradient(
        centerX,
        centerY,
        10,
        centerX,
        centerY,
        Math.max(tunnelRadius, 100)
      );
      portalGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
      portalGrad.addColorStop(0.3, 'rgba(56, 189, 248, 0.8)');
      portalGrad.addColorStop(0.7, 'rgba(14, 165, 233, 0.4)');
      portalGrad.addColorStop(1, 'rgba(6, 7, 10, 0.98)');

      ctx.fillStyle = portalGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Render Spiraling Particle Vortex Lines
      particles.forEach((p) => {
        p.angle += 0.05 + progress * 0.1;
        p.radius -= p.speed * (1 + progress * 4);
        if (p.radius <= 10) {
          p.radius = Math.max(width, height) * 0.8;
        }

        const px = centerX + Math.cos(p.angle) * p.radius;
        const py = centerY + Math.sin(p.angle) * p.radius;

        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(px, py, p.size * (1 + progress * 2), 0, Math.PI * 2);
        ctx.fill();
      });

      if (progress < 1.0) {
        animationFrameId = requestAnimationFrame(render);
      } else {
        onJumpComplete();
      }
    };

    animationFrameId = requestAnimationFrame(render);

    return () => cancelAnimationFrame(animationFrameId);
  }, [onJumpComplete]);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-[#06070a] flex items-center justify-center pointer-events-auto">
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

      {/* Center Warp Text */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: [0, 1, 1, 0], scale: [0.8, 1.1, 1.3, 1.6] }}
        transition={{ duration: 2.4, times: [0, 0.3, 0.7, 1] }}
        className="relative z-10 text-center pointer-events-none"
      >
        <span className="text-xs uppercase tracking-[0.4em] text-sky-300 font-bold block mb-2">
          PORTAL JUMP INITIATED
        </span>
        <h2 className="text-4xl md:text-7xl font-display font-extrabold text-white tracking-widest uppercase text-glow-sky">
          {targetDestination.name}
        </h2>
        <span className="text-sm font-serif text-slate-300 tracking-wider block mt-2">
          {targetDestination.region}
        </span>
      </motion.div>
    </div>
  );
};
