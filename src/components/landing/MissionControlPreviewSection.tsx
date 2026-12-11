import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  ReferenceLine,
  Tooltip
} from 'recharts';
import { ArrowUpRight, ShieldCheck, AlertTriangle } from 'lucide-react';

interface MissionControlPreviewSectionProps {
  onLaunchMissionControl: () => void;
}

type DemoScenario = 'storm' | 'nominal';

const SCENARIO_DATA: Record<
  DemoScenario,
  {
    label: string;
    protonFlux: string;
    tempC: string;
    vdd: string;
    rulHours: string;
    riskBand: string;
    riskTone: string;
    recommendation: string;
    citation: string;
    series: Array<{ t: string; dvth: number }>;
  }
> = {
  storm: {
    label: 'S4 Storm Mitigation Active',
    protonFlux: '4,200 pfu',
    tempC: '28.5 °C',
    vdd: '0.95 V (DVFS)',
    rulHours: '44.1 h',
    riskBand: 'MITIGATED · PROTECTED',
    riskTone: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/35',
    recommendation:
      'Autonomous PMIC transition to SAFE_LOW_POWER_B (0.95V, 40% clock duty) active. Gate-oxide electric field stress reduced; RUL extended by +24.0 hours.',
    citation: 'NASA-HDBK-4002A Sec 5.3.2 · ECSS-Q-ST-60-15C',
    series: [
      { t: '0h', dvth: -0.05 },
      { t: '8h', dvth: -0.44 },
      { t: '16h', dvth: -0.86 },
      { t: '24h', dvth: -1.04 },
      { t: '32h', dvth: -1.21 },
      { t: '40h', dvth: -1.39 },
      { t: '44h', dvth: -1.50 }
    ]
  },
  nominal: {
    label: 'Nominal Quiet Orbit',
    protonFlux: '1.2 pfu',
    tempC: '38.6 °C',
    vdd: '1.20 V (Nominal)',
    rulHours: '> 1,500 h',
    riskBand: 'CASE 4 · HEALTHY',
    riskTone: 'text-cyan-300 bg-cyan-500/15 border-cyan-500/35',
    recommendation:
      'Background galactic cosmic-ray flux nominal. Continue continuous PINN residual verification and periodic S-band health packet sync.',
    citation: 'ECSS-E-ST-10-12C · Routine LEO Surveillance',
    series: [
      { t: '0h', dvth: -0.01 },
      { t: '250h', dvth: -0.08 },
      { t: '500h', dvth: -0.15 },
      { t: '750h', dvth: -0.22 },
      { t: '1000h', dvth: -0.29 },
      { t: '1250h', dvth: -0.35 },
      { t: '1500h', dvth: -0.41 }
    ]
  }
};

