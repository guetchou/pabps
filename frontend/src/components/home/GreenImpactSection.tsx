// =============================================================================
// PABPS — Section Port Vert & Manifeste — Design immersif nature
// =============================================================================

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Leaf, Droplets, Wind, TreePine } from "lucide-react";
import type { HomePage } from "@/types";

interface GreenImpactSectionProps {
  data: Pick<
    HomePage,
    | "impact_title"
    | "impact_text"
    | "impact_cta_text"
    | "impact_cta_url"
    | "manifesto_title"
    | "manifesto_body"
    | "manifesto_image"
  > | null;
}

const FALLBACK_IMPACT_TITLE = "Une logistique au service du vivant";
const FALLBACK_IMPACT_TEXT =
  "Le PABPS s'engage pour une navigation fluviale respectueuse de l'écosystème du Bassin du Congo. Nous transformons nos infrastructures pour réduire notre empreinte carbone.";
const FALLBACK_CTA_TEXT = "Découvrir nos actions vertes";
const FALLBACK_CTA_URL = "/engagement-durable";
const FALLBACK_MANIFESTO_TITLE = "Manifeste : Pour un Horizon Fluvial Durable";

const ACTIONS = [
  { icon: <Wind className="w-5 h-5" />, label: "Infrastructure décarbonée", color: "text-emerald-400" },
  { icon: <Droplets className="w-5 h-5" />, label: "Gestion circulaire", color: "text-cyan-400" },
  { icon: <TreePine className="w-5 h-5" />, label: "Croissance inclusive", color: "text-lime-400" },
];

