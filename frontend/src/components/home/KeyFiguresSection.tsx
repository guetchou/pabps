"use client";
// =============================================================================
// PABPS — Chiffres clés — Design dramatique navy/or
// =============================================================================

import { useEffect, useRef, useState } from "react";
import { Anchor, Ship, Waves, Route } from "lucide-react";
import type { FigureBlock } from "@/types";

interface StaticFig {
  raw: number;
  display: string;
  unit?: string;
  label: string;
  sub: string;
  icon: React.ReactNode;
  accentColor: string;
}

const FIGURES: StaticFig[] = [
  {
    raw: 13,
    display: "13",
    label: "Sites portuaires",
    sub: "Répartis sur tout le territoire",
    icon: <Anchor className="w-7 h-7" />,
    accentColor: "text-pabps-gold",
  },
  {
    raw: 1722,
    display: "1 722",
    unit: " km",
    label: "Voies navigables",
    sub: "Fleuve Congo & affluents",
    icon: <Waves className="w-7 h-7" />,
    accentColor: "text-cyan-300",
  },
  {
    raw: 9,
    display: "9",
    label: "Ports secondaires",
    sub: "Du nord au sud du Congo",
    icon: <Ship className="w-7 h-7" />,
    accentColor: "text-emerald-300",
  },
  {
    raw: 5,
    display: "5",
    label: "Pays desservis",
    sub: "Congo · RDC · CAR · Cameroun · Gabon",
    icon: <Route className="w-7 h-7" />,
    accentColor: "text-amber-300",
  },
];

function useCounter(target: number, duration = 1800, started: boolean) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!started) return;
    let start: number | null = null;
    const step = (ts: number) => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      setCount(Math.floor(eased * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [started, target, duration]);
  return count;
}

function CounterCard({ fig, started }: { fig: StaticFig; started: boolean }) {
  const count = useCounter(fig.raw, 1800, started);
  const formatted = fig.raw >= 1000 ? count.toLocaleString("fr-FR") : String(count);

  return (
    <div className="flex flex-col items-center text-center px-6 py-8 relative">
      {/* Separateur vertical (sauf premier) */}
      <div className="absolute left-0 top-1/4 h-1/2 w-px bg-white/10 hidden lg:block" />

      {/* Icône */}
      <div className={`mb-4 ${fig.accentColor} opacity-80`}>
        {fig.icon}
      </div>

      {/* Valeur */}
      <div className={`text-5xl sm:text-6xl font-black leading-none tabular-nums mb-2 ${fig.accentColor}`}>
        {formatted}
        {fig.unit && <span className="text-4xl font-extrabold">{fig.unit}</span>}
      </div>

      {/* Label */}
      <div className="text-white font-bold text-lg leading-snug mb-1">
        {fig.label}
      </div>

      {/* Sous-texte */}
      <div className="text-white/50 text-sm leading-snug">
        {fig.sub}
      </div>
    </div>
  );
}

interface KeyFiguresSectionProps {
  cmsFigures?: FigureBlock["value"][];
}

export default function KeyFiguresSection({ cmsFigures }: KeyFiguresSectionProps) {
  void cmsFigures;
  const ref = useRef<HTMLElement>(null);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry?.isIntersecting) { setStarted(true); observer.disconnect(); } },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      className="relative overflow-hidden"
      aria-labelledby="figures-section-title"
      style={{
        background: "linear-gradient(135deg, #071830 0%, #0A2342 40%, #0D3567 70%, #0A2342 100%)",
      }}
    >
      {/* Motif de fond */}
      <div
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: `radial-gradient(circle at 20% 50%, #B8860B 0%, transparent 50%),
                            radial-gradient(circle at 80% 20%, #0D9488 0%, transparent 40%)`,
        }}
      />

      {/* Bandeau tricolore Congo */}
      <div className="relative flex">
        <div className="h-1 flex-1 bg-pabps-green-500" />
        <div className="h-1 flex-1 bg-pabps-gold" />
        <div className="h-1 flex-1 bg-pabps-red-500" />
      </div>

      <div className="relative container-site py-16">
        {/* En-tête */}
        <div className="text-center mb-12">
          <p className="text-xs uppercase tracking-[0.2em] font-bold text-pabps-gold/80 mb-3">
            Le PABPS en chiffres
          </p>
          <h2
            id="figures-section-title"
            className="text-3xl sm:text-4xl font-extrabold text-white leading-tight"
          >
            Un réseau fluvial{" "}
            <span className="text-pabps-gold">stratégique</span>
          </h2>
        </div>

        {/* Grille */}
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-x divide-white/10 divide-y lg:divide-y-0 border border-white/10 rounded-2xl overflow-hidden">
          {FIGURES.map((fig) => (
            <CounterCard key={fig.label} fig={fig} started={started} />
          ))}
        </div>
      </div>
    </section>
  );
}
