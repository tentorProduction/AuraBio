"use client";

import { useEffect, useRef } from "react";
import { createPacer } from "@/lib/pace";

// Meteor shower on a transparent 2D canvas. Sits above the background, below content.
const COUNT = 18; // per 1280x720 of screen
const ANGLE = (152 * Math.PI) / 180; // down and to the left

type Meteor = { x: number; y: number; depth: number; age: number; life: number; wait: number };

export default function Meteors() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dx = Math.cos(ANGLE);
    const dy = Math.sin(ANGLE);
    let width = 0;
    let height = 0;
    let meteors: Meteor[] = [];
    let raf = 0;
    let last = 0;
    const pacer = createPacer();

    const spawn = (wait: number): Meteor => ({
      x: Math.random() * width * 1.3,
      y: Math.random() * height * 0.7 - height * 0.1,
      depth: 0.4 + Math.random() * 0.6,
      age: 0,
      life: 1.8 + Math.random() * 1.4,
      wait,
    });

    const draw = (dt: number) => {
      ctx.clearRect(0, 0, width, height);
      meteors.forEach((m, i) => {
        if (m.wait > 0) {
          m.wait -= dt;
          return;
        }
        m.age += dt;
        const k = m.age / m.life;
        if (k >= 1) {
          meteors[i] = spawn(Math.random() * 4);
          return;
        }
        const travel = m.age * 260 * m.depth;
        const x = m.x + dx * travel;
        const y = m.y + dy * travel;
        const tail = 220 * m.depth * Math.min(1, k * 3);
        const alpha = Math.sin(Math.PI * k) * (0.4 + m.depth * 0.6);
        const gradient = ctx.createLinearGradient(x, y, x - dx * tail, y - dy * tail);
        gradient.addColorStop(0, `rgba(240, 249, 255, ${alpha})`);
        gradient.addColorStop(0.25, `rgba(125, 211, 252, ${alpha * 0.6})`);
        gradient.addColorStop(1, "rgba(125, 211, 252, 0)");
        ctx.strokeStyle = gradient;
        ctx.lineWidth = 3 * m.depth;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - dx * tail, y - dy * tail);
        ctx.stroke();
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.beginPath();
        ctx.arc(x, y, 2.4 * m.depth, 0, Math.PI * 2);
        ctx.fill();
      });
    };

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = Math.max(4, Math.round((COUNT * width * height) / (1280 * 720)));
      meteors = Array.from({ length: count }, () => spawn(Math.random() * 4));
      if (still) {
        meteors.forEach((m) => {
          m.wait = 0;
          m.age = m.life / 2;
        });
        draw(0);
      }
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const pace = pacer(now);
      if (pace === null) return;
      draw(last ? Math.min((now - last) / 1000, 0.1) * pace : 0);
      last = now;
    };

    resize();
    window.addEventListener("resize", resize);
    if (!still) raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="absolute inset-0 h-full w-full" />;
}
