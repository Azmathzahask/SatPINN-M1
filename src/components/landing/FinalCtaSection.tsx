import React, { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';

interface FinalCtaSectionProps {
  onInitiateMission: () => void;
}

export const FinalCtaSection: React.FC<FinalCtaSectionProps> = ({ onInitiateMission }) => {
  const prefersReducedMotion = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let progress = 0.35;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      ctx.clearRect(0, 0, width, height);

      // Deep space sky
      const sky = ctx.createLinearGradient(0, 0, 0, height);
      sky.addColorStop(0, '#02040a');
      sky.addColorStop(0.65, '#050d20');
      sky.addColorStop(1, '#081b3b');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, height);

      // Distant stars
      ctx.fillStyle = 'rgba(226, 232, 240, 0.55)';
      for (let i = 0; i < 90; i++) {
        const sx = ((i * 193) % 1000) / 1000 * width;
        const sy = ((i * 317) % 1000) / 1000 * height * 0.65;
        const sr = (i % 3 === 0 ? 1.5 : 0.9);
        ctx.fillRect(sx, sy, sr, sr);
      }

      // Earth Horizon Limb Arc
      const earthRadius = Math.max(width * 1.15, 920);
      const earthCx = width * 0.5;
      const earthCy = height + earthRadius * 0.84;

      // Atmospheric glow halo
      const halo = ctx.createRadialGradient(
        earthCx,
        earthCy,
        earthRadius * 0.985,
        earthCx,
        earthCy,
        earthRadius * 1.07
      );
      halo.addColorStop(0, 'rgba(34, 211, 238, 0.65)');
      halo.addColorStop(0.35, 'rgba(59, 130, 246, 0.35)');
      halo.addColorStop(1, 'rgba(2, 6, 23, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(earthCx, earthCy, earthRadius * 1.07, Math.PI * 1.15, Math.PI * 1.85);
      ctx.fill();

      // Earth limb sphere
      const limbGrad = ctx.createRadialGradient(
        earthCx,
        earthCy - earthRadius * 0.9,
        earthRadius * 0.1,
        earthCx,
        earthCy,
        earthRadius
      );
      limbGrad.addColorStop(0, '#0c4a6e');
      limbGrad.addColorStop(0.6, '#051933');
      limbGrad.addColorStop(1, '#020817');
      ctx.fillStyle = limbGrad;
      ctx.beginPath();
      ctx.arc(earthCx, earthCy, earthRadius, 0, Math.PI * 2);
      ctx.fill();

      // Bright thin orbital horizon rim
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.72)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(earthCx, earthCy, earthRadius, Math.PI * 1.24, Math.PI * 1.76);
      ctx.stroke();

      // Satellite gliding toward the horizon
      if (!prefersReducedMotion) {
        progress = (progress + 0.0009) % 1;
      }
      const satAngle = Math.PI * (1.36 + progress * 0.28);
      const satOrbitR = earthRadius + 58 + (1 - progress) * 26;
      const satX = earthCx + Math.cos(satAngle) * satOrbitR;
      const satY = earthCy + Math.sin(satAngle) * satOrbitR;
      const scale = 1.05 - progress * 0.55;

      // Subtle contrail arc behind satellite
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.25)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(earthCx, earthCy, satOrbitR, satAngle - 0.12, satAngle);
      ctx.stroke();

      // Draw Satellite Silhouette
      ctx.save();
      ctx.translate(satX, satY);
      ctx.rotate(satAngle + Math.PI / 2);
      ctx.scale(scale, scale);

      // Solar wings
      ctx.fillStyle = '#0ea5e9';
      ctx.fillRect(-26, -3, 18, 6);
      ctx.fillRect(8, -3, 18, 6);
      // Bus
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(-6, -5, 12, 10);
      // Beacon glow
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [prefersReducedMotion]);

  return (
    <section className="relative min-h-[520px] sm:min-h-[600px] py-28 px-6 flex items-center justify-center overflow-hidden bg-[#02040a] border-t border-white/5">
      {/* Orbital Horizon Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      />

      {/* Contrast Overlay */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#02050d]/85 via-transparent to-[#02040a]/75"
        aria-hidden="true"
      />

      {/* Closing CTA Content */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.7 }}
        className="relative z-10 max-w-3xl mx-auto text-center space-y-6"
      >
        <p className="font-mono text-xs tracking-[0.28em] uppercase text-cyan-300">
          MISSION AEGIS &middot; ORBITAL AUTONOMY
        </p>

        <h2 className="font-orbitron text-3xl sm:text-5xl font-extrabold text-white leading-tight aegis-text-glow">
          The Future of Space Deserves Intelligent Protection.
        </h2>

        <p className="font-space text-base sm:text-xl text-slate-200/90 max-w-xl mx-auto">
          Predict the unseen. Protect the critical. Extend the mission.
        </p>

        <div className="pt-3 flex justify-center">
          <button
            type="button"
            onClick={onInitiateMission}
            className="group px-8 py-4 rounded-2xl bg-gradient-to-r from-cyan-400 via-sky-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-slate-950 font-orbitron font-bold text-sm tracking-[0.12em] uppercase flex items-center gap-3 shadow-[0_0_45px_-6px_rgba(34,211,238,0.85)] transition-all cursor-pointer"
          >
            <span>Initiate Mission</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </motion.div>
    </section>
  );
};
