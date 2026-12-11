import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, ChevronDown, ShieldCheck } from 'lucide-react';
import { HeroScene3D } from './HeroScene3D';

interface HeroSectionProps {
  onLaunchMissionControl: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onLaunchMissionControl }) => {
  const prefersReducedMotion = useReducedMotion();
  const [monitoringActive, setMonitoringActive] = useState(true);

  useEffect(() => {
    fetch('/api/runtime-config')
      .then(res => setMonitoringActive(res.ok))
      .catch(() => setMonitoringActive(true));
  }, []);

  const handleExploreTech = () => {
    const el = document.getElementById('intelligence');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="hero"
      className="relative min-h-screen w-full flex items-center overflow-hidden bg-[#02040a]"
    >
      {/* 3D Orbital Earth + Satellite + Protective Shield + Solar Particle Stream */}
      <HeroScene3D reducedMotion={Boolean(prefersReducedMotion)} />

      {/* Readability Vignette */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#02040a]/92 via-[#02040a]/62 to-transparent"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#02040a] to-transparent"
        aria-hidden="true"
      />

      {/* Foreground Content */}
      <div className="relative z-10 w-full max-w-6xl mx-auto px-6 pt-28 pb-20">
        <div className="max-w-2xl space-y-6">
          {/* Animated Mission Status Indicator */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-full bg-slate-950/75 backdrop-blur-md border border-cyan-500/30 text-xs font-space"
          >
            <span className="relative flex h-2.5 w-2.5">
              {monitoringActive && !prefersReducedMotion && (
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              )}
              <span
                className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
                  monitoringActive ? 'bg-emerald-400' : 'bg-amber-400'
                }`}
              />
            </span>
            <span className="text-emerald-300 font-medium tracking-wide">
              {monitoringActive ? 'Monitoring Active' : 'Standby Telemetry'}
            </span>
            <span className="text-slate-600">|</span>
            <span className="text-cyan-300/85 font-mono text-[11px] tracking-wider uppercase">
              Predict &middot; Protect &middot; Prolong
            </span>
          </motion.div>

          {/* Main Heading with Cinematic Reveal */}
          <div className="space-y-3">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.1 }}
              className="font-orbitron text-4xl sm:text-6xl lg:text-[4.25rem] font-extrabold tracking-[0.06em] text-white leading-[1.06] aegis-text-glow"
            >
              MISSION AEGIS
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.22 }}
              className="font-orbitron text-lg sm:text-2xl font-medium tracking-wide bg-gradient-to-r from-cyan-300 via-sky-200 to-violet-300 bg-clip-text text-transparent"
            >
              Intelligence Beyond Earth. Protection Beyond Limits.
            </motion.p>
          </div>

          {/* Supporting Scientific Statement */}
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.34 }}
            className="font-space text-base sm:text-lg text-slate-300/90 leading-relaxed max-w-xl"
          >
            Physics-informed intelligence that anticipates radiation-induced degradation, predicts remaining useful life, and enables proactive satellite protection.
          </motion.p>

          {/* Primary CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.45 }}
            className="flex flex-wrap items-center gap-4 pt-2"
          >
            <button
              type="button"
              onClick={onLaunchMissionControl}
              className="group px-6 py-3.5 rounded-xl bg-gradient-to-r from-cyan-400 via-sky-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-slate-950 font-space font-semibold text-sm tracking-wide flex items-center gap-2.5 shadow-[0_0_34px_-6px_rgba(34,211,238,0.75)] transition-all cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Launch Mission Control</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </button>

            <button
              type="button"
              onClick={handleExploreTech}
              className="px-6 py-3.5 rounded-xl bg-slate-950/60 hover:bg-slate-900/80 backdrop-blur-xl border border-cyan-400/30 hover:border-cyan-300/60 text-slate-100 font-space font-medium text-sm tracking-wide transition-all cursor-pointer"
            >
              Explore the Technology
            </button>
          </motion.div>

          {/* Subtle Orbital Metadata Strip */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.9, delay: 0.65 }}
            className="pt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-[11px] font-mono text-slate-400 border-t border-white/10 max-w-lg"
          >
            <span>ORBIT: LEO-SSO 540 KM</span>
            <span>SOLVER: SCIML PINN + RK4</span>
            <span>SHIELD: AUTONOMOUS FDIR</span>
          </motion.div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <button
        type="button"
        onClick={() => document.getElementById('invisible-threat')?.scrollIntoView({ behavior: 'smooth' })}
        aria-label="Scroll to The Invisible Threat"
        className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1.5 text-[10px] font-mono tracking-[0.24em] text-slate-400 hover:text-cyan-300 transition-colors cursor-pointer"
      >
        <span>SCROLL TO BRIEFING</span>
        <ChevronDown className="w-4 h-4 animate-bounce" />
      </button>
    </section>
  );
};
