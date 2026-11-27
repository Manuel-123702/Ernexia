'use client';

import { useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

/**
 * Lightweight 3D tilt surface. Tracks the pointer and applies a subtle
 * perspective rotation plus a moving specular highlight, resetting on leave.
 * Disabled automatically for reduced-motion users and touch pointers.
 */
export function TiltCard({
  children,
  className = '',
  intensity = 7,
  glare = true,
}: {
  children: React.ReactNode;
  className?: string;
  intensity?: number;
  glare?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  function handleMove(event: React.PointerEvent<HTMLDivElement>) {
    if (reduce || event.pointerType === 'touch') return;
    const node = ref.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    const rotateY = (px - 0.5) * intensity * 2;
    const rotateX = (0.5 - py) * intensity * 2;
    node.style.transform = `perspective(1100px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(0)`;
    node.style.setProperty('--spot-x', `${(px * 100).toFixed(1)}%`);
    node.style.setProperty('--spot-y', `${(py * 100).toFixed(1)}%`);
  }

  function handleLeave() {
    const node = ref.current;
    if (!node) return;
    node.style.transform = 'perspective(1100px) rotateX(0deg) rotateY(0deg)';
  }

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`tilt-card group relative ${className}`}
    >
      {children}
      {glare ? (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background:
              'radial-gradient(420px circle at var(--spot-x, 50%) var(--spot-y, 0%), rgba(255,255,255,0.14), transparent 45%)',
          }}
        />
      ) : null}
    </div>
  );
}