export default function GreenImpactSection({ data }: GreenImpactSectionProps) {
  const impactTitle   = data?.impact_title    || FALLBACK_IMPACT_TITLE;
  const impactText    = data?.impact_text     || `<p>${FALLBACK_IMPACT_TEXT}</p>`;
  const impactCtaText = data?.impact_cta_text || FALLBACK_CTA_TEXT;
  const impactCtaUrl  = data?.impact_cta_url  || FALLBACK_CTA_URL;
  const manifestoTitle = data?.manifesto_title || FALLBACK_MANIFESTO_TITLE;
  const manifestoBody  = data?.manifesto_body  || "";
  const manifestoImage = data?.manifesto_image;

  return (
    <section aria-labelledby="green-impact-title" className="overflow-hidden">

      {/* ── Partie 1 : Vision Port Vert ── */}
      <div
        className="relative section-py overflow-hidden"
        style={{ background: "linear-gradient(135deg, #052e16 0%, #064e3b 50%, #065f46 100%)" }}
      >
        {/* Motif végétal en fond */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.06]"
          style={{ backgroundImage: "radial-gradient(circle at 20% 50%, #4ade80 0%, transparent 40%), radial-gradient(circle at 80% 50%, #34d399 0%, transparent 40%)" }} />
        <div className="absolute inset-0 pointer-events-none"
          style={{ backgroundImage: "radial-gradient(ellipse at top, rgba(52,211,153,0.08) 0%, transparent 60%)" }} />

        <div className="relative container-site">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">

            {/* Texte */}
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-emerald-300 bg-emerald-300/10 border border-emerald-300/20 px-4 py-2 rounded-full mb-8">
                <Leaf className="w-3.5 h-3.5" />
                Vision Port Vert
              </div>

              <h2
                id="green-impact-title"
                className="text-3xl sm:text-4xl md:text-5xl font-black text-white leading-tight tracking-tight mb-6"
              >
                {impactTitle}
              </h2>

              <div
                className="text-white/65 text-base md:text-lg leading-relaxed mb-8"
                dangerouslySetInnerHTML={{ __html: impactText }}
              />

              {/* 3 piliers */}
              <div className="flex flex-col gap-3 mb-8">
                {ACTIONS.map((a) => (
                  <div key={a.label} className="flex items-center gap-3">
                    <div className={`flex-shrink-0 ${a.color}`}>{a.icon}</div>
                    <span className="text-white/80 font-semibold text-sm">{a.label}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  href={impactCtaUrl}
                  className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-white font-bold px-6 py-3.5 rounded-xl transition-colors shadow-lg shadow-emerald-500/30"
                >
                  {impactCtaText}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/environnement-fleuve"
                  className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold px-6 py-3.5 rounded-xl transition-all backdrop-blur-sm"
                >
                  Port et environnement fluvial
                </Link>
              </div>
            </div>

            {/* Image flottante */}
            <div className="relative h-72 lg:h-[480px] rounded-3xl overflow-hidden shadow-2xl">
              <Image
                src={manifestoImage?.desktop || manifestoImage?.large || manifestoImage?.url || "/images/hero-banner.png"}
                alt="Environnement fluvial du Bassin du Congo"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/60 via-transparent to-transparent" />
              {/* Badge en overlay */}
              <div className="absolute bottom-5 left-5 bg-black/50 backdrop-blur-sm border border-white/20 rounded-2xl px-4 py-3">
                <p className="text-xs text-white/60 uppercase tracking-widest mb-0.5">Bassin du Congo</p>
                <p className="text-white font-bold text-sm">2ème poumon vert de la planète</p>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* ── Partie 2 : Manifeste ── */}
      <div
        className="relative section-py overflow-hidden"
        style={{ background: "linear-gradient(160deg, #071830 0%, #0a2342 100%)" }}
      >
        <div className="absolute inset-0 pointer-events-none"
          style={{ backgroundImage: "radial-gradient(ellipse at 80% 50%, rgba(52,211,153,0.06) 0%, transparent 60%)" }} />

        <div className="relative container-site">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 px-4 py-2 rounded-full mb-8">
              <Leaf className="w-3.5 h-3.5" />
              Manifeste
            </div>

            <h3 className="text-2xl sm:text-3xl md:text-4xl font-black text-white leading-tight mb-8">
              {manifestoTitle}
            </h3>

            {manifestoBody ? (
              <div
                className="text-white/60 text-base leading-relaxed text-left space-y-4 border-l-2 border-emerald-500/40 pl-6"
                dangerouslySetInnerHTML={{ __html: manifestoBody }}
              />
            ) : (
              <div className="text-white/60 text-base leading-relaxed text-left space-y-5 border-l-2 border-emerald-500/40 pl-6">
                <p>Conjurer performance logistique et préservation du Bassin du Congo.</p>
                <p>Au Port Autonome de Brazzaville et Ports Secondaires (PABPS), nous croyons que l&apos;avenir de la connectivité africaine se joue sur l&apos;eau. Mais cette ambition ne peut se construire au détriment de notre patrimoine naturel.</p>
                <p>Parce que le fleuve Congo est notre route, mais aussi notre vie, nous engageons le PABPS dans une transformation historique : celle du <strong className="text-emerald-400">Port Vert</strong>.</p>
                <div className="space-y-3 mt-4">
                  {[
                    { titre: "Infrastructure décarbonée", texte: "Moderniser nos équipements de manutention pour réduire les émissions de CO₂ et favoriser les énergies propres sur nos quais." },
                    { titre: "Gestion circulaire", texte: "Transformer les défis de l'ensablement en opportunités et traiter chaque déchet portuaire pour protéger la pureté de nos eaux." },
                    { titre: "Croissance inclusive", texte: "Faire des ports secondaires des moteurs de développement local respectueux de la biodiversité riveraine." },
                  ].map((item) => (
                    <div key={item.titre} className="bg-white/5 rounded-xl p-4 border border-white/10">
                      <p className="text-emerald-400 font-bold text-sm mb-1">{item.titre}</p>
                      <p className="text-white/55 text-sm">{item.texte}</p>
                    </div>
                  ))}
                </div>
                <p className="text-white/40 italic text-sm mt-4">
                  Le PABPS ne se contente plus de transporter des marchandises ; il transporte une vision responsable pour les générations futures.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

    </section>
  );
}
