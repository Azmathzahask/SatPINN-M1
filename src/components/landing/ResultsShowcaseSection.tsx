import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine
} from 'recharts';

interface CounterMetric {
  target: number;
  decimals: number;
  suffix: string;
  label: string;
  detail: string;
  accent: string;
}

const SIMULATION_METRICS: CounterMetric[] = [
  {
    target: 20.1,
    decimals: 1,
    suffix: ' hours',
    label: 'RUL before mitigation',
    detail: 'Baseline nominal 1.20V under S4 storm',
    accent: 'text-amber-300'
  },
  {
    target: 44.1,
    decimals: 1,
    suffix: ' hours',
    label: 'RUL after mitigation',
    detail: 'Autonomous DVFS cut to 0.95V',
    accent: 'text-emerald-300'
  },
  {
    target: 119.4,
    decimals: 1,
    suffix: '%',
    label: 'Improvement in estimated RUL',
    detail: 'Physics-validated lifetime extension',
    accent: 'text-cyan-300'
  },
  {
    target: 24,
    decimals: 0,
    suffix: ' hours',
    label: 'Additional predicted operational lifetime',
    detail: 'Extended mission window secured',
    accent: 'text-violet-300'
  }
];

const DEGRADATION_COMPARISON = [
  { hour: 0, unmitigated: 0.0, mitigated: 0.0 },
  { hour: 5, unmitigated: -0.34, mitigated: -0.34 },
  { hour: 10, unmitigated: -0.74, mitigated: -0.68 },
  { hour: 15, unmitigated: -1.14, mitigated: -0.84 },
  { hour: 20.1, unmitigated: -1.50, mitigated: -0.98 },
  { hour: 28, unmitigated: -1.92, mitigated: -1.17 },
  { hour: 36, unmitigated: -2.28, mitigated: -1.34 },
  { hour: 44.1, unmitigated: -2.55, mitigated: -1.50 },
  { hour: 50, unmitigated: -2.72, mitigated: -1.61 }
];

const AnimatedCounter: React.FC<{
  target: number;
  decimals: number;
  suffix: string;
  active: boolean;
  reducedMotion: boolean;
}> = ({ target, decimals, suffix, active, reducedMotion }) => {
  const [value, setValue] = useState(reducedMotion ? target : 0);

  useEffect(() => {
    if (!active) return;
    if (reducedMotion) {
      setValue(target);
      return;
    }

    let rafId = 0;
    const duration = 1200;
    const start = performance.now();

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(target * eased);
      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setValue(target);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [active, target, reducedMotion]);

  return (
    <span>
      {value.toFixed(decimals)}
      {suffix}
    </span>
  );
};

export const ResultsShowcaseSection: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isInView = useInView(containerRef, { once: true, amount: 0.25 });
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="results"
      className="relative py-24 sm:py-32 px-6 bg-[#030712] border-t border-white/5 overflow-hidden"
    >
      <div
        className="pointer-events-none absolute top-1/3 right-1/4 w-[420px] h-[420px] rounded-full bg-violet-600/8 blur-[140px]"
        aria-hidden="true"
      />

      <div ref={containerRef} className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65 }}
          className="flex flex-wrap items-end justify-between gap-6 mb-14"
        >
          <div className="max-w-2xl space-y-4">
            <p className="font-mono text-xs tracking-[0.26em] uppercase text-cyan-400">
              04 // RESULTS THAT MATTER
            </p>
            <h2 className="font-orbitron text-3xl sm:text-5xl font-bold text-white leading-tight">
              Every Additional Hour Matters.
            </h2>
            <p className="font-space text-base sm:text-lg text-slate-400 leading-relaxed">
              Measured across a severe solar particle event simulation where autonomous DVFS reduction preserves flight-computer margin past peak storm transit.
            </p>
          </div>

          <span className="px-3.5 py-1.5 rounded-full bg-cyan-950/70 border border-cyan-500/35 font-mono text-[11px] tracking-wider text-cyan-200 uppercase">
            SIMULATION RESULTS &middot; VERIFIED BENCHMARK
          </span>
        </motion.div>

        {/* Animated Numerical Counters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
          {SIMULATION_METRICS.map((metric, idx) => (
            <motion.div
              key={metric.label}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
              className="rounded-3xl glass-panel-elevated p-6 flex flex-col justify-between"
            >
              <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-slate-500">
                SIMULATED METRIC 0{idx + 1}
              </span>
              <div className={`font-orbitron text-3xl sm:text-[2rem] font-bold mt-3 mb-2 ${metric.accent}`}>
                <AnimatedCounter
                  target={metric.target}
                  decimals={metric.decimals}
                  suffix={metric.suffix}
                  active={isInView}
                  reducedMotion={Boolean(prefersReducedMotion)}
                />
              </div>
              <div>
                <p className="font-space text-sm font-semibold text-white">
                  {metric.label}
                </p>
                <p className="font-space text-xs text-slate-400 mt-1">
                  {metric.detail}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Before-and-After Degradation Trajectory Graph */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65 }}
          className="rounded-3xl glass-panel-elevated p-6 sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <h3 className="font-orbitron text-lg sm:text-xl font-bold text-white">
                Before &amp; After Mitigation — Simulated ΔVth Degradation Trajectory
              </h3>
              <p className="font-space text-xs sm:text-sm text-slate-400 mt-1">
                Comparison of unmitigated nominal voltage (1.20V) versus autonomous Safe Low-Power Mode B (0.95V) against the -1.50 V critical limit.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs font-mono">
              <span className="flex items-center gap-2 text-amber-300">
                <span className="w-3 h-0.5 bg-amber-400 inline-block" />
                Unmitigated (20.1h RUL)
              </span>
              <span className="flex items-center gap-2 text-cyan-300">
                <span className="w-3 h-0.5 bg-cyan-400 inline-block" />
                Mission Aegis Mitigated (44.1h RUL)
              </span>
            </div>
          </div>

          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={DEGRADATION_COMPARISON} margin={{ top: 12, right: 20, left: 4, bottom: 12 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis
                  dataKey="hour"
                  stroke="#94a3b8"
                  fontSize={11}
                  tickFormatter={v => `${v}h`}
                />
                <YAxis
                  domain={[-2.8, 0.1]}
                  stroke="#94a3b8"
                  fontSize={11}
                  tickFormatter={v => `${Number(v).toFixed(1)}V`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(4, 9, 22, 0.94)',
                    borderColor: 'rgba(34, 211, 238, 0.35)',
                    borderRadius: '12px',
                    fontSize: '12px',
                    fontFamily: 'JetBrains Mono, monospace'
                  }}
                  formatter={(value: unknown, name: unknown) => [
                    `${Number(value).toFixed(2)} V`,
                    name === 'unmitigated' ? 'Before Mitigation (1.20V)' : 'After Mitigation (0.95V)'
                  ]}
                  labelFormatter={label => `Mission Elapsed Time: ${label} hours`}
                />
                <ReferenceLine
                  y={-1.5}
                  stroke="#ef4444"
                  strokeDasharray="6 4"
                  label={{
                    value: 'Failure Threshold (-1.50 V)',
                    position: 'insideTopRight',
                    fill: '#fca5a5',
                    fontSize: 11
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="unmitigated"
                  stroke="#f59e0b"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: '#f59e0b' }}
                  isAnimationActive={!prefersReducedMotion}
                />
                <Line
                  type="monotone"
                  dataKey="mitigated"
                  stroke="#22d3ee"
                  strokeWidth={3}
                  dot={{ r: 3.5, fill: '#22d3ee' }}
                  isAnimationActive={!prefersReducedMotion}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
