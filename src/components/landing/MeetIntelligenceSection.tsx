import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';

type TechKey = 'pinn' | 'rul' | 'rag' | 'mitigation';

interface TechSpec {
  key: TechKey;
  index: string;
  title: string;
  subtitle: string;
  equationOrTag: string;
  description: string;
}

const TECHNOLOGIES: TechSpec[] = [
  {
    key: 'pinn',
    index: '01',
    title: 'Physics-Informed Neural Networks',
    subtitle: '5 → 16 → 16 → 1 SciML Architecture',
    equationOrTag: 'dΔVth/dt = κΦ − γΔVth',
    description:
      'Predict semiconductor degradation using machine learning guided by physical laws.'
  },
  {
    key: 'rul',
    index: '02',
    title: 'Remaining Useful Life Prediction',
    subtitle: 'Newton-Raphson + Brent Root Solver',
    equationOrTag: 'f(t*) = ΔVth(t*) − ΔVcrit = 0',
    description:
      'Estimate component lifetime using Newton-Raphson numerical computation.'
  },
  {
    key: 'rag',
    index: '03',
    title: 'Agentic AI + RAG',
    subtitle: 'Standards-Grounded Safety Reasoning',
    equationOrTag: 'NASA-HDBK-4002A · ECSS-Q-ST-60-15C',
    description:
      'Evaluate operational risks and retrieve relevant aerospace safety knowledge.'
  },
  {
    key: 'mitigation',
    index: '04',
    title: 'Autonomous Mitigation',
    subtitle: 'Closed-Loop DVFS & Thermal Relief',
    equationOrTag: '1.20V → 0.95V · 40% CLOCK DUTY',
    description:
      'Support intelligent voltage and frequency adjustments to reduce operational stress.'
  }
];

