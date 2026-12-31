'use client';

import { useEffect, useRef } from 'react';

const COLORS = ['#ffd36e', '#ff6b5e', '#ff9ecb', '#8fd8ff', '#fff4d6'];

interface Spark { x: number; y: number; vx: number; vy: number; life: number; color: string }

/** Fires for about twelve seconds, then stops so phones do not run hot. */
export default function Fireworks() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);

    let sparks: Spark[] = [];
    let frame = 0;
    let last = performance.now();
    let nextBurst = 0;
    const start = last;

    function burst() {
      const x = w * (0.15 + Math.random() * 0.7);
      const y = h * (0.1 + Math.random() * 0.35);
      const color = COLORS[Math.floor(Math.random() * COLORS.length)];
      for (let i = 0; i < 54; i++) {
        const a = (i / 54) * Math.PI * 2;
        const v = 60 + Math.random() * 130;
        sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, color });
      }
    }

    function tick(now: number) {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (now - start < 12000 && now > nextBurst) {
        burst();
        nextBurst = now + 450 + Math.random() * 500;
      }
      ctx!.clearRect(0, 0, w, h);
      ctx!.lineWidth = 2;
      ctx!.lineCap = 'round';
      sparks = sparks.filter(s => s.life > 0);
      for (const s of sparks) {
        s.vx *= 1 - 1.4 * dt;
        s.vy = s.vy * (1 - 1.4 * dt) + 70 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.life -= dt * 0.65;
        ctx!.globalAlpha = Math.max(s.life, 0);
        ctx!.strokeStyle = s.color;
        ctx!.beginPath();
        ctx!.moveTo(s.x, s.y);
        ctx!.lineTo(s.x - s.vx * 0.06, s.y - s.vy * 0.06);
        ctx!.stroke();
      }
      if (sparks.length > 0 || now - start < 12000) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  return <canvas ref={ref} className="wr-fireworks" aria-hidden />;
}
