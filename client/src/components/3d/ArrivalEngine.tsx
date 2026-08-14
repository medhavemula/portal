import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrivalStage, Country } from '../../types';

interface ArrivalEngineProps {
  country: Country;
  stage: ArrivalStage;
  onStageChange: (stage: ArrivalStage) => void;
  onArrivalComplete: () => void;
}

export const ArrivalEngine: React.FC<ArrivalEngineProps> = ({
  country,
  stage,
  onStageChange,
  onArrivalComplete,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null!);

  // Trigger stage timers for continuous flight sequence
  useEffect(() => {
    if (stage === 'ATMOSPHERE') {
      const timer = setTimeout(() => {
        onStageChange('DESCENT');
      }, 1900);
      return () => clearTimeout(timer);
    }

    if (stage === 'DESCENT') {
      const timer = setTimeout(() => {
        onStageChange('ARRIVED');
        onArrivalComplete();
      }, 2100);
      return () => clearTimeout(timer);
    }
  }, [stage, onStageChange, onArrivalComplete]);

  // Rushing atmosphere clouds canvas simulation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const particles = Array.from({ length: 65 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      z: Math.random() * 1000 + 100,
      radius: Math.random() * 130 + 45,
      opacity: Math.random() * 0.45 + 0.15,
      vz: Math.random() * 38 + 22,
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      if (stage === 'ATMOSPHERE' || stage === 'DESCENT') {
        const skyGradient = ctx.createRadialGradient(
          width / 2,
          height / 2,
          10,
          width / 2,
          height / 2,
          Math.max(width, height)
        );
        skyGradient.addColorStop(0, 'rgba(56, 189, 248, 0.3)');
        skyGradient.addColorStop(0.5, 'rgba(15, 23, 42, 0.75)');
        skyGradient.addColorStop(1, 'rgba(6, 7, 10, 0.98)');
        ctx.fillStyle = skyGradient;
        ctx.fillRect(0, 0, width, height);

        particles.forEach((p) => {
          p.z -= p.vz;
          if (p.z <= 1) {
            p.z = 1000;
            p.x = Math.random() * width;
            p.y = Math.random() * height;
          }

          const scale = 500 / p.z;
          const px = (p.x - width / 2) * scale + width / 2;
          const py = (p.y - height / 2) * scale + height / 2;
          const pr = p.radius * scale;

          if (px > -pr && px < width + pr && py > -pr && py < height + pr) {
            const cloudGlow = ctx.createRadialGradient(px, py, 0, px, py, pr);
            cloudGlow.addColorStop(0, `rgba(255, 255, 255, ${p.opacity * Math.min(scale, 1)})`);
            cloudGlow.addColorStop(0.6, `rgba(186, 230, 253, ${p.opacity * 0.4 * Math.min(scale, 1)})`);
            cloudGlow.addColorStop(1, 'rgba(255, 255, 255, 0)');

            ctx.fillStyle = cloudGlow;
            ctx.beginPath();
            ctx.arc(px, py, pr, 0, Math.PI * 2);
            ctx.fill();
          }
        });
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [stage]);

  return (
    <div className="fixed inset-0 pointer-events-none z-40 overflow-hidden">
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

      {/* Dynamic Data-Driven Country Arrival Overlay */}
      <AnimatePresence>
        {(stage === 'ATMOSPHERE' || stage === 'DESCENT') && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.6 }}
            className="absolute bottom-16 left-1/2 -translate-x-1/2 text-center"
          >
            <div className="flex items-center justify-center gap-3 mb-2">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-400 animate-ping" />
              <span className="text-xs uppercase tracking-[0.3em] text-sky-300 font-semibold">
                {stage === 'ATMOSPHERE' ? 'Entering Atmosphere' : `Descending into ${country.name}`}
              </span>
            </div>
            <p className="text-3xl md:text-5xl font-display uppercase tracking-widest text-white font-bold drop-shadow-2xl">
              {country.name}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
