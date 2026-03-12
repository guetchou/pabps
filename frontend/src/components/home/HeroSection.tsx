// =============================================================================
// PABPS — Section Héro — Bannière visuelle pure, sans doublon textuel
// =============================================================================

import Image from "next/image";
import Link from "next/link";
import { ChevronDown, Ship, FileText } from "lucide-react";
import type { HomePage } from "@/types";

interface HeroSectionProps {
  data: Pick<
    HomePage,
    | "hero_title"
    | "hero_subtitle"
    | "hero_image"
    | "hero_cta_primary_text"
    | "hero_cta_primary_url"
    | "hero_cta_secondary_text"
    | "hero_cta_secondary_url"
    | "key_figures"
  >;
}

export default function HeroSection({ data }: HeroSectionProps) {
  const heroVideoUrl = process.env.NEXT_PUBLIC_HERO_VIDEO_URL;
  const figures = data.key_figures
    ?.filter((b) => b.type === "figure")
    .map((b) => b.value)
    .slice(0, 4);

  const primaryUrl  = data.hero_cta_primary_url  || "/prestations";
  const primaryText = data.hero_cta_primary_text  || "Nos prestations";
  const secondaryUrl  = data.hero_cta_secondary_url  || "/sites-portuaires";
  const secondaryText = data.hero_cta_secondary_text || "Nos ports";

  return (
    <section
      className="relative min-h-[88vh] flex flex-col overflow-hidden"
      aria-label="Bannière principale"
    >
      {/* ── Image de fond ── */}
      <div className="absolute inset-0">
        {heroVideoUrl && (
          <video
            className="absolute inset-0 h-full w-full object-cover object-center"
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            poster={data.hero_image?.desktop ?? "/images/hero-banner.png"}
          >
            <source src={heroVideoUrl} />
          </video>
        )}
        {!heroVideoUrl && (
          <Image
            src={data.hero_image?.desktop ?? "/images/hero-banner.png"}
            alt="Vue aérienne du Port Autonome de Brazzaville"
            fill
            priority
            className="object-cover object-center"
            sizes="100vw"
            quality={90}
          />
        )}
        {/* Overlay gauche → droite */}
        <div className="absolute inset-0 bg-gradient-to-r from-pabps-navy/80 via-pabps-navy/55 to-pabps-navy/15" />
        {/* Dégradé bas */}
        <div className="absolute bottom-0 inset-x-0 h-48 bg-gradient-to-t from-pabps-navy/90 to-transparent" />
      </div>

      {/* ── Vagues animées ── */}
      <div className="absolute bottom-0 inset-x-0 overflow-hidden pointer-events-none" style={{ height: "120px" }}>
        {/* Vague 1 — teal, lente, fond */}
        <svg
          className="wave wave-1 absolute bottom-0 w-[200%] h-full"
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M0,60 C240,100 480,20 720,60 C960,100 1200,20 1440,60 L1440,120 L0,120 Z"
            fill="rgba(13,148,136,0.18)"
          />
        </svg>

        {/* Vague 2 — blanc, rapide */}
        <svg
          className="wave wave-2 absolute bottom-0 w-[200%] h-full"
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M0,80 C180,40 360,100 540,70 C720,40 900,95 1080,65 C1260,35 1380,85 1440,70 L1440,120 L0,120 Z"
            fill="rgba(255,255,255,0.07)"
          />
        </svg>

        {/* Vague 3 — navy, avant-plan */}
        <svg
          className="wave wave-3 absolute bottom-0 w-[200%] h-full"
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M0,90 C360,50 720,110 1080,75 C1260,60 1380,95 1440,85 L1440,120 L0,120 Z"
            fill="rgba(10,35,66,0.55)"
          />
        </svg>
      </div>

      {/* ── Contenu ── */}
      <div className="relative flex-1 flex items-center">
        <div className="container-site py-24">
          <div className="max-w-xl">

            {/* Pill institutionnel */}
            <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur border border-white/25 rounded-full px-4 py-1.5 mb-8">
              <span className="w-1.5 h-1.5 rounded-full bg-pabps-gold animate-pulse" />
              <span className="text-white/90 text-sm font-medium">
                Port Autonome de Brazzaville et Ports Secondaires
              </span>
            </div>

            {/* Tagline principal (statique, percutant) */}
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-white leading-[1.05] mb-4 tracking-tight">
              Le Cœur{" "}
              <span className="text-pabps-gold">Fluvial</span>
              <br />du Congo
            </h1>

            {/* Sous-accroche courte */}
            <p className="text-white/70 text-lg sm:text-xl leading-relaxed mb-10">
              13 sites portuaires · Fleuve Congo · 1 722 km de voies navigables
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap gap-4">
              <Link
                href={primaryUrl}
                className="inline-flex items-center gap-2 bg-pabps-gold hover:bg-amber-500 text-white font-bold px-7 py-3.5 rounded-xl transition-colors duration-200 shadow-lg text-base"
              >
                <FileText className="w-4 h-4" />
                {primaryText}
              </Link>
              <Link
                href={secondaryUrl}
                className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur border-2 border-white/40 hover:border-white/70 text-white font-bold px-7 py-3.5 rounded-xl transition-all duration-200 text-base"
              >
                <Ship className="w-4 h-4" />
                {secondaryText}
              </Link>
            </div>

          </div>
        </div>
      </div>

      {/* ── Bande chiffres CMS (uniquement si données saisies dans Wagtail) ── */}
      {figures && figures.length > 0 && (
        <div className="relative bg-pabps-navy-950/90 backdrop-blur border-t border-white/10">
          <div className="container-site py-5">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 divide-x divide-white/10">
              {figures.map((fig, i) => (
                <div key={i} className="text-center px-4 first:pl-0 last:pr-0">
                  <div className="text-3xl font-extrabold text-pabps-gold leading-none mb-1">
                    {fig.value}
                    {fig.unit && <span className="text-xl ml-0.5">{fig.unit}</span>}
                  </div>
                  <div className="text-xs text-white/55 uppercase tracking-wide">{fig.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Scroll indicator */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 hidden md:flex flex-col items-center gap-1 text-white/30">
        <span className="text-[10px] uppercase tracking-widest">Défiler</span>
        <ChevronDown className="w-5 h-5 animate-bounce" />
      </div>
    </section>
  );
}
