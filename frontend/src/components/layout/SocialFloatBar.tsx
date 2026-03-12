// =============================================================================
// PABPS — Barre flottante réseaux sociaux (côté gauche)
// =============================================================================

import type { SiteConfig } from "@/types";

interface SocialFloatBarProps {
  config: SiteConfig | null;
}

type SocialNetwork = {
  label: string;
  href: string;
  bg: string;
  icon: React.ReactNode;
};

export default function SocialFloatBar({ config }: SocialFloatBarProps) {
  const s = config?.settings;

  const networks: SocialNetwork[] = [
    s?.social_facebook && {
      label: "Facebook",
      href: s.social_facebook,
      bg: "#1877F2",
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
        </svg>
      ),
    },
    s?.social_linkedin && {
      label: "LinkedIn",
      href: s.social_linkedin,
      bg: "#0A66C2",
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
        </svg>
      ),
    },
    s?.social_twitter && {
      label: "X",
      href: s.social_twitter,
      bg: "#000000",
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.747l7.73-8.835L1.254 2.25H8.08l4.253 5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      ),
    },
    s?.social_youtube && {
      label: "YouTube",
      href: s.social_youtube,
      bg: "#FF0000",
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
          <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
        </svg>
      ),
    },
  ].filter(Boolean) as SocialNetwork[];

  if (networks.length === 0) {
    return null;
  }

  return (
    <div className="fixed left-0 top-1/2 -translate-y-1/2 z-40 hidden lg:flex flex-col" role="complementary" aria-label="Réseaux sociaux">
      {networks.map((n) => (
        <a
          key={n.label}
          href={n.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`PABPS sur ${n.label}`}
          title={n.label}
          className="group flex items-center overflow-hidden transition-all duration-300 ease-out"
          style={{ height: "44px" }}
        >
          {/* Icône */}
          <div
            className="w-10 h-full flex items-center justify-center text-white flex-shrink-0 transition-all duration-300 group-hover:w-[120px]"
            style={{ backgroundColor: n.bg }}
          >
            <span className="flex-shrink-0">{n.icon}</span>
            <span className="ml-2 text-xs font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 delay-100">
              {n.label}
            </span>
          </div>
        </a>
      ))}
    </div>
  );
}
