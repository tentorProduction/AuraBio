"use client";

import { useEffect, useState } from "react";

/** Four light CSS effects that share one engine: petals fall, embers rise, stars twinkle, bokeh floats. */
export type DriftKind = "petals" | "embers" | "starfield" | "bokeh";

type Bit = { id: number; x: number; y: number; size: number; time: number; delay: number; sway: number; spin: number };

const SETUP: Record<DriftKind, { most: number; size: [number, number]; time: [number, number] }> = {
  petals: { most: 40, size: [8, 14], time: [9, 16] },
  embers: { most: 60, size: [2, 4], time: [6, 12] },
  starfield: { most: 120, size: [1, 2.6], time: [2.5, 6] },
  bokeh: { most: 18, size: [40, 120], time: [18, 30] },
};

const pick = ([lo, hi]: [number, number]) => lo + Math.random() * (hi - lo);

export function DriftEffect({ kind, intensity = 50, color = "#ffffff" }: { kind: DriftKind; intensity?: number; color?: string }) {
  const [bits, setBits] = useState<Bit[]>([]);

  useEffect(() => {
    const s = SETUP[kind];
    const count = Math.max(4, Math.round((intensity / 100) * s.most));
    const id = setTimeout(() => {
      setBits(Array.from({ length: count }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: pick(s.size),
        time: pick(s.time),
        delay: -Math.random() * s.time[1],
        sway: (Math.random() - 0.5) * 120,
        spin: (Math.random() < 0.5 ? -1 : 1) * (180 + Math.random() * 360),
      })));
    }, 0);
    return () => clearTimeout(id);
  }, [kind, intensity]);

  return (
    <>
      <style>{`
        @keyframes drift-fall { from { transform: translate3d(0,-12vh,0) rotate(0deg); } to { transform: translate3d(var(--sway),112vh,0) rotate(var(--spin)); } }
        @keyframes drift-rise { 0% { transform: translate3d(0,0,0); opacity: 0; } 15% { opacity: 1; } 100% { transform: translate3d(var(--sway),-70vh,0); opacity: 0; } }
        @keyframes drift-twinkle { 0%,100% { opacity: .15; transform: scale(.7); } 50% { opacity: 1; transform: scale(1); } }
        @keyframes drift-float { 0%,100% { transform: translate3d(0,0,0); } 50% { transform: translate3d(calc(var(--sway) * .4),-6vh,0); } }
        @media (prefers-reduced-motion: reduce) { .drift-bit { animation: none !important; } }
      `}</style>
      {bits.map((b) => {
        const vars = { "--sway": `${b.sway}px`, "--spin": `${b.spin}deg` } as React.CSSProperties;
        const timing = `${b.time}s ${b.delay}s infinite`;
        if (kind === "petals") {
          return <span key={b.id} className="drift-bit absolute" style={{ ...vars, left: `${b.x}%`, top: 0, width: b.size, height: b.size * 0.72, background: color, opacity: 0.85, borderRadius: "80% 0 80% 0", animation: `drift-fall ${timing} linear` }} />;
        }
        if (kind === "embers") {
          return <span key={b.id} className="drift-bit absolute rounded-full" style={{ ...vars, left: `${b.x}%`, bottom: "-2%", width: b.size, height: b.size, background: color, boxShadow: `0 0 ${b.size * 3}px ${color}`, animation: `drift-rise ${timing} ease-out` }} />;
        }
        if (kind === "starfield") {
          return <span key={b.id} className="drift-bit absolute rounded-full" style={{ left: `${b.x}%`, top: `${b.y}%`, width: b.size, height: b.size, background: color, animation: `drift-twinkle ${timing} ease-in-out` }} />;
        }
        return <span key={b.id} className="drift-bit absolute rounded-full" style={{ ...vars, left: `${b.x}%`, top: `${b.y}%`, width: b.size, height: b.size, background: `radial-gradient(circle, ${color} 0%, transparent 70%)`, opacity: 0.22, animation: `drift-float ${timing} ease-in-out` }} />;
      })}
    </>
  );
}