export const MissionControlPreviewSection: React.FC<MissionControlPreviewSectionProps> = ({
  onLaunchMissionControl
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [scenario, setScenario] = useState<DemoScenario>('storm');
  const active = SCENARIO_DATA[scenario];

  return (
    <section
      id="mission-preview"
      className="relative py-24 sm:py-32 px-6 bg-[#02050d] border-t border-white/5 overflow-hidden"
    >
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65 }}
          className="flex flex-wrap items-end justify-between gap-6 mb-12"
        >
          <div className="max-w-2xl space-y-4">
            <p className="font-mono text-xs tracking-[0.26em] uppercase text-cyan-400">
              05 // MISSION CONTROL PREVIEW
            </p>
            <h2 className="font-orbitron text-3xl sm:text-5xl font-bold text-white leading-tight">
              Flight-grade situational awareness
            </h2>
            <p className="font-space text-base sm:text-lg text-slate-400 leading-relaxed">
              Inspect live physics prognostics, hardware telemetry, and standards-grounded autonomous recommendations inside a unified command console.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1.5 rounded-full bg-amber-950/60 border border-amber-500/35 font-mono text-[11px] text-amber-200">
              DEMONSTRATION DATA PREVIEW (NOT LIVE TELEMETRY)
            </span>
          </div>
        </motion.div>

        {/* Interactive Console Frame */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7 }}
          className="rounded-3xl glass-panel-elevated p-5 sm:p-7 aegis-glow-border"
        >
          {/* Console Header Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-6 border-b border-white/10">
            <div className="flex items-center gap-3">
              <span className="font-orbitron text-sm font-bold text-white tracking-wider">
                AERORAD PINN FLIGHT CONSOLE // SAT-M1
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono border ${active.riskTone}`}>
                {active.riskBand}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(['storm', 'nominal'] as const).map(mode => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setScenario(mode)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-mono transition-all cursor-pointer border ${
                    scenario === mode
                      ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
                      : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {SCENARIO_DATA[mode].label}
                </button>
              ))}
              <button
                type="button"
                onClick={onLaunchMissionControl}
                className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 text-xs font-space font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <span>Open Live Console</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Primary Telemetry Readouts */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="p-4 rounded-2xl bg-[#040919]/90 border border-white/10">
              <span className="font-mono text-[10px] tracking-wider uppercase text-slate-400">
                Solar Proton Flux (&ge;10 MeV)
              </span>
              <p className="font-orbitron text-xl sm:text-2xl font-bold text-amber-300 mt-1.5">
                {active.protonFlux}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-[#040919]/90 border border-white/10">
              <span className="font-mono text-[10px] tracking-wider uppercase text-slate-400">
                Satellite Temperature
              </span>
              <p className="font-orbitron text-xl sm:text-2xl font-bold text-cyan-300 mt-1.5">
                {active.tempC}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-[#040919]/90 border border-white/10">
              <span className="font-mono text-[10px] tracking-wider uppercase text-slate-400">
                Core Voltage (Vdd)
              </span>
              <p className="font-orbitron text-xl sm:text-2xl font-bold text-sky-300 mt-1.5">
                {active.vdd}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-[#040919]/90 border border-white/10">
              <span className="font-mono text-[10px] tracking-wider uppercase text-slate-400">
                Remaining Useful Life
              </span>
              <p className="font-orbitron text-xl sm:text-2xl font-bold text-emerald-300 mt-1.5">
                {active.rulHours}
              </p>
            </div>
          </div>

          {/* Graph + Risk & AI Mitigation Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* PINN Degradation Graph */}
            <div className="lg:col-span-7 p-5 rounded-2xl bg-[#040919]/90 border border-white/10">
              <div className="flex items-center justify-between mb-3">
                <span className="font-mono text-xs text-slate-200 uppercase tracking-wider">
                  PINN Degradation Trajectory (ΔVth)
                </span>
                <span className="font-mono text-[10px] text-cyan-400">
                  DEMO TRACE
                </span>
              </div>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={active.series} margin={{ top: 8, right: 12, left: -8, bottom: 0 }}>
                    <defs>
                      <linearGradient id="previewPinnFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                    <XAxis dataKey="t" stroke="#94a3b8" fontSize={11} />
                    <YAxis domain={[-1.7, 0]} stroke="#94a3b8" fontSize={11} tickFormatter={v => `${v}V`} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(4, 9, 22, 0.94)',
                        borderColor: 'rgba(34, 211, 238, 0.35)',
                        borderRadius: '10px',
                        fontSize: '12px',
                        fontFamily: 'JetBrains Mono, monospace'
                      }}
                    />
                    <ReferenceLine y={-1.5} stroke="#ef4444" strokeDasharray="4 4" />
                    <Area
                      type="monotone"
                      dataKey="dvth"
                      stroke="#22d3ee"
                      strokeWidth={2.4}
                      fill="url(#previewPinnFill)"
                      isAnimationActive={!prefersReducedMotion}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Right Column: Component Risk, AI Recommendation, Health Indicators */}
            <div className="lg:col-span-5 flex flex-col gap-4">
              {/* Component Risk Assessment */}
              <div className="p-4 rounded-2xl bg-[#040919]/90 border border-white/10 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs uppercase tracking-wider text-slate-300">
                    Component Risk Assessment
                  </span>
                  {scenario === 'storm' ? (
                    <AlertTriangle className="w-4 h-4 text-amber-300" />
                  ) : (
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  )}
                </div>
                <div className="space-y-2 text-xs font-mono">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">OBC Gate-Oxide Margin</span>
                    <span className={scenario === 'storm' ? 'text-emerald-300' : 'text-cyan-300'}>
                      {scenario === 'storm' ? 'STABILIZED (DVFS)' : '98.4% NOMINAL'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">PMIC Thermal Ceiling</span>
                    <span className="text-emerald-300">PASS (&le; 55 °C)</span>
                  </div>
                </div>
              </div>

              {/* AI-Generated Mitigation Recommendation */}
              <div className="p-4 rounded-2xl bg-[#040919]/90 border border-cyan-500/25 space-y-2 flex-1">
                <span className="font-mono text-[11px] uppercase tracking-wider text-cyan-300 block">
                  AI Mitigation Recommendation
                </span>
                <p className="font-space text-xs sm:text-sm text-slate-200 leading-relaxed">
                  {active.recommendation}
                </p>
                <span className="font-mono text-[10px] text-violet-300 block pt-1">
                  {active.citation}
                </span>
              </div>

              {/* System Health Indicators */}
              <div className="p-4 rounded-2xl bg-[#040919]/90 border border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                <span className="flex items-center gap-1.5 text-emerald-300">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  INA219 PMIC
                </span>
                <span className="flex items-center gap-1.5 text-emerald-300">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  DS18B20 THERMAL
                </span>
                <span className="flex items-center gap-1.5 text-cyan-300">
                  <span className="w-2 h-2 rounded-full bg-cyan-400" />
                  S-BAND LINK READY
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
