import React, { useEffect, useRef, useState } from 'react';

interface ExhaustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  decay: number;
  tone: 'smoke' | 'spark';
}

const MAX_EXHAUST_PARTICLES = 26;
const ROCKET_SIZE = 30;
const ROCKET_TIP_OFFSET_X = 15;
const ROCKET_TIP_OFFSET_Y = 2;
const FLAME_TAIL_DISTANCE = 32;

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
 * Independent, reusable rocket custom cursor for the Mission Aegis landing page.
 * The fire plume is attached directly to the rocket's engine bell and scales dynamically
 * with velocity and click boosts, accompanied by subtle fading smoke/spark wake particles.
 */
export const RocketCursor: React.FC = () => {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [isHoveringInteractive, setIsHoveringInteractive] = useState(false);
  const [isBoosting, setIsBoosting] = useState(false);
  const [isOverEditable, setIsOverEditable] = useState(false);

  const rocketRef = useRef<HTMLDivElement | null>(null);
  const flameRef = useRef<SVGGElement | null>(null);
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
    flameScale: 0.8,
    boosting: false,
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

    const spawnWakeParticle = (
      x: number,
      y: number,
      angleDeg: number,
      speedScale: number,
      tone: ExhaustParticle['tone']
    ) => {
      const s = stateRef.current;
      if (s.particles.length >= MAX_EXHAUST_PARTICLES) {
        s.particles.shift();
      }
      const rad = (angleDeg * Math.PI) / 180;
      const backX = -Math.sin(rad);
      const backY = Math.cos(rad);
      const tailDist = FLAME_TAIL_DISTANCE * Math.max(0.85, s.flameScale * 0.9);
      const originX = x + backX * tailDist;
      const originY = y + backY * tailDist;
      const isSmoke = tone === 'smoke';

      s.particles.push({
        x: originX + (Math.random() - 0.5) * (isSmoke ? 4.2 : 2.6),
        y: originY + (Math.random() - 0.5) * (isSmoke ? 4.2 : 2.6),
        vx: backX * speedScale * (isSmoke ? 0.45 : 0.7) + (Math.random() - 0.5) * 0.55,
        vy: backY * speedScale * (isSmoke ? 0.45 : 0.7) + (Math.random() - 0.5) * 0.55,
        radius: isSmoke ? 2.4 + Math.random() * 1.6 : 1.0 + Math.random() * 0.8,
        alpha: isSmoke ? 0.28 : 0.78,
        decay: isSmoke ? 0.026 : 0.068,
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

      stateRef.current.boosting = true;
      setIsBoosting(true);
      if (boostTimerRef.current !== null) {
        window.clearTimeout(boostTimerRef.current);
      }
      boostTimerRef.current = window.setTimeout(() => {
        stateRef.current.boosting = false;
        setIsBoosting(false);
      }, 220);

      const s = stateRef.current;
      for (let i = 0; i < 5; i++) {
        spawnWakeParticle(
          s.currentX,
          s.currentY,
          s.currentAngle,
          1.2 + Math.random() * 0.8,
          i < 3 ? 'spark' : 'smoke'
        );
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
    const renderLoop = (now: number) => {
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

        // Scale the attached rocket fire plume smoothly with speed & click boost
        const frameSpeed = Math.hypot(s.targetX - s.currentX, s.targetY - s.currentY);
        const targetFlameScale = s.boosting
          ? 1.42
          : frameSpeed > 1.5
          ? Math.min(1.28, 0.88 + frameSpeed * 0.015)
          : 0.72;
        s.flameScale += (targetFlameScale - s.flameScale) * 0.24;

        const flicker = 1 + Math.sin(now * 0.045) * 0.06;
        if (flameRef.current) {
          flameRef.current.style.transform = `scaleY(${(s.flameScale * flicker).toFixed(3)}) scaleX(${(0.95 + (s.flameScale - 0.72) * 0.22).toFixed(3)})`;
        }

        // Emit light smoke & micro-sparks from the tail of the attached flame while moving
        if (s.visible && !s.overEditable && frameSpeed > 1.6) {
          const wakeSpeed = Math.min(1.2, 0.4 + frameSpeed * 0.03);
          if (Math.random() < 0.6) {
            spawnWakeParticle(s.currentX, s.currentY, s.currentAngle, wakeSpeed, 'smoke');
          }
          if (Math.random() < 0.5) {
            spawnWakeParticle(s.currentX, s.currentY, s.currentAngle, wakeSpeed, 'spark');
          }
        }

        if (rocketRef.current) {
          rocketRef.current.style.transform = `translate3d(${(s.currentX - ROCKET_TIP_OFFSET_X).toFixed(2)}px, ${(s.currentY - ROCKET_TIP_OFFSET_Y).toFixed(2)}px, 0) rotate(${s.currentAngle.toFixed(2)}deg)`;
        }
      }

      // Update & draw light smoke / spark wake particles
      if (ctx && canvas) {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

        for (let i = s.particles.length - 1; i >= 0; i--) {
          const p = s.particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.alpha -= p.decay;
          p.radius *= p.tone === 'smoke' ? 1.028 : 0.95;

          if (p.alpha <= 0.02 || p.radius <= 0.2) {
            s.particles.splice(i, 1);
            continue;
          }

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fillStyle =
            p.tone === 'spark'
              ? `rgba(253, 186, 116, ${p.alpha.toFixed(3)})`
              : `rgba(186, 230, 253, ${p.alpha.toFixed(3)})`;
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
      {/* Subtle Wake Smoke & Spark Residue Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-[9998]"
      />

      {/* Bright Rocket Cursor with Attached Dynamic Thruster Fire */}
      <div
        ref={rocketRef}
        aria-hidden="true"
        style={{
          width: `${ROCKET_SIZE}px`,
          height: `${ROCKET_SIZE}px`,
          transformOrigin: `${ROCKET_TIP_OFFSET_X}px ${ROCKET_TIP_OFFSET_Y}px`,
          opacity: visible && !isOverEditable ? 1 : 0
        }}
        className="fixed top-0 left-0 pointer-events-none z-[9999] transition-opacity duration-150 will-change-transform"
      >
        {/* Subtle Holographic Ring when hovering clickable links/buttons */}
        <span
          className={`absolute -inset-2 rounded-full border border-dashed border-cyan-300/85 shadow-[0_0_16px_rgba(34,211,238,0.6)] transition-all duration-200 ${
            isHoveringInteractive ? 'scale-100 opacity-100 aegis-ring-spin' : 'scale-50 opacity-0'
          }`}
        />

        {/* 30px Reference-Inspired Rocket SVG with Attached Fire Plume (Tip at 15, 2) */}
        <svg
          viewBox="0 0 30 30"
          overflow="visible"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ transformOrigin: `${ROCKET_TIP_OFFSET_X}px ${ROCKET_TIP_OFFSET_Y}px` }}
          className={`w-[30px] h-[30px] transition-transform duration-150 ${
            isBoosting
              ? 'scale-110 drop-shadow-[0_0_14px_rgba(251,191,36,0.95)]'
              : 'scale-100 drop-shadow-[0_0_10px_rgba(56,189,248,0.65)]'
          }`}
        >
          <defs>
            <linearGradient id="aegis-nose" x1="12" y1="2" x2="18" y2="9" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ff5a4f" />
              <stop offset="60%" stopColor="#ef4444" />
              <stop offset="100%" stopColor="#b91c1c" />
            </linearGradient>
            <linearGradient id="aegis-body" x1="10.5" y1="7" x2="19.5" y2="21" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="50%" stopColor="#e2e8f0" />
              <stop offset="100%" stopColor="#94a3b8" />
            </linearGradient>
            <linearGradient id="aegis-fin" x1="5" y1="15" x2="11" y2="23" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fb7185" />
              <stop offset="45%" stopColor="#ef4444" />
              <stop offset="100%" stopColor="#991b1b" />
            </linearGradient>
            <radialGradient id="aegis-porthole" cx="40%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#fef9c3" />
              <stop offset="55%" stopColor="#fb923c" />
              <stop offset="100%" stopColor="#ea580c" />
            </radialGradient>
            <linearGradient id="aegis-fire-outer" x1="15" y1="22.4" x2="15" y2="39" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fde047" />
              <stop offset="45%" stopColor="#f97316" />
              <stop offset="85%" stopColor="#ea580c" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#ea580c" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="aegis-fire-inner" x1="15" y1="22.4" x2="15" y2="34.5" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="35%" stopColor="#fef08a" />
              <stop offset="100%" stopColor="#facc15" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Attached Dynamic Fire Jet Directly Under Engine Bell */}
          <g
            ref={flameRef}
            style={{ transformOrigin: '15px 22.5px' }}
          >
            {/* Outer Orange-Gold Flame Envelope */}
            <path
              d="M11.6 22.5C11.4 27.5 12.9 33.4 15 39C17.1 33.4 18.6 27.5 18.4 22.5H11.6Z"
              fill="url(#aegis-fire-outer)"
            />
            {/* Secondary Side Flame Tongues */}
            <path
              d="M12.3 22.5L13.1 32.8L15 28.2L16.9 32.8L17.7 22.5H12.3Z"
              fill="#facc15"
              opacity="0.75"
            />
            {/* White-Hot Inner Thruster Core */}
            <path
              d="M13.3 22.5C13.3 26.2 14.1 30.8 15 34.5C15.9 30.8 16.7 26.2 16.7 22.5H13.3Z"
              fill="url(#aegis-fire-inner)"
            />
          </g>

          {/* Swept Red Side Fins */}
          <path
            d="M11.1 14.2C8.4 16.1 6.2 19.1 5.7 22.4L10.9 20.1V14.2Z"
            fill="url(#aegis-fin)"
            stroke="#fca5a5"
            strokeOpacity="0.65"
            strokeWidth="0.55"
            strokeLinejoin="round"
          />
          <path
            d="M18.9 14.2C21.6 16.1 23.8 19.1 24.3 22.4L19.1 20.1V14.2Z"
            fill="url(#aegis-fin)"
            stroke="#fca5a5"
            strokeOpacity="0.65"
            strokeWidth="0.55"
            strokeLinejoin="round"
          />

          {/* Engine Bell Nozzle */}
          <path
            d="M12.6 20.7H17.4L18.1 22.8H11.9L12.6 20.7Z"
            fill="#334155"
            stroke="#94a3b8"
            strokeWidth="0.55"
          />

          {/* Glossy Cream-Silver Fuselage */}
          <path
            d="M15 2C17.8 5.7 19.2 10.6 19.1 16.2C19.1 18.2 18.4 19.8 17.6 21H12.4C11.6 19.8 10.9 18.2 10.9 16.2C10.8 10.6 12.2 5.7 15 2Z"
            fill="url(#aegis-body)"
            stroke="#ffffff"
            strokeWidth="0.7"
            strokeLinejoin="round"
          />

          {/* Red Nose Cone Overlay (Tip precisely at 15, 2) */}
          <path
            d="M15 2C16.8 4.4 18 7 18.5 8.8H11.5C12 7 13.2 4.4 15 2Z"
            fill="url(#aegis-nose)"
          />

          {/* Subtle Panel Seam & Cyan Specular Highlight */}
          <line x1="11.5" y1="8.8" x2="18.5" y2="8.8" stroke="#1e293b" strokeWidth="0.75" />
          <path d="M16.8 9.6C17.4 12.1 17.6 15.1 17.2 17.8" stroke="#67e8f9" strokeWidth="0.85" strokeLinecap="round" opacity="0.75" />

          {/* Glowing Orange Porthole Window */}
          <circle cx="15" cy="12.9" r="2.3" fill="url(#aegis-porthole)" stroke="#64748b" strokeWidth="0.7" />
          <circle cx="14.3" cy="12.2" r="0.6" fill="#ffffff" opacity="0.85" />

          {/* Center Front Fin */}
          <path
            d="M15 16.6C15.7 18.2 15.8 20.5 15 23.1C14.2 20.5 14.3 18.2 15 16.6Z"
            fill="#cbd5e1"
            stroke="#38bdf8"
            strokeOpacity="0.55"
            strokeWidth="0.5"
          />
        </svg>
      </div>
    </>
  );
};
