import React, { useEffect, useRef, useState } from 'react';

interface ExhaustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  decay: number;
  isBoost: boolean;
  tone: 'cyan' | 'fire' | 'ember';
}

const MAX_EXHAUST_PARTICLES = 34;
const ROCKET_TIP_OFFSET_X = 14;
const ROCKET_TIP_OFFSET_Y = 2;
const THRUSTER_TAIL_DISTANCE = 23;

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(
    target.closest(
      'input, textarea, select, [contenteditable="true"], [contenteditable=""]'
    )
  );
}

function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(
    target.closest(
      'a, button, [role="button"], summary, label[for], [data-interactive="true"]'
    )
  );
}

function shortestAngleDelta(currentDeg: number, targetDeg: number): number {
  return ((targetDeg - currentDeg + 540) % 360) - 180;
}

/**
 * Independent, reusable futuristic spacecraft custom cursor for the Mission Aegis landing page.
 * Uses requestAnimationFrame + a capped-particle canvas trail and pointer-events: none
 * so it never interferes with clicks, scrolling, forms, or Three.js/Framer Motion interactions.
 */
export const RocketCursor: React.FC = () => {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [isHoveringInteractive, setIsHoveringInteractive] = useState(false);
  const [isBoosting, setIsBoosting] = useState(false);
  const [isOverEditable, setIsOverEditable] = useState(false);

  const rocketRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const boostTimerRef = useRef<number | null>(null);

  const stateRef = useRef({
    targetX: -100,
    targetY: -100,
    currentX: -100,
    currentY: -100,
    lastSampleX: -100,
    lastSampleY: -100,
    currentAngle: -32,
    targetAngle: -32,
    initialized: false,
    visible: false,
    overEditable: false,
    particles: [] as ExhaustParticle[]
  });

  // Enable only on fine-pointer non-touch devices and when reduced motion is off
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const evaluate = () => {
      const hasFinePointer = finePointerQuery.matches;
      const prefersReducedMotion = reducedMotionQuery.matches;
      const isTouchOnly = !hasFinePointer && navigator.maxTouchPoints > 0;
      setEnabled(hasFinePointer && !prefersReducedMotion && !isTouchOnly);
    };

    evaluate();
    finePointerQuery.addEventListener('change', evaluate);
    reducedMotionQuery.addEventListener('change', evaluate);

    return () => {
      finePointerQuery.removeEventListener('change', evaluate);
      reducedMotionQuery.removeEventListener('change', evaluate);
    };
  }, []);

  // Toggle scoped cursor-hiding class only while RocketCursor is active & not over editable inputs
  useEffect(() => {
    const active = enabled && visible && !isOverEditable;
    document.documentElement.classList.toggle('aegis-rocket-cursor-active', active);
    return () => {
      document.documentElement.classList.remove('aegis-rocket-cursor-active');
    };
  }, [enabled, visible, isOverEditable]);

  useEffect(() => {
    if (!enabled) return;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d') ?? null;

    const resizeCanvas = () => {
      if (!canvas || !ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas, { passive: true });

    const spawnParticle = (
      x: number,
      y: number,
      angleDeg: number,
      speedScale: number,
      isBoost: boolean,
      tone: ExhaustParticle['tone'] = 'cyan'
    ) => {
      const s = stateRef.current;
      if (s.particles.length >= MAX_EXHAUST_PARTICLES) {
        s.particles.shift();
      }
      const rad = (angleDeg * Math.PI) / 180;
      const backX = -Math.sin(rad);
      const backY = Math.cos(rad);
      const nozzleX = x + backX * THRUSTER_TAIL_DISTANCE;
      const nozzleY = y + backY * THRUSTER_TAIL_DISTANCE;
      const isEmber = tone === 'ember';
      const jitter = (Math.random() - 0.5) * (isBoost ? 1.5 : isEmber ? 1.15 : 0.65);

      s.particles.push({
        x: nozzleX + (Math.random() - 0.5) * (isEmber ? 3.2 : 2.4),
        y: nozzleY + (Math.random() - 0.5) * (isEmber ? 3.2 : 2.4),
        vx: backX * speedScale * (isEmber ? 0.6 : 1) + jitter,
        vy: backY * speedScale * (isEmber ? 0.6 : 1) + jitter,
        radius: isBoost
          ? 2.8 + Math.random() * 1.4
          : isEmber
          ? 1.2 + Math.random() * 1.0
          : 1.8 + Math.random() * 1.2,
        alpha: isBoost ? 0.95 : tone === 'fire' ? 0.85 : isEmber ? 0.8 : 0.78,
        decay: isBoost ? 0.045 : isEmber ? 0.036 : 0.052,
        isBoost,
        tone
      });
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        setEnabled(false);
        return;
      }

      const s = stateRef.current;
      s.targetX = e.clientX;
      s.targetY = e.clientY;

      if (!s.initialized) {
        s.currentX = e.clientX;
        s.currentY = e.clientY;
        s.lastSampleX = e.clientX;
        s.lastSampleY = e.clientY;
        s.initialized = true;
      }

      if (!s.visible) {
        s.visible = true;
        setVisible(true);
      }

      const editable = isEditableTarget(e.target);
      if (editable !== s.overEditable) {
        s.overEditable = editable;
        setIsOverEditable(editable);
      }

      setIsHoveringInteractive(!editable && isInteractiveTarget(e.target));
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      if (isEditableTarget(e.target)) return;

      setIsBoosting(true);
      if (boostTimerRef.current !== null) {
        window.clearTimeout(boostTimerRef.current);
      }
      boostTimerRef.current = window.setTimeout(() => {
        setIsBoosting(false);
      }, 220);

      const s = stateRef.current;
      for (let i = 0; i < 6; i++) {
        const tone: ExhaustParticle['tone'] = i < 2 ? 'fire' : i === 2 ? 'ember' : 'cyan';
        spawnParticle(s.currentX, s.currentY, s.currentAngle, 1.4 + Math.random() * 1.2, true, tone);
      }
    };

    const onMouseLeave = () => {
      stateRef.current.visible = false;
      setVisible(false);
      setIsHoveringInteractive(false);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);

    let rafId = 0;
    const renderLoop = () => {
      const s = stateRef.current;

      if (s.initialized) {
        // Smooth follow interpolation
        s.currentX += (s.targetX - s.currentX) * 0.28;
        s.currentY += (s.targetY - s.currentY) * 0.28;

        const dx = s.targetX - s.lastSampleX;
        const dy = s.targetY - s.lastSampleY;
        const moveDist = Math.hypot(dx, dy);

        if (moveDist > 2.2) {
          s.targetAngle = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
          s.lastSampleX = s.targetX;
          s.lastSampleY = s.targetY;
        }

        // Smooth shortest-path rotation
        s.currentAngle += shortestAngleDelta(s.currentAngle, s.targetAngle) * 0.22;

        // Emit subtle cyan exhaust + warm fire residue only while moving
        const frameSpeed = Math.hypot(s.targetX - s.currentX, s.targetY - s.currentY);
        if (s.visible && !s.overEditable && frameSpeed > 1.4) {
          const speed = Math.min(1.6, 0.45 + frameSpeed * 0.04);
          spawnParticle(s.currentX, s.currentY, s.currentAngle, speed, false, 'cyan');
          if (Math.random() < 0.7) {
            spawnParticle(
              s.currentX,
              s.currentY,
              s.currentAngle,
              speed * 0.8,
              false,
              Math.random() < 0.45 ? 'fire' : 'ember'
            );
          }
        }

        if (rocketRef.current) {
          rocketRef.current.style.transform = `translate3d(${(s.currentX - ROCKET_TIP_OFFSET_X).toFixed(2)}px, ${(s.currentY - ROCKET_TIP_OFFSET_Y).toFixed(2)}px, 0) rotate(${s.currentAngle.toFixed(2)}deg)`;
        }
      }

      // Update & draw capped exhaust + fire residue particles
      if (ctx && canvas) {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

        for (let i = s.particles.length - 1; i >= 0; i--) {
          const p = s.particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.alpha -= p.decay;
          p.radius *= p.tone === 'ember' ? 0.985 : 0.968;

          if (p.alpha <= 0.02 || p.radius <= 0.2) {
            s.particles.splice(i, 1);
            continue;
          }

          if (p.tone === 'fire' || p.tone === 'ember') {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius * 1.9, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(249, 115, 22, ${(p.alpha * 0.28).toFixed(3)})`;
            ctx.fill();
          }

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fillStyle =
            p.tone === 'fire'
              ? `rgba(253, 224, 71, ${p.alpha.toFixed(3)})`
              : p.tone === 'ember'
              ? `rgba(251, 146, 60, ${p.alpha.toFixed(3)})`
              : p.isBoost
              ? `rgba(165, 243, 252, ${p.alpha.toFixed(3)})`
              : `rgba(56, 224, 248, ${p.alpha.toFixed(3)})`;
          ctx.fill();
        }
      }

      rafId = window.requestAnimationFrame(renderLoop);
    };

    rafId = window.requestAnimationFrame(renderLoop);

    return () => {
      window.cancelAnimationFrame(rafId);
      if (boostTimerRef.current !== null) {
        window.clearTimeout(boostTimerRef.current);
      }
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('mouseleave', onMouseLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      {/* Exhaust Particle Trail Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-[9998]"
      />

      {/* Futuristic Spacecraft Cursor */}
      <div
        ref={rocketRef}
        aria-hidden="true"
        style={{
          transformOrigin: `${ROCKET_TIP_OFFSET_X}px ${ROCKET_TIP_OFFSET_Y}px`,
          opacity: visible && !isOverEditable ? 1 : 0
        }}
        className="fixed top-0 left-0 w-[28px] h-[28px] pointer-events-none z-[9999] transition-opacity duration-150 will-change-transform"
      >
        {/* Subtle Holographic Ring when hovering clickable links/buttons */}
        <span
          className={`absolute -inset-2 rounded-full border border-dashed border-cyan-400/80 shadow-[0_0_16px_rgba(34,211,238,0.55)] transition-all duration-200 ${
            isHoveringInteractive ? 'scale-100 opacity-100 aegis-ring-spin' : 'scale-50 opacity-0'
          }`}
        />

        {/* 28px Futuristic Spacecraft SVG (Nose tip precisely at 14, 2) */}
        <svg
          viewBox="0 0 28 28"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ transformOrigin: `${ROCKET_TIP_OFFSET_X}px ${ROCKET_TIP_OFFSET_Y}px` }}
          className={`w-[28px] h-[28px] transition-transform duration-150 ${
            isBoosting
              ? 'scale-110 drop-shadow-[0_0_16px_rgba(125,211,252,0.95)]'
              : 'scale-100 drop-shadow-[0_0_12px_rgba(56,189,248,0.75)]'
          }`}
        >
          <defs>
            <linearGradient id="aegis-hull" x1="14" y1="2" x2="14" y2="23" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="50%" stopColor="#e2e8f0" />
              <stop offset="100%" stopColor="#94a3b8" />
            </linearGradient>
            <linearGradient id="aegis-wing" x1="6" y1="15" x2="22" y2="22" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#cbd5e1" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>
            <linearGradient id="aegis-flame" x1="14" y1="22" x2="14" y2="28" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="35%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#2563eb" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Glowing Thruster Plume with Bright Ignition Core */}
          <path
            d={
              isBoosting
                ? 'M11.4 22.2L14 28L16.6 22.2H11.4Z'
                : 'M12.1 22.2L14 26.6L15.9 22.2H12.1Z'
            }
            fill="url(#aegis-flame)"
            className="opacity-100"
          />
          <path
            d={
              isBoosting
                ? 'M12.8 22.2L14 25.4L15.2 22.2H12.8Z'
                : 'M13.1 22.2L14 24.4L14.9 22.2H13.1Z'
            }
            fill="#fef9c3"
          />

          {/* Swept Delta Stabilizer Wings */}
          <path
            d="M11 13.5L5.2 20.4L10.8 19.6L11 13.5Z"
            fill="url(#aegis-wing)"
            stroke="#67e8f9"
            strokeOpacity="0.7"
            strokeWidth="0.65"
          />
          <path
            d="M17 13.5L22.8 20.4L17.2 19.6L17 13.5Z"
            fill="url(#aegis-wing)"
            stroke="#67e8f9"
            strokeOpacity="0.7"
            strokeWidth="0.65"
          />

          {/* Bright Metallic Silver Main Fuselage (Tip at 14, 2) */}
          <path
            d="M14 2C16.1 5.8 17.3 10.6 17.3 16.5L16.2 22.2H11.8L10.7 16.5C10.7 10.6 11.9 5.8 14 2Z"
            fill="url(#aegis-hull)"
            stroke="#ffffff"
            strokeWidth="0.8"
            strokeLinejoin="round"
          />

          {/* Electric Cyan Sensor Canopy & Spine Accent */}
          <path
            d="M14 6.2C14.9 7.9 15.3 10.1 15.2 12.2H12.8C12.7 10.1 13.1 7.9 14 6.2Z"
            fill="#67e8f9"
          />
          <line x1="14" y1="13.2" x2="14" y2="20.4" stroke="#67e8f9" strokeWidth="1" strokeLinecap="round" />

          {/* Thruster Nozzle Rim */}
          <rect x="12.1" y="21.4" width="3.8" height="1.2" rx="0.5" fill="#1e293b" stroke="#67e8f9" strokeWidth="0.5" />
        </svg>
      </div>
    </>
  );
};
