import React, { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';

interface WorkflowStage {
  id: string;
  step: string;
  label: string;
  telemetryTag: string;
  explanation: string;
}

const WORKFLOW_STAGES: WorkflowStage[] = [
  {
    id: 'space-weather',
    step: '01',
    label: 'Space Weather Data',
    telemetryTag: 'NOAA GOES-18 >=10 MeV',
    explanation:
      'Ingests live solar proton flux telemetry and CME alert envelopes across geosynchronous and LEO orbital windows.'
  },
  {
    id: 'physics-modelling',
    step: '02',
    label: 'Physics Modelling',
    telemetryTag: 'RK4 + Arrhenius Kinetics',
    explanation:
      'Solves gate-oxide charge trapping and thermal annealing differential equations calibrated to onboard sensor temperatures.'
  },
  {
    id: 'pinn-prediction',
    step: '03',
    label: 'PINN Prediction',
    telemetryTag: '5-16-16-1 Tanh MLP',
    explanation:
      'Forecasts non-linear ΔVth degradation trajectories while strictly obeying conservation and ODE residual constraints.'
  },
  {
    id: 'rul-estimation',
    step: '04',
    label: 'RUL Estimation',
    telemetryTag: 'Newton-Raphson Root',
    explanation:
      'Computes exact Remaining Useful Life hours until ΔVth reaches the critical -1.50 V semiconductor failure threshold.'
  },
  {
    id: 'agentic-ai',
    step: '05',
    label: 'Agentic AI',
    telemetryTag: 'RAG + Safety Matrix',
    explanation:
      'Evaluates risk bands against NASA-HDBK-4002A and ECSS-Q-ST-60-15C rules to select a verified safe operating profile.'
  },
  {
    id: 'protective-mitigation',
    step: '06',
    label: 'Protective Mitigation',
    telemetryTag: 'DVFS 0.95V · S-Band Sync',
    explanation:
      'Executes deterministic voltage and clock duty scaling to relieve electric-field stress and downlinks audit telemetry.'
  }
];

export const WorkflowPipelineSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [activeIdx, setActiveIdx] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 75%', 'end 45%']
  });

  useEffect(() => {
    const unsubscribe = scrollYProgress.on('change', latest => {
      const next = Math.min(
        WORKFLOW_STAGES.length - 1,
        Math.max(0, Math.floor(latest * WORKFLOW_STAGES.length))
      );
      setActiveIdx(next);
    });
    return () => unsubscribe();
  }, [scrollYProgress]);

  const activeStage = WORKFLOW_STAGES[activeIdx];

  return (
    <section
      id="workflow"
      ref={sectionRef}
      className="relative py-24 sm:py-32 px-6 bg-[#02050d] border-t border-white/5 overflow-hidden"
    >
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65 }}
          className="max-w-3xl space-y-4 mb-14"
        >
          <p className="font-mono text-xs tracking-[0.26em] uppercase text-cyan-400">
            03 // INTERACTIVE MISSION WORKFLOW
          </p>
          <h2 className="font-orbitron text-3xl sm:text-5xl font-bold text-white leading-tight">
            Closed-loop orbital{' '}
            <span className="bg-gradient-to-r from-cyan-300 to-blue-400 bg-clip-text text-transparent">
              decision pipeline
            </span>
          </h2>
          <p className="font-space text-base sm:text-lg text-slate-400 leading-relaxed">
            Scroll or select any stage to trace how raw solar proton data transforms into verified autonomous spacecraft protection.
          </p>
        </motion.div>

        {/* Animated Conduit + 6 Pipeline Nodes */}
        <div className="relative mb-10">
          {/* Desktop Horizontal Data Conduit */}
          <div className="hidden lg:block absolute top-11 left-10 right-10 h-0.5 bg-slate-800/90 overflow-hidden rounded-full">
            <div
              className="h-full bg-gradient-to-r from-cyan-400 via-sky-400 to-violet-400 transition-all duration-500"
              style={{ width: `${((activeIdx + 1) / WORKFLOW_STAGES.length) * 100}%` }}
            />
            {!prefersReducedMotion && (
              <motion.div
                className="absolute top-1/2 -translate-y-1/2 w-12 h-1.5 rounded-full bg-cyan-300 blur-[1px]"
                animate={{ left: ['-6%', '104%'] }}
                transition={{ duration: 2.8, repeat: Infinity, ease: 'linear' }}
              />
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 relative z-10">
            {WORKFLOW_STAGES.map((stage, idx) => {
              const isLit = idx <= activeIdx;
              const isCurrent = idx === activeIdx;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={`group text-left p-4 rounded-2xl border transition-all duration-300 cursor-pointer flex flex-col justify-between min-h-[132px] ${
                    isCurrent
                      ? 'bg-slate-900/95 border-cyan-400/70 shadow-[0_0_28px_-8px_rgba(34,211,238,0.55)] -translate-y-0.5'
                      : isLit
                      ? 'bg-slate-900/65 border-cyan-500/35'
                      : 'bg-slate-950/60 border-white/10 hover:border-white/25 opacity-75 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-mono text-[11px] px-2 py-0.5 rounded-md border ${
                        isCurrent
                          ? 'bg-cyan-400 text-slate-950 border-cyan-300 font-bold'
                          : isLit
                          ? 'bg-cyan-950 text-cyan-300 border-cyan-700/60'
                          : 'bg-slate-900 text-slate-500 border-slate-800'
                      }`}
                    >
                      {stage.step}
                    </span>
                    {idx < WORKFLOW_STAGES.length - 1 && (
                      <ArrowRight
                        className={`w-3.5 h-3.5 lg:hidden ${
                          isLit ? 'text-cyan-400' : 'text-slate-600'
                        }`}
                      />
                    )}
                  </div>

                  <div className="pt-4">
                    <h3 className="font-orbitron text-xs sm:text-sm font-semibold text-white leading-snug">
                      {stage.label}
                    </h3>
                    <span className="font-mono text-[10px] text-cyan-300/80 block mt-1.5 truncate">
                      {stage.telemetryTag}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Stage Inspection Readout */}
        <motion.div
          key={activeStage.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="rounded-3xl glass-panel-elevated p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6"
        >
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs px-2.5 py-1 rounded-lg bg-cyan-500/15 border border-cyan-400/40 text-cyan-300">
                STAGE {activeStage.step} / 06
              </span>
              <span className="font-mono text-xs text-slate-400">
                {activeStage.telemetryTag}
              </span>
            </div>
            <h3 className="font-orbitron text-xl sm:text-2xl font-bold text-white">
              {activeStage.label}
            </h3>
            <p className="font-space text-sm sm:text-base text-slate-300 leading-relaxed">
              {activeStage.explanation}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveIdx(prev => (prev - 1 + WORKFLOW_STAGES.length) % WORKFLOW_STAGES.length)}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-mono text-slate-200 transition-colors cursor-pointer"
            >
              PREV STAGE
            </button>
            <button
              type="button"
              onClick={() => setActiveIdx(prev => (prev + 1) % WORKFLOW_STAGES.length)}
              className="px-4 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-xs font-mono text-cyan-200 transition-colors cursor-pointer"
            >
              NEXT STAGE
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