const TechHologram: React.FC<{ tech: TechKey; reducedMotion: boolean }> = ({
  tech,
  reducedMotion
}) => {
  if (tech === 'pinn') {
    const layers = [
      { x: 48, ys: [40, 75, 110, 145] },
      { x: 132, ys: [32, 68, 104, 140, 168] },
      { x: 216, ys: [45, 85, 125, 158] },
      { x: 292, ys: [95] }
    ];
    return (
      <svg viewBox="0 0 340 190" className="w-full h-44" aria-hidden="true">
        {layers.slice(0, -1).map((layer, li) =>
          layer.ys.map((y1, i) =>
            layers[li + 1].ys.map((y2, j) => (
              <line
                key={`${li}-${i}-${j}`}
                x1={layer.x}
                y1={y1}
                x2={layers[li + 1].x}
                y2={y2}
                stroke="rgba(34, 211, 238, 0.22)"
                strokeWidth="1"
              />
            ))
          )
        )}
        {!reducedMotion &&
          [0, 1, 2].map(idx => (
            <motion.circle
              key={idx}
              r="3"
              fill="#38bdf8"
              animate={{
                cx: [48, 132, 216, 292],
                cy: [layers[0].ys[idx], layers[1].ys[idx + 1], layers[2].ys[idx], 95],
                opacity: [0.2, 1, 1, 0.2]
              }}
              transition={{
                duration: 2.2,
                repeat: Infinity,
                delay: idx * 0.5,
                ease: 'easeInOut'
              }}
            />
          ))}
        {layers.map((layer, li) =>
          layer.ys.map((y, ni) => (
            <circle
              key={`${li}-${ni}`}
              cx={layer.x}
              cy={y}
              r={li === layers.length - 1 ? 7 : 5}
              fill={li === layers.length - 1 ? '#22d3ee' : '#0f172a'}
              stroke={li === 0 ? '#818cf8' : '#22d3ee'}
              strokeWidth="1.6"
            />
          ))
        )}
        <text x="16" y="182" fill="#67e8f9" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
          PHYSICS RESIDUAL |dΔVth/dt − (κΦ − γΔVth)| &lt; 10⁻⁴
        </text>
      </svg>
    );
  }

  if (tech === 'rul') {
    return (
      <svg viewBox="0 0 340 190" className="w-full h-44" aria-hidden="true">
        <line x1="28" y1="24" x2="28" y2="156" stroke="#334155" strokeWidth="1" />
        <line x1="28" y1="156" x2="318" y2="156" stroke="#334155" strokeWidth="1" />
        <line x1="28" y1="54" x2="318" y2="54" stroke="#ef4444" strokeDasharray="5 4" strokeWidth="1.2" />
        <text x="34" y="47" fill="#fca5a5" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
          CRITICAL ΔVth = -1.50 V
        </text>

        <motion.path
          d="M 28 148 C 96 142, 165 118, 224 54 C 248 28, 278 20, 312 18"
          fill="none"
          stroke="#22d3ee"
          strokeWidth="2.4"
          initial={{ pathLength: reducedMotion ? 1 : 0.15 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
        />

        {/* Newton-Raphson tangent iterations */}
        <line x1="145" y1="126" x2="206" y2="54" stroke="#a78bfa" strokeWidth="1.2" strokeDasharray="3 3" />
        <line x1="196" y1="84" x2="224" y2="54" stroke="#38bdf8" strokeWidth="1.2" strokeDasharray="3 3" />
        <motion.circle
          cx="224"
          cy="54"
          r="5.5"
          fill="#22d3ee"
          animate={reducedMotion ? undefined : { scale: [1, 1.35, 1], opacity: [0.85, 1, 0.85] }}
          transition={{ duration: 1.8, repeat: Infinity }}
        />
        <line x1="224" y1="54" x2="224" y2="156" stroke="#22d3ee" strokeDasharray="3 3" strokeWidth="1" />
        <text x="196" y="174" fill="#67e8f9" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
          t* CONVERGED (4 ITERS)
        </text>
      </svg>
    );
  }

  if (tech === 'rag') {
    const nodes = [
      { x: 170, y: 92, label: 'AGENT', core: true },
      { x: 64, y: 42, label: 'NASA-4002A', core: false },
      { x: 276, y: 42, label: 'ECSS-60-15C', core: false },
      { x: 64, y: 142, label: 'ISRO-SP-71', core: false },
      { x: 276, y: 142, label: 'MIL-STD-883', core: false }
    ];
    return (
      <svg viewBox="0 0 340 190" className="w-full h-44" aria-hidden="true">
        {nodes.slice(1).map((n, idx) => (
          <g key={n.label}>
            <line
              x1={170}
              y1={92}
              x2={n.x}
              y2={n.y}
              stroke="rgba(167, 139, 250, 0.4)"
              strokeWidth="1.4"
            />
            {!reducedMotion && (
              <motion.circle
                r="3"
                fill="#c4b5fd"
                animate={{ cx: [n.x, 170], cy: [n.y, 92], opacity: [0.2, 1, 0.2] }}
                transition={{ duration: 1.9, repeat: Infinity, delay: idx * 0.45 }}
              />
            )}
          </g>
        ))}
        {nodes.map(n => (
          <g key={n.label}>
            <rect
              x={n.x - (n.core ? 42 : 48)}
              y={n.y - 16}
              width={n.core ? 84 : 96}
              height={32}
              rx={n.core ? 16 : 8}
              fill={n.core ? '#0c2747' : '#0b1329'}
              stroke={n.core ? '#22d3ee' : '#8b5cf6'}
              strokeWidth={n.core ? 1.8 : 1.2}
            />
            <text
              x={n.x}
              y={n.y + 4}
              textAnchor="middle"
              fill={n.core ? '#e0f2fe' : '#ddd6fe'}
              fontSize="9.5"
              fontFamily="JetBrains Mono, monospace"
            >
              {n.label}
            </text>
          </g>
        ))}
        <text x="58" y="182" fill="#94a3b8" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
          CITATION-GROUNDED SAFETY MATRIX VERIFIED
        </text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 340 190" className="w-full h-44" aria-hidden="true">
      {/* Circuit Traces */}
      <path
        d="M 28 92 H 92 L 116 56 H 214 L 240 92 H 312"
        fill="none"
        stroke="rgba(16, 185, 129, 0.45)"
        strokeWidth="2"
      />
      <path
        d="M 92 92 L 116 128 H 214 L 240 92"
        fill="none"
        stroke="rgba(34, 211, 238, 0.35)"
        strokeWidth="1.6"
      />
      {!reducedMotion && (
        <motion.circle
          r="4"
          fill="#34d399"
          animate={{ cx: [28, 92, 116, 214, 240, 312], cy: [92, 92, 56, 56, 92, 92] }}
          transition={{ duration: 2.3, repeat: Infinity, ease: 'linear' }}
        />
      )}
      <rect x="128" y="68" width="84" height="48" rx="10" fill="#071f24" stroke="#10b981" strokeWidth="1.6" />
      <text x="170" y="88" textAnchor="middle" fill="#6ee7b7" fontSize="10.5" fontWeight="bold" fontFamily="JetBrains Mono, monospace">
        PMIC DVFS
      </text>
      <text x="170" y="104" textAnchor="middle" fill="#a7f3d0" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
        1.20V &rarr; 0.95V
      </text>
      <text x="48" y="176" fill="#6ee7b7" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
        CLOCK DUTY 40% &middot; THERMAL STRESS -26%
      </text>
    </svg>
  );
};

export const MeetIntelligenceSection: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const [hoveredKey, setHoveredKey] = useState<TechKey | null>(null);

  return (
    <section
      id="intelligence"
      className="relative py-24 sm:py-32 px-6 bg-[#030712] border-t border-white/5 overflow-hidden"
    >
      <div
        className="pointer-events-none absolute -top-24 right-0 w-[460px] h-[460px] rounded-full bg-cyan-500/7 blur-[140px]"
        aria-hidden="true"
      />

      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65 }}
          className="max-w-3xl space-y-4 mb-14"
        >
          <p className="font-mono text-xs tracking-[0.26em] uppercase text-cyan-400">
            02 // MEET THE INTELLIGENCE
          </p>
          <h2 className="font-orbitron text-3xl sm:text-5xl font-bold text-white leading-tight">
            Four synchronized engines of{' '}
            <span className="bg-gradient-to-r from-cyan-300 via-sky-300 to-violet-400 bg-clip-text text-transparent">
              autonomous resilience
            </span>
          </h2>
          <p className="font-space text-base sm:text-lg text-slate-400 leading-relaxed">
            Every layer bridges first-principles semiconductor physics with real-time decision telemetry.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {TECHNOLOGIES.map((tech, idx) => {
            const isHighlighted = hoveredKey === tech.key;
            return (
              <motion.article
                key={tech.key}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, delay: idx * 0.08 }}
                onMouseEnter={() => setHoveredKey(tech.key)}
                onMouseLeave={() => setHoveredKey(null)}
                className={`rounded-3xl p-6 transition-all duration-300 glass-panel-elevated relative overflow-hidden ${
                  isHighlighted
                    ? 'border-cyan-400/55 shadow-[0_0_40px_-12px_rgba(34,211,238,0.4)]'
                    : ''
                }`}
              >
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <span className="font-mono text-[11px] tracking-[0.2em] text-cyan-400 block mb-1">
                      ENGINE {tech.index} // {tech.subtitle}
                    </span>
                    <h3 className="font-orbitron text-xl font-bold text-white">
                      {tech.title}
                    </h3>
                  </div>
                </div>

                {/* Holographic Visualization Frame */}
                <div className="rounded-2xl bg-[#020612]/90 border border-cyan-500/20 p-3 mb-4 relative overflow-hidden">
                  <TechHologram tech={tech.key} reducedMotion={Boolean(prefersReducedMotion)} />
                </div>

                <p className="font-space text-sm text-slate-300 leading-relaxed mb-4">
                  {tech.description}
                </p>

                <div className="pt-3 border-t border-white/10 flex items-center justify-between text-[11px] font-mono text-cyan-300/90">
                  <span>{tech.equationOrTag}</span>
                  <span className="text-slate-500">ACTIVE MODULE</span>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
