// =============================================================================
// PABPS — Section Réseaux Sociaux (accueil)
// =============================================================================

import type { SiteConfig } from "@/types";

interface SocialSectionProps {
  config: SiteConfig | null;
}

type Network = {
  label: string;
  handle: string;
  href: string;
  bg: string;
  hoverBg: string;
  description: string;
  icon: React.ReactNode;
};

export default function SocialSection({ config }: SocialSectionProps) {
  const s = config?.settings;

  const networks: Network[] = [
    {
      label: "Facebook",
      handle: s?.social_facebook ? "PABPS Congo" : "À venir",
      href: s?.social_facebook ?? "#",
      bg: "#1877F2",
      hoverBg: "#1565D8",
      description: "Actualités et annonces officielles",
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
        </svg>
      ),
    },
    {
      label: "LinkedIn",
      handle: s?.social_linkedin ? "Port Autonome Brazzaville" : "À venir",
      href: s?.social_linkedin ?? "#",
      bg: "#0A66C2",
      hoverBg: "#0959AB",
      description: "Recrutements et partenariats",
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8">
          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
        </svg>
      ),
    },
    {
      label: "X / Twitter",
      handle: s?.social_twitter ? "@PABPS_Congo" : "À venir",
      href: s?.social_twitter ?? "#",
      bg: "#000000",
      hoverBg: "#111111",
      description: "Infos trafic et alertes en temps réel",
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.747l7.73-8.835L1.254 2.25H8.08l4.253 5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      ),
    },
    {
      label: "YouTube",
      handle: s?.social_youtube ? "PABPS TV" : "À venir",
      href: s?.social_youtube ?? "#",
      bg: "#FF0000",
      hoverBg: "#E00000",
      description: "Événements et reportages portuaires",
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8">
          <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
        </svg>
      ),
    },
  ];

  return (
    <section
      className="section-py"
      aria-labelledby="social-section-title"
      style={{ background: "linear-gradient(135deg, #0A2342 0%, #0D3567 60%, #163E78 100%)" }}
    >
      <div className="container-site">

        {/* En-tête */}
        <div className="text-center mb-12">
          <p className="text-xs uppercase tracking-[0.18em] font-bold text-pabps-gold mb-3">
            Communauté
          </p>
          <h2
            id="social-section-title"
            className="text-3xl sm:text-4xl font-extrabold text-white leading-tight"
          >
            Suivez-nous
          </h2>
          <p className="text-white/55 mt-3 text-base max-w-lg mx-auto">
            Restez connecté aux actualités du Port Autonome de Brazzaville sur nos réseaux officiels.
          </p>
        </div>

        {/* Grille des réseaux */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {networks.map((n) => (
            <a
              key={n.label}
              href={n.href}
              target={n.href === "#" ? undefined : "_blank"}
              rel="noopener noreferrer"
              aria-label={`Suivre le PABPS sur ${n.label}`}
              className="group relative flex flex-col items-center text-center p-6 sm:p-8 rounded-2xl text-white transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl overflow-hidden"
              style={{ backgroundColor: n.bg }}
            >
              {/* Cercle décoratif en fond */}
              <div
                className="absolute -top-6 -right-6 w-24 h-24 rounded-full opacity-10 group-hover:opacity-20 transition-opacity"
                style={{ backgroundColor: "white" }}
              />
              <div
                className="absolute -bottom-4 -left-4 w-16 h-16 rounded-full opacity-10"
                style={{ backgroundColor: "white" }}
              />

              <div className="relative mb-4 opacity-90 group-hover:opacity-100 group-hover:scale-110 transition-all duration-300">
                {n.icon}
              </div>

              <span className="relative font-extrabold text-lg leading-tight block">
                {n.label}
              </span>
              <span className="relative text-white/70 text-xs mt-1 font-medium">
                {n.handle}
              </span>
              <span className="relative text-white/50 text-xs mt-2 leading-snug hidden sm:block">
                {n.description}
              </span>
            </a>
          ))}
        </div>

      </div>
    </section>
  );
}
