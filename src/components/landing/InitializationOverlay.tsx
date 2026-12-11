import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { AegisLogo } from './AegisLogo';

interface InitializationOverlayProps {
  onComplete: () => void;
}

const BOOT_STEPS = [
  'INITIALIZING AEGIS ORBITAL KERNEL',
  'CALIBRATING PINN PHYSICS RESIDUALS',
  'SYNCING NOAA GOES PROTON TELEMETRY',
  'PROTECTIVE SHIELD & TELEMETRY ONLINE'
];

export const InitializationOverlay: React.FC<InitializationOverlayProps> = ({ onComplete }) => {
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.sessionStorage.getItem('aegis_boot_seen') !== '1';
    } catch {
      return false;
    }
  });
  const [stepIndex, setStepIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!visible || prefersReducedMotion) {
      if (visible && prefersReducedMotion) {
        try {
          window.sessionStorage.setItem('aegis_boot_seen', '1');
        } catch {}
        setVisible(false);
      }
      onComplete();
      return;
    }

    const start = performance.now();
    const totalMs = 1250;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / totalMs) * 100));
      setProgress(pct);
      setStepIndex(Math.min(BOOT_STEPS.length - 1, Math.floor((pct / 100) * BOOT_STEPS.length)));

      if (elapsed < totalMs) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        try {
          window.sessionStorage.setItem('aegis_boot_seen', '1');
        } catch {}
        window.setTimeout(() => {
          setVisible(false);
          onComplete();
        }, 160);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [visible, prefersReducedMotion, onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45, ease: 'easeOut' } }}
          className="fixed inset-0 z-[100] bg-[#02040a] flex flex-col items-center justify-center px-6"
          aria-live="polite"
        >
          {/* Subtle orbital reticle */}
          <div className="relative flex items-center justify-center mb-8">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
              className="w-28 h-28 rounded-full border border-cyan-500/25 border-t-cyan-400/90"
            />
            <motion.div
              animate={{ rotate: -360 }}
              transition={{ duration: 9, repeat: Infinity, ease: 'linear' }}
              className="absolute w-22 h-22 rounded-full border border-violet-500/25 border-b-violet-400/80"
            />
            <AegisLogo className="w-12 h-12 absolute" />
          </div>

          <div className="w-full max-w-xs space-y-3 text-center">
            <p className="font-orbitron text-xs tracking-[0.28em] text-cyan-300 uppercase">
              MISSION AEGIS
            </p>
            <div className="h-1 w-full rounded-full bg-slate-900 overflow-hidden border border-slate-800">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500 transition-[width] duration-75"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
              <span className="truncate">{BOOT_STEPS[stepIndex]}</span>
              <span className="text-cyan-300 shrink-0 ml-2">{progress}%</span>
            </div>
            <button
              type="button"
              onClick={() => {
                try {
                  window.sessionStorage.setItem('aegis_boot_seen', '1');
                } catch {}
                setVisible(false);
                onComplete();
              }}
              className="text-[10px] font-mono text-slate-500 hover:text-slate-300 transition-colors pt-1 cursor-pointer"
            >
              SKIP SEQUENCE
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
