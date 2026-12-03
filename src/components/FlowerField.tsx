"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/gsap";
import { useIntro } from "./IntroProvider";

/**
 * A sparse layer of watercolour petals and sprigs drifting behind the page content.
 * Sprites come from one atlas (public/images/petals.webp, cut from Seban's petal sheet).
 * Pieces are kept far apart, lean away from the pointer, and shift a little with
 * pointer and scroll for depth. Off for reduced motion; paused when the tab is hidden.
 */

// [x, y, w, h] of each piece in the atlas
const ATLAS: [number, number, number, number][] = [
  [0, 0, 45, 57], [47, 0, 60, 95], [109, 0, 66, 62], [177, 0, 50, 52], [229, 0, 77, 103],
  [308, 0, 61, 113], [371, 0, 61, 60], [0, 115, 80, 74], [82, 115, 44, 58], [128, 115, 63, 54],
  [193, 115, 47, 45], [242, 115, 62, 74], [306, 115, 57, 52], [365, 115, 68, 86], [435, 115, 49, 37],
  [0, 203, 71, 102], [73, 203, 62, 95], [137, 203, 66, 85], [205, 203, 73, 137], [280, 203, 41, 43],
  [323, 203, 49, 52], [374, 203, 59, 78], [435, 203, 59, 58], [0, 342, 51, 50], [53, 342, 48, 43],
];

type P = {
  x: number; y: number; z: number; // z = depth 0.55..1
  vx: number; vy: number;
  rot: number; spin: number;
  flip: number; flipSpeed: number; tumble: boolean;
  sway: number; swaySpeed: number;
  ox: number; oy: number;
  alpha: number; scale: number;
  s: number; // atlas index
};

export default function FlowerField() {
  const { opened } = useIntro();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!opened || prefersReducedMotion()) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const atlas = new Image();
    atlas.src = "/images/petals.webp";

    let w = 0, h = 0, minGap = 200;
    const parts: P[] = [];
    const pointer = { x: -9999, y: -9999, nx: 0, ny: 0, active: false };
    const par = { x: 0, y: 0 };
    let lastScroll = window.scrollY;
    let raf = 0;
    let last = performance.now();
    let stopped = false;

    const rand = (a: number, b: number) => a + Math.random() * (b - a);

    // Pick the candidate position farthest from every other piece, so they stay well spread out.
    const place = (yMin: number, yMax: number, self?: P) => {
      let best = { x: rand(0, w), y: rand(yMin, yMax) };
      let bestD = -1;
      for (let t = 0; t < 16; t++) {
        const c = { x: rand(20, w - 20), y: rand(yMin, yMax) };
        let d = Infinity;
        for (const o of parts) {
          if (o === self) continue;
          d = Math.min(d, Math.hypot(o.x - c.x, o.y - c.y));
        }
        if (d > bestD) { bestD = d; best = c; }
        if (d > minGap * 1.4) break;
      }
      return best;
    };

    const make = (yMin: number, yMax: number, self?: P): P => {
      const s = Math.floor(Math.random() * ATLAS.length);
      const [, , sw, sh] = ATLAS[s];
      const z = rand(0.55, 1);
      const { x, y } = place(yMin, yMax, self);
      return {
        x, y, z, s,
        vx: rand(-4, 7) * z,
        vy: rand(9, 18) * z,
        rot: rand(-0.6, 0.6),
        spin: rand(-0.25, 0.25) || 0.1,
        flip: rand(0, Math.PI * 2),
        flipSpeed: rand(0.4, 1.0),
        tumble: sh / sw < 1.3, // loose petals tumble; stemmed sprigs only sway
        sway: rand(0, Math.PI * 2),
        swaySpeed: rand(0.25, 0.6),
        ox: 0, oy: 0,
        alpha: rand(0.55, 0.85) * (0.6 + z * 0.4),
        scale: (w < 640 ? 0.6 : 0.8) * (0.7 + z * 0.4),
      };
    };

    const w0 = () => window.innerWidth;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, w0() < 768 ? 1.5 : 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = w < 640 ? 6 : w < 1024 ? 9 : 13;
      minGap = Math.sqrt((w * h) / target) * 0.75;
      while (parts.length < target) parts.push(make(0, h));
      parts.length = target;
    };

    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.nx = (e.clientX / w) * 2 - 1;
      pointer.ny = (e.clientY / h) * 2 - 1;
      pointer.active = true;
    };
    const onLeave = () => {
      pointer.active = false;
      pointer.x = pointer.y = -9999;
    };

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const sy = window.scrollY;
      const dScroll = sy - lastScroll;
      lastScroll = sy;

      const tx = pointer.active ? -pointer.nx * 16 : 0;
      const ty = pointer.active ? -pointer.ny * 10 : 0;
      par.x += (tx - par.x) * Math.min(1, dt * 2.5);
      par.y += (ty - par.y) * Math.min(1, dt * 2.5);

      ctx.clearRect(0, 0, w, h);
      const R = 140;

      for (const p of parts) {
        p.sway += p.swaySpeed * dt;
        p.flip += p.flipSpeed * dt;
        p.rot += p.spin * dt * (p.tumble ? 1 : 0.3);
        p.x += (p.vx + Math.sin(p.sway) * 12 * p.z) * dt;
        p.y += p.vy * dt - dScroll * 0.1 * p.z;

        const px = p.x + p.ox + par.x * p.z;
        const py = p.y + p.oy + par.y * p.z;
        const dx = px - pointer.x;
        const dy = py - pointer.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < R * R && d2 > 0.01) {
          const d = Math.sqrt(d2);
          const f = (1 - d / R) * 130 * dt;
          p.ox += (dx / d) * f;
          p.oy += (dy / d) * f;
        }
        p.ox *= 1 - Math.min(1, dt * 1.4);
        p.oy *= 1 - Math.min(1, dt * 1.4);

        if (p.y < -160) Object.assign(p, make(h + 20, h + 80, p));
        else if (p.y > h + 80 || p.x < -100 || p.x > w + 100) Object.assign(p, make(-120, -40, p));

        const [ax, ay, aw, ah] = ATLAS[p.s];
        const dw = aw * p.scale;
        const dh = ah * p.scale;
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(px, py);
        ctx.rotate(p.rot + (p.tumble ? 0 : Math.sin(p.sway) * 0.12));
        if (p.tumble) ctx.scale(0.35 + 0.65 * Math.abs(Math.cos(p.flip)), 1);
        ctx.drawImage(atlas, ax, ay, aw, ah, -dw / 2, -dh / 2, dw, dh);
        ctx.restore();
      }

      raf = requestAnimationFrame(tick);
    };

    const start = () => {
      if (stopped) return;
      cancelAnimationFrame(raf);
      last = performance.now();
      lastScroll = window.scrollY;
      raf = requestAnimationFrame(tick);
    };
    const onVis = () => (document.hidden ? cancelAnimationFrame(raf) : start());

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);
    document.addEventListener("visibilitychange", onVis);
    atlas.decode().then(() => {
      start();
      canvas.style.opacity = "1";
    }, () => {});

    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [opened]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 opacity-0 transition-opacity duration-[2500ms]"
    />
  );
}
