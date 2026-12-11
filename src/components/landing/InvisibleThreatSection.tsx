import React, { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useReducedMotion } from 'motion/react';

interface ThreatStage {
  id: string;
  index: string;
  title: string;
  metricLabel: string;
  metricValue: string;
  summary: string;
  scaleLabel: string;
}

const THREAT_STAGES: ThreatStage[] = [
  {
    id: 'sep',
    index: '01',
    title: 'Solar Energetic Particles',
    metricLabel: 'PROTON FLUX (>=10 MeV)',
    metricValue: '4,200 pfu · S4',
    summary:
      'Coronal Mass Ejections accelerate high-energy protons across interplanetary space, bombarding spacecraft in Sun-synchronous low Earth orbit.',
    scaleLabel: 'MACRO · 1 AU SOLAR WIND'
  },
  {
    id: 'tid',
    index: '02',
    title: 'Total Ionising Dose Accumulation',
    metricLabel: 'CUMULATIVE ABSORBED DOSE',
    metricValue: '24.8 krad(Si)',
    summary:
      'Energetic protons penetrate aluminum spacecraft shielding and deposit ionising energy directly inside commercial-off-the-shelf silicon avionics.',
    scaleLabel: 'SPACECRAFT · AVIONICS BAY'
  },
  {
    id: 'trapping',
    index: '03',
    title: 'Gate-Oxide Charge Trapping',
    metricLabel: 'OXIDE TRAP DENSITY (ΔNot)',
    metricValue: '3.4 × 10¹² cm⁻²',
    summary:
      'Zooming into a MOSFET transistor: radiation creates electron-hole pairs inside the SiO₂ oxide layer. Slower positive holes lock permanently at the Si/SiO₂ interface.',
    scaleLabel: 'MICROSCOPIC · 12 nm GATE OXIDE'
  },
  {
    id: 'vth',
    index: '04',
    title: 'Threshold Voltage Degradation',
    metricLabel: 'THRESHOLD SHIFT (ΔVth)',
    metricValue: '-1.38 V / -1.50 V CRIT',
    summary:
      'Trapped positive charge distorts the gate electric field, driving negative threshold voltage shift (ΔVth) rapidly toward the circuit instability threshold.',
    scaleLabel: 'DEVICE PHYSICS · CHANNEL INVERSION'
  },
  {
    id: 'failure',
    index: '05',
    title: 'Premature Electronic Failure',
    metricLabel: 'UNMITIGATED OUTCOME',
    metricValue: 'TIMING COLLAPSE',
    summary:
      'Unchecked leakage current, logic bit-flips, and timing violations cause sudden flight-computer brownouts—unless Mission Aegis intervenes before the threshold is crossed.',
    scaleLabel: 'SYSTEM LEVEL · MISSION CRITICAL'
  }
];

