// =============================================================================
// PABPS — Prestations & Services — Design carte full-color
// =============================================================================

import Link from "next/link";
import { Anchor, Truck, Warehouse, FileCheck, Shield, BarChart3, ArrowRight } from "lucide-react";
import type { ServicePage } from "@/types";

const SERVICE_META: Record<string, {
  icon: React.ReactNode;
  gradient: string;
  badge: string;
  badgeText: string;
}> = {
  manutention: {
    icon: <Anchor className="w-6 h-6" />,
    gradient: "from-pabps-blue-600 to-pabps-blue-800",
    badge: "bg-pabps-blue-100 text-pabps-blue-700",
    badgeText: "Manutention",
  },
  remorquage: {
    icon: <Anchor className="w-6 h-6" />,
    gradient: "from-cyan-500 to-pabps-blue-700",
    badge: "bg-cyan-100 text-cyan-700",
    badgeText: "Remorquage",
  },
  entreposage: {
    icon: <Warehouse className="w-6 h-6" />,
    gradient: "from-emerald-500 to-teal-700",
    badge: "bg-emerald-100 text-emerald-700",
    badgeText: "Entreposage",
  },
  transit: {
    icon: <FileCheck className="w-6 h-6" />,
    gradient: "from-amber-400 to-orange-600",
    badge: "bg-amber-100 text-amber-700",
    badgeText: "Transit",
  },
  securite: {
    icon: <Shield className="w-6 h-6" />,
    gradient: "from-rose-500 to-red-700",
    badge: "bg-rose-100 text-rose-700",
    badgeText: "Sécurité",
  },
  logistique: {
    icon: <Truck className="w-6 h-6" />,
    gradient: "from-violet-500 to-purple-700",
    badge: "bg-violet-100 text-violet-700",
    badgeText: "Logistique",
  },
  autre: {
    icon: <BarChart3 className="w-6 h-6" />,
    gradient: "from-pabps-navy to-pabps-navy-800",
    badge: "bg-pabps-navy-50 text-pabps-navy",
    badgeText: "Services",
  },
};

const DEFAULT_SERVICES: Array<{ key: keyof typeof SERVICE_META; label: string; desc: string }> = [
  { key: "manutention", label: "Manutention portuaire", desc: "Chargement, déchargement et transfert de marchandises sur les quais fluviaux." },
  { key: "remorquage", label: "Remorquage & Pilotage", desc: "Assistance à l'accostage et manœuvre des navires et barges fluviaux." },
  { key: "entreposage", label: "Entreposage", desc: "Stockage sécurisé en entrepôts couverts et en zones de transit." },
  { key: "transit", label: "Transit douanier", desc: "Accompagnement des procédures douanières et gestion documentaire." },
  { key: "securite", label: "Sécurité portuaire", desc: "Surveillance 24h/24, contrôle d'accès et conformité ISPS." },
  { key: "logistique", label: "Logistique intégrée", desc: "Solutions complètes de transport multimodal et gestion des flux." },
];

const FALLBACK_META = SERVICE_META.autre!;

interface ServicesSectionProps {
  services: ServicePage[];
}

export default function ServicesSection({ services }: ServicesSectionProps) {
  const hasData = services && services.length > 0;

  return (
    <section className="section-py bg-white" aria-labelledby="services-section-title">
      <div className="container-site">
        {/* En-tête */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] font-bold text-pabps-teal-600 mb-3">
              Nos prestations
            </p>
            <h2 id="services-section-title" className="text-3xl sm:text-4xl font-extrabold text-pabps-navy-800 leading-tight">
              Services portuaires
            </h2>
            <p className="text-pabps-gray-500 mt-2 max-w-lg text-base">
              Une gamme complète adaptée aux besoins du commerce fluvial régional.
            </p>
          </div>
          <Link
            href="/prestations"
            className="inline-flex items-center gap-2 bg-pabps-navy text-white font-semibold text-sm px-5 py-2.5 rounded-xl hover:bg-pabps-blue-800 transition-colors flex-shrink-0"
          >
            Voir tous les services
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Grille */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {(hasData ? services.slice(0, 6) : DEFAULT_SERVICES).map((svc, idx) => {
            const category = hasData ? (svc as ServicePage).category : (svc as typeof DEFAULT_SERVICES[0]).key;
            const meta = SERVICE_META[category] ?? FALLBACK_META;
            const title = hasData ? (svc as ServicePage).title : (svc as typeof DEFAULT_SERVICES[0]).label;
            const desc = hasData
              ? ((svc as ServicePage).search_description || (svc as ServicePage).intro?.replace(/<[^>]*>/g, "").slice(0, 100))
              : (svc as typeof DEFAULT_SERVICES[0]).desc;
            const href = hasData ? `/prestations/${(svc as ServicePage).slug}` : "/prestations";

            return (
              <Link
                key={hasData ? (svc as ServicePage).id : idx}
                href={href}
                className="group block bg-white rounded-2xl overflow-hidden border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
              >
                {/* Header coloré */}
                <div className={`h-24 bg-gradient-to-br ${meta.gradient} flex items-end p-5 relative overflow-hidden`}>
                  {/* Motif cercle décoratif */}
                  <div className="absolute -right-4 -top-4 w-20 h-20 rounded-full bg-white/10" />
                  <div className="absolute -right-1 -top-1 w-10 h-10 rounded-full bg-white/10" />
                  <div className="w-11 h-11 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center text-white">
                    {meta.icon}
                  </div>
                </div>

                {/* Contenu */}
                <div className="p-5">
                  <h3 className="font-bold text-pabps-navy-800 mb-2 group-hover:text-pabps-blue-700 transition-colors text-base leading-snug">
                    {title}
                  </h3>
                  <p className="text-sm text-pabps-gray-500 leading-relaxed line-clamp-2 mb-4">
                    {desc}
                  </p>
                  <div className="flex items-center gap-1 text-sm font-semibold text-pabps-blue-600 group-hover:gap-2 transition-all">
                    En savoir plus
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
