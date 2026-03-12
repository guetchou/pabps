// =============================================================================
// PABPS — Nos 3 piliers stratégiques — Design immersif dark
// =============================================================================

import Link from "next/link";
import { ArrowRight, Leaf, Cpu, Network } from "lucide-react";

const PILLARS = [
  {
    title: "Port Vert",
    description:
      "Décarbonation des infrastructures, protection du fleuve Congo et gestion circulaire des opérations portuaires.",
    href: "/engagement-durable",
    icon: <Leaf className="w-6 h-6" />,
    accent: "#10B981",  // emerald
    bg: "from-emerald-900/80 to-emerald-950/90",
    badge: "text-emerald-300 bg-emerald-900/60 border-emerald-700/50",
    cta: "text-emerald-400 hover:text-emerald-300",
  },
  {
    title: "Smart Port",
    description:
      "Digitalisation des procédures, track & trace cargo et pilotage data-driven des flux et de la maintenance prédictive.",
    href: "/transformation-digitale",
    icon: <Cpu className="w-6 h-6" />,
    accent: "#06B6D4",  // cyan
    bg: "from-cyan-900/80 to-cyan-950/90",
    badge: "text-cyan-300 bg-cyan-900/60 border-cyan-700/50",
    cta: "text-cyan-400 hover:text-cyan-300",
  },
  {
    title: "Intégration Régionale",
    description:
      "Connexion logistique entre Brazzaville, les 9 ports secondaires, le CFCO et les corridors de l'hinterland.",
    href: "/hub-multimodal",
    icon: <Network className="w-6 h-6" />,
    accent: "#B8860B",  // gold
    bg: "from-amber-900/70 to-amber-950/90",
    badge: "text-amber-300 bg-amber-900/60 border-amber-700/50",
    cta: "text-amber-400 hover:text-amber-300",
  },
];

export default function HomePillarsSection() {
  return (
    <section
      className="relative overflow-hidden py-20"
      aria-labelledby="home-pillars-title"
      style={{
        background: "linear-gradient(160deg, #071830 0%, #0A2342 50%, #071830 100%)",
      }}
    >
      {/* Texture lumineuse */}
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.03'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}
      />

      <div className="relative container-site">
        {/* En-tête */}
        <div className="text-center mb-12">
          <p className="text-xs uppercase tracking-[0.2em] font-bold text-pabps-gold/70 mb-3">
            Vision stratégique
          </p>
          <h2
            id="home-pillars-title"
            className="text-3xl sm:text-4xl font-extrabold text-white leading-tight"
          >
            Nos 3 piliers
          </h2>
          <p className="text-white/50 mt-3 max-w-xl mx-auto text-base">
            Performance logistique · Sobriété environnementale · Connectivité régionale
          </p>
        </div>

        {/* Cartes piliers */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {PILLARS.map((pillar) => (
            <article
              key={pillar.title}
              className="group relative rounded-2xl overflow-hidden border border-white/10 hover:border-white/25 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl"
              style={{
                background: `linear-gradient(145deg, ${pillar.bg.replace("from-", "").replace("to-", "")})`,
              }}
            >
              {/* Fond dégradé via Tailwind */}
              <div className={`absolute inset-0 bg-gradient-to-br ${pillar.bg}`} />

              {/* Lueur colorée en fond */}
              <div
                className="absolute -top-8 -right-8 w-32 h-32 rounded-full opacity-20 blur-2xl"
                style={{ backgroundColor: pillar.accent }}
              />

              <div className="relative p-7">
                {/* Badge icône */}
                <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-sm font-semibold mb-6 ${pillar.badge}`}>
                  {pillar.icon}
                  {pillar.title}
                </div>

                <p className="text-white/70 text-sm leading-relaxed mb-6">
                  {pillar.description}
                </p>

                <Link
                  href={pillar.href}
                  className={`inline-flex items-center gap-1.5 text-sm font-bold transition-colors ${pillar.cta}`}
                >
                  En savoir plus
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