export const InvisibleThreatSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [activeStage, setActiveStage] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start center', 'end center']
  });

  useEffect(() => {
    const unsubscribe = scrollYProgress.on('change', latest => {
      const idx = Math.min(
        THREAT_STAGES.length - 1,
        Math.max(0, Math.floor(latest * THREAT_STAGES.length))
      );
      setActiveStage(idx);
    });
    return () => unsubscribe();
  }, [scrollYProgress]);

  const current = THREAT_STAGES[activeStage];
  const isMicroscopic = activeStage >= 2;

  return (
    <section
      id="invisible-threat"
      ref={sectionRef}
      className="relative py-24 sm:py-32 px-6 bg-[#02050d] border-t border-white/5 overflow-x-clip"
    >
      {/* Subtle deep-space ambient accent */}
      <div
        className="pointer-events-none absolute top-1/4 left-0 w-[420px] h-[420px] rounded-full bg-amber-500/5 blur-[130px]"
        aria-hidden="true"
      />

      <div className="max-w-6xl mx-auto">
        {/* Documentary Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65 }}
          className="max-w-3xl space-y-4 mb-14"
        >
          <p className="font-mono text-xs tracking-[0.26em] uppercase text-cyan-400">
            01 // THE INVISIBLE THREAT
          </p>
          <h2 className="font-orbitron text-3xl sm:text-5xl font-bold text-white leading-tight">
            Space is unforgiving.{' '}
            <span className="bg-gradient-to-r from-cyan-300 to-violet-300 bg-clip-text text-transparent">
              Intelligence makes the difference.
            </span>
          </h2>
          <p className="font-space text-base sm:text-lg text-slate-400 leading-relaxed">
            Follow the physical cascade from solar eruption to microscopic semiconductor failure as you descend through the telemetry stages.
          </p>
        </motion.div>

        {/* Scroll-Driven Documentary Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left: Interactive Chapter Sequence */}
          <div className="lg:col-span-5 space-y-3">
            {THREAT_STAGES.map((stage, idx) => {
              const isActive = idx === activeStage;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setActiveStage(idx)}
                  className={`w-full text-left p-4 sm:p-5 rounded-2xl transition-all duration-300 border cursor-pointer ${
                    isActive
                      ? 'bg-slate-900/85 border-cyan-400/50 shadow-[0_0_28px_-10px_rgba(34,211,238,0.45)]'
                      : 'bg-slate-950/40 border-white/5 hover:border-white/15 opacity-70 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3 mb-1.5">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`font-mono text-xs px-2 py-0.5 rounded-md border ${
                          isActive
                            ? 'bg-cyan-500/15 border-cyan-400/40 text-cyan-300'
                            : 'bg-slate-900 border-slate-800 text-slate-500'
                        }`}
                      >
                        {stage.index}
                      </span>
                      <h3 className="font-orbitron text-sm sm:text-base font-semibold text-white">
                        {stage.title}
                      </h3>
                    </div>
                  </div>
                  <p className="font-space text-xs sm:text-sm text-slate-300/90 leading-relaxed pl-9">
                    {stage.summary}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Right: Sticky Scientific Documentary Visualizer */}
          <div className="lg:col-span-7 lg:sticky lg:top-24">
            <div className="rounded-3xl glass-panel-elevated p-5 sm:p-6 overflow-hidden relative">
              {/* Top Telemetry HUD Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      activeStage >= 3 ? 'bg-red-400 animate-pulse' : 'bg-cyan-400 animate-pulse'
                    }`}
                  />
                  <span className="font-mono text-[11px] tracking-wider text-cyan-300">
                    {current.scaleLabel}
                  </span>
                </div>
                <div className="font-mono text-[11px] px-2.5 py-1 rounded-lg bg-slate-950/80 border border-slate-800 text-slate-300">
                  <span className="text-slate-500 mr-2">{current.metricLabel}:</span>
                  <span className={activeStage >= 3 ? 'text-amber-300 font-semibold' : 'text-cyan-300 font-semibold'}>
                    {current.metricValue}
                  </span>
                </div>
              </div>

              {/* Dual-Scale Animated SVG Stage (Macro Space -> Microscopic Chip Cross-Section) */}
              <div className="relative h-[340px] sm:h-[380px] rounded-2xl bg-[#030814] border border-cyan-950/60 overflow-hidden">
                {/* MACRO VIEW: Sun -> Solar Particles -> Satellite */}
                <motion.svg
                  viewBox="0 0 640 360"
                  className="absolute inset-0 w-full h-full"
                  animate={{
                    opacity: isMicroscopic ? 0.08 : 1,
                    scale: isMicroscopic ? 1.35 : 1
                  }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.7, ease: 'easeInOut' }}
                >
                  <defs>
                    <radialGradient id="sunCorona" cx="0%" cy="50%" r="65%">
                      <stop offset="0%" stopColor="#fde68a" stopOpacity="0.95" />
                      <stop offset="28%" stopColor="#f59e0b" stopOpacity="0.65" />
                      <stop offset="65%" stopColor="#ea580c" stopOpacity="0.18" />
                      <stop offset="100%" stopColor="#030814" stopOpacity="0" />
                    </radialGradient>
                    <linearGradient id="beamGrad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.7" />
                      <stop offset="60%" stopColor="#38bdf8" stopOpacity="0.45" />
                      <stop offset="100%" stopColor="#a78bfa" stopOpacity="0.1" />
                    </linearGradient>
                  </defs>

                  {/* Sun Corona Arc on Left */}
                  <circle cx="10" cy="180" r="190" fill="url(#sunCorona)" />
                  <circle cx="-18" cy="180" r="95" fill="#fef3c7" opacity="0.9" />

                  {/* Solar Radiation Flux Stream */}
                  {[110, 145, 180, 215, 250].map((y, idx) => (
                    <g key={y}>
                      <line
                        x1="85"
                        y1={y}
                        x2="455"
                        y2={180 + (y - 180) * 0.45}
                        stroke="url(#beamGrad)"
                        strokeWidth="1.2"
                        strokeDasharray="6 6"
                      />
                      {!prefersReducedMotion && (
                        <motion.circle
                          r={idx % 2 === 0 ? 4 : 3}
                          fill={idx % 2 === 0 ? '#fbbf24' : '#38bdf8'}
                          initial={{ cx: 90, cy: y, opacity: 0.9 }}
                          animate={{
                            cx: [90, 455],
                            cy: [y, 180 + (y - 180) * 0.45],
                            opacity: [0.95, 0.95, 0]
                          }}
                          transition={{
                            duration: 2.1 + idx * 0.25,
                            repeat: Infinity,
                            delay: idx * 0.28,
                            ease: 'linear'
                          }}
                        />
                      )}
                    </g>
                  ))}

                  {/* Target Satellite Silhouette */}
                  <g transform="translate(475, 180)">
                    {/* TID Penetration Aura in Stage 2 */}
                    <motion.circle
                      cx="0"
                      cy="0"
                      r="56"
                      fill="none"
                      stroke={activeStage === 1 ? '#f59e0b' : '#22d3ee'}
                      strokeWidth="1.5"
                      strokeDasharray="4 4"
                      animate={{
                        scale: activeStage === 1 ? [0.95, 1.08, 0.95] : 1,
                        opacity: activeStage === 1 ? 0.85 : 0.35
                      }}
                      transition={{ duration: 2.2, repeat: Infinity }}
                    />
                    {/* Solar Wings */}
                    <rect x="-14" y="-66" width="28" height="44" rx="2" fill="#0c2d5c" stroke="#38bdf8" strokeWidth="1.2" />
                    <rect x="-14" y="22" width="28" height="44" rx="2" fill="#0c2d5c" stroke="#38bdf8" strokeWidth="1.2" />
                    {/* Bus */}
                    <rect x="-22" y="-18" width="44" height="36" rx="5" fill="#1e293b" stroke="#fbbf24" strokeWidth="1.5" />
                    {/* Core Chip Highlight */}
                    <rect
                      x="-10"
                      y="-9"
                      width="20"
                      height="18"
                      rx="2"
                      fill={activeStage === 1 ? '#f59e0b' : '#0ea5e9'}
                      fillOpacity="0.45"
                      stroke="#7dd3fc"
                      strokeWidth="1"
                    />
                  </g>

                  <text x="24" y="334" fill="#94a3b8" fontSize="11" fontFamily="JetBrains Mono, monospace">
                    SOLAR CORONA &rarr; LEO ORBITAL TRAJECTORY &rarr; COTS SILICON AVIONICS
                  </text>
                </motion.svg>

                {/* MICROSCOPIC VIEW: Semiconductor MOSFET Cross-Section */}
                <motion.svg
                  viewBox="0 0 640 360"
                  className="absolute inset-0 w-full h-full"
                  initial={false}
                  animate={{
                    opacity: isMicroscopic ? 1 : 0,
                    scale: isMicroscopic ? 1 : 0.82
                  }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.65, ease: 'easeOut' }}
                  style={{ pointerEvents: isMicroscopic ? 'auto' : 'none' }}
                >
                  {/* Polysilicon Gate Layer */}
                  <rect x="70" y="42" width="500" height="46" rx="6" fill="#0f294a" stroke="#38bdf8" strokeWidth="1.4" />
                  <text x="90" y="70" fill="#bae6fd" fontSize="12" fontFamily="JetBrains Mono, monospace">
                    POLYSILICON GATE ELECTRODE (Vdd)
                  </text>

                  {/* SiO2 Gate Oxide Layer (Where charge trapping happens) */}
                  <rect
                    x="70"
                    y="94"
                    width="500"
                    height="92"
                    rx="4"
                    fill={activeStage >= 4 ? 'rgba(239, 68, 68, 0.14)' : 'rgba(56, 189, 248, 0.08)'}
                    stroke={activeStage >= 4 ? '#f87171' : '#818cf8'}
                    strokeWidth="1.4"
                  />
                  <text x="90" y="118" fill="#c4b5fd" fontSize="11.5" fontFamily="JetBrains Mono, monospace">
                    SiO₂ GATE OXIDE (12 nm) — IONISING ELECTRON-HOLE PAIR GENERATION
                  </text>

                  {/* Trapped Positive Charges (+) at Si / SiO2 Interface */}
                  {[135, 195, 255, 315, 375, 435, 495].map((cx, i) => {
                    const activeTrap = activeStage >= 2;
                    const densityVisible = activeStage === 2 ? i % 2 === 0 : true;
                    return (
                      <motion.g
                        key={cx}
                        animate={{
                          opacity: activeTrap && densityVisible ? 1 : 0.15,
                          y: activeStage >= 3 ? 0 : -14
                        }}
                        transition={{ duration: 0.5, delay: i * 0.06 }}
                      >
                        <circle
                          cx={cx}
                          cy={168}
                          r="11"
                          fill={activeStage >= 4 ? 'rgba(239, 68, 68, 0.25)' : 'rgba(245, 158, 11, 0.22)'}
                          stroke={activeStage >= 4 ? '#f87171' : '#fbbf24'}
                          strokeWidth="1.4"
                        />
                        <text
                          x={cx}
                          y={172}
                          textAnchor="middle"
                          fill={activeStage >= 4 ? '#fecaca' : '#fde68a'}
                          fontSize="14"
                          fontWeight="bold"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          +
                        </text>
                      </motion.g>
                    );
                  })}

                  {/* Silicon Channel / p-Si Substrate */}
                  <rect x="70" y="192" width="500" height="70" rx="6" fill="#091326" stroke="#334155" strokeWidth="1.4" />
                  <text x="90" y="218" fill="#94a3b8" fontSize="11.5" fontFamily="JetBrains Mono, monospace">
                    p-Si SUBSTRATE CHANNEL &middot; {activeStage >= 4 ? 'LOGIC TIMING DRIFT / LATCH-UP RISK' : 'THRESHOLD SHIFT ACTIVE'}
                  </text>

                  {/* Mini Live ΔVth Shift Curve inside Substrate */}
                  <path
                    d={
                      activeStage === 2
                        ? 'M 90 250 Q 250 246 530 232'
                        : activeStage === 3
                        ? 'M 90 250 Q 260 240 530 206'
                        : 'M 90 250 Q 240 228 530 194'
                    }
                    fill="none"
                    stroke={activeStage >= 4 ? '#f87171' : '#22d3ee'}
                    strokeWidth="2.4"
                  />
                  <line x1="90" y1="202" x2="545" y2="202" stroke="#ef4444" strokeWidth="1" strokeDasharray="4 4" opacity="0.65" />
                  <text x="395" y="246" fill={activeStage >= 4 ? '#fca5a5' : '#67e8f9'} fontSize="11" fontFamily="JetBrains Mono, monospace">
                    ΔVth &rarr; -1.50V CRIT
                  </text>

                  <text x="70" y="334" fill="#94a3b8" fontSize="11" fontFamily="JetBrains Mono, monospace">
                    MICROSCOPIC CROSS-SECTION &middot; OXIDE TRAP CHARGE &Delta;Not &rarr; &Delta;Vth SHIFT
                  </text>
                </motion.svg>
              </div>

              {/* Stage Progress Bar */}
              <div className="mt-4 flex items-center gap-2">
                {THREAT_STAGES.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setActiveStage(idx)}
                    aria-label={`Select stage ${s.title}`}
                    className={`h-1.5 flex-1 rounded-full transition-all cursor-pointer ${
                      idx <= activeStage
                        ? activeStage >= 4
                          ? 'bg-gradient-to-r from-amber-400 to-red-500'
                          : 'bg-gradient-to-r from-cyan-400 to-violet-500'
                        : 'bg-slate-800'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
