"use client";

import { useState } from "react";
import { mad } from "./ui";

/** Revenue bars with hover readout. Dependency-free SVG; one series, no legend needed. */
export function RevenueChart({ series }: { series: { date: string; revenue: number; orders: number }[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 720;
  const H = 220;
  const max = Math.max(1, ...series.map((s) => s.revenue));
  const bw = W / series.length;
  const ticks = [0, 0.5, 1].map((f) => Math.round(max * f));
  const h = hover !== null ? series[hover] : null;
  return (
    <figure>
      <div className="mb-3 h-10 text-sm" aria-live="polite">
        {h ? (
          <p>
            <span className="text-ink-500">{new Date(h.date).toLocaleDateString("fr-MA", { day: "numeric", month: "short" })} · </span>
            <strong className="text-forest">{mad(h.revenue)}</strong> <span className="text-ink-500">· {h.orders} commande(s)</span>
          </p>
        ) : (
          <p className="text-ink-500">Survolez une barre pour le détail.</p>
        )}
      </div>
      <svg viewBox={`0 -14 ${W + 60} ${H + 38}`} className="h-auto w-full" role="img" aria-label="Chiffre d'affaires par jour">
        {ticks.map((t) => {
          const y = H - (t / max) * H;
          return (
            <g key={t}>
              <line x1={60} x2={W + 60} y1={y} y2={y} stroke="rgb(20 45 38 / 0.1)" />
              <text x={52} y={y + 4} textAnchor="end" fontSize="10" fill="#6b6a64">{t >= 1000 ? `${Math.round(t / 1000)}k` : t}</text>
            </g>
          );
        })}
        {series.map((s, i) => {
          const bh = (s.revenue / max) * H;
          return (
            <g key={s.date} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
              <rect x={60 + i * bw} y={0} width={bw} height={H} fill="transparent" />
              <rect x={60 + i * bw + bw * 0.18} y={H - bh} width={bw * 0.64} height={Math.max(bh, s.revenue ? 2 : 0)} rx={1.5} fill={hover === i ? "#C49A6C" : "#142D26"} />
            </g>
          );
        })}
        {series.map((s, i) =>
          i % Math.ceil(series.length / 6) === 0 ? (
            <text key={s.date} x={60 + i * bw + bw / 2} y={H + 16} textAnchor="middle" fontSize="10" fill="#6b6a64">
              {new Date(s.date).toLocaleDateString("fr-MA", { day: "numeric", month: "short" })}
            </text>
          ) : null,
        )}
      </svg>
    </figure>
  );
}
