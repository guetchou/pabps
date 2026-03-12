// =============================================================================
// PABPS — Section Introduction — Design moderne avec accent teal
// =============================================================================

import Link from "next/link";
import { ArrowRight, Anchor, Globe, TrendingUp } from "lucide-react";

interface IntroSectionProps {
  title?: string;
  text?: string;
}

const FEATURES = [
  {
    icon: <Anchor className="w-5 h-5" />,
    title: "Infrastructure stratégique",
    desc: "Gestion et exploitation des ports fluviaux de la République du Congo.",
    accent: "#1565C0",
    bg: "bg-pabps-blue-600",
    light: "bg-pabps-blue-50 text-pabps-blue-700",
  },
  {
    icon: <Globe className="w-5 h-5" />,
    title: "Pivot logistique régional",
    desc: "Lien vital entre Brazzaville et les ports secondaires nationaux et régionaux.",
    accent: "#0D9488",
    bg: "bg-teal-600",
    light: "bg-teal-50 text-teal-700",
  },
  {
    icon: <TrendingUp className="w-5 h-5" />,
    title: "Développement continu",
    desc: "Modernisation des équipements, digitalisation des procédures et investissements structurants.",
    accent: "#B8860B",
    bg: "bg-amber-500",
    light: "bg-amber-50 text-amber-700",
  },
];

export default function IntroSection({ title, text }: IntroSectionProps) {
  return (
    <section className="section-py bg-white" aria-labelledby="intro-title">
      <div className="container-site">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

          {/* ── Texte ── */}
          <div>
            {/* Pill */}
            <div className="inline-flex items-center gap-2 bg-teal-50 text-teal-700 border border-teal-200 text-xs font-bold uppercase tracking-[0.15em] px-4 py-1.5 rounded-full mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-pulse" />
              Port Autonome de Brazzaville
            </div>

            <h2 id="intro-title" className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-pabps-navy-800 leading-[1.1] mb-6 tracking-tight">
              {title || (
                <>Le cœur logistique<br />
                <span className="text-pabps-blue-700">de l&apos;Afrique centrale</span></>
              )}
            </h2>

            {text ? (
              <div
                className="prose-institutional text-pabps-gray-600 leading-relaxed"
                dangerouslySetInnerHTML={{ __html: text }}
              />
            ) : (
              <p className="text-pabps-gray-600 leading-relaxed text-base mb-8">
                Établissement public à caractère industriel et commercial (EPIC) de la République du Congo,
                le PABPS est au cœur du système logistique national et
                régional. Garant de la fluidité du commerce fluvial, il
                assure la gestion, l&apos;exploitation et le développement des
                infrastructures portuaires sur le fleuve Congo et ses affluents.
              </p>
            )}

            <div className="flex flex-wrap gap-3 mt-8">
              <Link
                href="/le-pabps"
                className="inline-flex items-center gap-2 bg-pabps-navy text-white font-bold px-6 py-3 rounded-xl hover:bg-pabps-blue-800 transition-colors duration-200 shadow-sm"
              >
                Découvrir le PABPS
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/sites-portuaires"
                className="inline-flex items-center gap-2 border-2 border-pabps-gray-200 text-pabps-navy font-bold px-6 py-3 rounded-xl hover:border-pabps-navy transition-colors duration-200"
              >
                Nos 13 ports
              </Link>
            </div>
          </div>

          {/* ── Atouts ── */}
          <div className="grid grid-cols-1 gap-4">
            {FEATURES.map((item) => (
              <div
                key={item.title}
                className="flex gap-4 p-5 rounded-2xl border border-pabps-gray-100 bg-white hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 group"
              >
                {/* Icône avec accent coloré */}
                <div className={`w-12 h-12 rounded-xl ${item.light} flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-200`}>
                  {item.icon}
                </div>
                <div>
                  <h3 className="font-bold text-pabps-navy-800 mb-1 leading-snug">{item.title}</h3>
                  <p className="text-sm text-pabps-gray-500 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
