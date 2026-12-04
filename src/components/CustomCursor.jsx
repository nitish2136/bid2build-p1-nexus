import React, { useEffect, useRef, useState } from 'react';

export default function CustomCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) return;

    setEnabled(true);

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    let isHovering = false;
    let rafId;

    const onMouseMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      const target = e.target;
      isHovering = Boolean(
        target &&
          target.closest('button, a, input, select, textarea, [data-interactive="true"]')
      );
    };

    const animate = () => {
      ringX += (mouseX - ringX) * 0.22;
      ringY += (mouseY - ringY) * 0.22;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX - 3}px, ${mouseY - 3}px, 0)`;
      }
      if (ringRef.current) {
        const scale = isHovering ? 1.45 : 1;
        ringRef.current.style.transform = `translate3d(${ringX - 16}px, ${ringY - 16}px, 0) scale(${scale})`;
        ringRef.current.style.borderColor = isHovering
          ? 'rgba(34, 211, 238, 0.85)'
          : 'rgba(6, 182, 212, 0.45)';
      }

      rafId = requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    rafId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      cancelAnimationFrame(rafId);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {/* Outer NEXUS Reticle Ring */}
      <div
        ref={ringRef}
        className="fixed left-0 top-0 h-8 w-8 rounded-full border border-cyan-500/45 transition-colors duration-150 will-change-transform"
      >
        <span className="absolute -top-0.5 left-1/2 h-1 w-0.5 -translate-x-1/2 bg-cyan-400/80" />
        <span className="absolute -bottom-0.5 left-1/2 h-1 w-0.5 -translate-x-1/2 bg-cyan-400/80" />
        <span className="absolute -left-0.5 top-1/2 h-0.5 w-1 -translate-y-1/2 bg-cyan-400/80" />
        <span className="absolute -right-0.5 top-1/2 h-0.5 w-1 -translate-y-1/2 bg-cyan-400/80" />
      </div>
      {/* Inner Precision Dot */}
      <div
        ref={dotRef}
        className="fixed left-0 top-0 h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_8px_rgba(34,211,238,0.9)] will-change-transform"
      />
    </div>
  );
}