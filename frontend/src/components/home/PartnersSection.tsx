// =============================================================================
// PABPS — Section Partenaires (accueil) — Bandeau défilant
// =============================================================================

import Image from "next/image";
import type { Partner } from "@/types";
import styles from "./PartnersSection.module.css";

interface PartnersSectionProps {
  partners: Partner[];
}

// Partenaires institutionnels affichés même sans données CMS
const FALLBACK_PARTNERS = [
  "Gouvernement Congo",
  "Ministère des Transports",
  "Port de Pointe-Noire",
  "Union Africaine",
  "CEMAC",
  "Banque Mondiale",
  "AFD",
  "BDEAC",
];

export default function PartnersSection({ partners }: PartnersSectionProps) {
  const hasRealPartners = partners.length > 0;

  return (
    <section
      className="py-10 border-y border-pabps-gray-100 bg-white overflow-hidden"
      aria-label="Nos partenaires"
    >
      <div className="container-site mb-6">
        <p className="text-xs uppercase tracking-[0.18em] font-bold text-pabps-gray-400 text-center">
          Ils nous font confiance
        </p>
      </div>

      {/* Bandeau défilant */}
      <div className="relative">
        {/* Fondu gauche */}
        <div className="absolute left-0 top-0 bottom-0 w-24 z-10 pointer-events-none"
          style={{ background: "linear-gradient(to right, white, transparent)" }} />
        {/* Fondu droite */}
        <div className="absolute right-0 top-0 bottom-0 w-24 z-10 pointer-events-none"
          style={{ background: "linear-gradient(to left, white, transparent)" }} />

        <div className={`flex ${styles.partnersMarquee}`}>
          {/* On duplique le contenu pour le défilement infini */}
          {[0, 1].map((copy) => (
            <div key={copy} className="flex items-center gap-12 flex-shrink-0 px-6" aria-hidden={copy === 1}>
              {hasRealPartners
                ? partners.map((p) => <PartnerLogo key={`${copy}-${p.id}`} partner={p} />)
                : FALLBACK_PARTNERS.map((name) => <FallbackLogo key={`${copy}-${name}`} name={name} />)
              }
            </div>
          ))}
        </div>
      </div>

    </section>
  );
}

function PartnerLogo({ partner }: { partner: Partner }) {
  const inner = partner.logo_url ? (
    <Image
      src={partner.logo_url}
      alt={partner.name}
      width={120}
      height={48}
      className="max-h-12 w-auto object-contain grayscale hover:grayscale-0 transition-all duration-300"
    />
  ) : (
    <FallbackLogo name={partner.name} />
  );

  if (partner.website_url) {
    return (
      <a
        href={partner.website_url}
        target="_blank"
        rel="noopener noreferrer"
        title={partner.name}
        className="flex items-center opacity-60 hover:opacity-100 transition-opacity duration-300 flex-shrink-0"
      >
        {inner}
      </a>
    );
  }

  return (
    <div title={partner.name} className="flex items-center opacity-60 hover:opacity-100 transition-opacity duration-300 flex-shrink-0">
      {inner}
    </div>
  );
}

function FallbackLogo({ name }: { name: string }) {
  return (
    <div className="flex items-center gap-2 flex-shrink-0 opacity-50 hover:opacity-80 transition-opacity">
      <div className="w-1.5 h-1.5 rounded-full bg-pabps-gold" />
      <span className="text-sm font-semibold text-pabps-navy-800 whitespace-nowrap">
        {name}
      </span>
    </div>
  );
}
