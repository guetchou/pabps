// =============================================================================
// PABPS — Smart Port Fluvial — Design immersif dark
// =============================================================================

import Link from "next/link";
import { ArrowRight, Radar, TrendingUp, Layers, ExternalLink } from "lucide-react";

const PILLARS = [
  {
    icon: <Layers className="w-5 h-5" />,
    label: "Interopérabilité",
    desc: "Connexion de tous les acteurs de la chaîne logistique sur une plateforme unique.",
    color: "from-cyan-400 to-teal-500",
    glow: "rgba(34,211,238,0.25)",
  },
  {
    icon: <TrendingUp className="w-5 h-5" />,
    label: "Data-driven",
    desc: "Chaque décision opérationnelle s'appuie sur la donnée en temps réel.",
    color: "from-blue-400 to-indigo-500",
    glow: "rgba(96,165,250,0.25)",
  },
  {
    icon: <Radar className="w-5 h-5" />,
    label: "Fluidification numérique",
    desc: "Zéro papier, suivi de cargaison instantané, gestion prédictive du fleuve.",
    color: "from-violet-400 to-purple-600",
    glow: "rgba(167,139,250,0.25)",
  },
];

export default function SmartPortSection() {
  return (
    <section
      id="smart-port-fluvial"
      className="relative overflow-hidden"
      aria-labelledby="smart-port-title"
      style={{ background: "linear-gradient(160deg, #040d1a 0%, #071830 45%, #0a2240 100%)" }}
    >
      {/* Lueurs décoratives */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full opacity-10"
          style={{ background: "radial-gradient(circle, rgba(34,211,238,0.6) 0%, transparent 70%)", transform: "translate(30%, -30%)" }} />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full opacity-10"
          style={{ background: "radial-gradient(circle, rgba(96,165,250,0.6) 0%, transparent 70%)", transform: "translate(-30%, 30%)" }} />
      </div>

      {/* Grille réseau */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.04]"
        style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px)", backgroundSize: "60px 60px" }} />

      <div className="relative container-site section-py">

        {/* Citation principale */}
        <div className="max-w-4xl mx-auto text-center mb-16">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-cyan-400 bg-cyan-400/10 border border-cyan-400/20 px-4 py-2 rounded-full mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
            Smart Port Fluvial
          </span>

          <blockquote
            id="smart-port-title"
            className="text-2xl sm:text-3xl md:text-4xl font-black text-white leading-tight tracking-tight mb-6"
          >
            <span className="text-cyan-400">&laquo;</span>{" "}
            En connectant nos ports par le numérique, nous abolissons les distances entre Brazzaville et l&apos;hinterland.{" "}
            <span className="text-white/60">Le PABPS devient une plateforme intelligente où chaque donnée optimise un flux.</span>{" "}
            <span className="text-cyan-400">&raquo;</span>
          </blockquote>
        </div>

        {/* 3 Piliers */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
          {PILLARS.map((p) => (
            <div
              key={p.label}
              className="group relative rounded-2xl border border-white/10 p-6 overflow-hidden transition-all duration-300 hover:border-white/25 hover:-translate-y-1"
              style={{ background: "rgba(255,255,255,0.04)" }}
            >
              {/* Glow au survol */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl"
                style={{ background: `radial-gradient(circle at 50% 0%, ${p.glow} 0%, transparent 70%)` }} />

              <div className={`relative w-10 h-10 rounded-xl bg-gradient-to-br ${p.color} flex items-center justify-center text-white mb-4 shadow-lg`}>
                {p.icon}
              </div>
              <h3 className="relative font-extrabold text-white text-lg mb-2">{p.label}</h3>
              <p className="relative text-sm text-white/50 leading-relaxed">{p.desc}</p>
            </div>
          ))}
        </div>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/transformation-digitale"
            className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 hover:border-white/40 text-white font-bold px-7 py-3.5 rounded-xl transition-all duration-200 backdrop-blur-sm"
          >
            Découvrir le Smart Port
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/portail-pro"
            className="inline-flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-white font-bold px-7 py-3.5 rounded-xl transition-colors duration-200 shadow-lg shadow-cyan-500/25"
          >
            <ExternalLink className="w-4 h-4" />
            Accès Portail Pro
          </Link>
        </div>

      </div>
    </section>
  );
}
