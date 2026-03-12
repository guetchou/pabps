// =============================================================================
// PABPS — Sites Portuaires — Design institutionnel moderne
// =============================================================================

import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getIndexPage, getPortSites } from "@/lib/api";
import StreamFieldRenderer from "@/components/cms/StreamFieldRenderer";
import PageHeader from "@/components/layout/PageHeader";
import PortsInteractiveMap from "@/components/port/PortsInteractiveMap";
import StatsSummary from "@/components/port/StatsSummary";
import { MapPin, Anchor, Ship, ArrowRight } from "lucide-react";
import type { PortSiteListItem } from "@/types";
import { stripHtml } from "@/lib/utils";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const page = await getIndexPage("sites-portuaires");
  if (!page) {
    return {
      title: "Sites portuaires",
      description:
        "Decouvrez les sites portuaires geres par le PABPS en Republique du Congo.",
    };
  }

  return {
    title: page.title,
    description: page.search_description || stripHtml(page.intro) || undefined,
  };
}

const PORT_TYPE_LABEL: Record<string, string> = {
  fluvial:    "Port fluvial",
  secondaire: "Port secondaire",
  terminal:   "Terminal",
};

function isBrazzavilleSite(site: PortSiteListItem): boolean {
  return site.location?.trim().toLowerCase() === "brazzaville";
}

export default async function SitesPortuairesPage() {
  const [page, sites] = await Promise.all([
    getIndexPage("sites-portuaires"),
    getPortSites(),
  ]);
  if (!page) notFound();

  const brazzaville = sites?.filter(isBrazzavilleSite) ?? [];
  const secondaires  = sites?.filter((site) => !isBrazzavilleSite(site)) ?? [];

  return (
    <>
      <PageHeader
        title={page.title}
        subtitle={stripHtml(page.intro) || undefined}
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          { label: page.title, href: "/sites-portuaires" },
        ]}
      />

      <StatsSummary summary={page.stats_summary} />

      {(!sites || sites.length === 0) ? (
        <p className="text-pabps-gray-500 text-center py-20">
          Aucun site portuaire disponible pour le moment.
        </p>
      ) : (
        <div className="bg-slate-50">

          {/* ── Carte interactive ── */}
          <div className="container-site pt-12 pb-8">
            <PortsInteractiveMap sites={sites as PortSiteListItem[]} />
          </div>

          {/* ── Ports de Brazzaville ── */}
          {brazzaville.length > 0 && (
            <div className="container-site pb-16">
              <SectionLabel icon={<Anchor className="w-4 h-4" />} label="Ports de Brazzaville" count={brazzaville.length} />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {brazzaville.map((site) => (
                  <PortCard key={site.slug} site={site} typeLabel={PORT_TYPE_LABEL[site.port_type] ?? "Port"} featured />
                ))}
              </div>
            </div>
          )}

          {/* ── Ports secondaires ── */}
          {secondaires.length > 0 && (
            <div className="py-16" style={{ background: "linear-gradient(180deg,#F1F5F9 0%,#E2E8F0 100%)" }}>
              <div className="container-site">
                <SectionLabel icon={<Ship className="w-4 h-4" />} label="Ports secondaires" count={secondaires.length} />
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {secondaires.map((site) => (
                    <PortCard key={site.slug} site={site} typeLabel={PORT_TYPE_LABEL[site.port_type] ?? "Port"} />
                  ))}
                </div>
              </div>
            </div>
          )}

          {page.body && page.body.length > 0 && (
            <div className="container-site py-14">
              <StreamFieldRenderer blocks={page.body} />
            </div>
          )}
        </div>
      )}
    </>
  );
}

function SectionLabel({ icon, label, count }: { icon: React.ReactNode; label: string; count: number }) {
  return (
    <div className="flex items-center gap-3 mb-8">
      <div className="w-8 h-8 rounded-lg bg-pabps-navy flex items-center justify-center text-pabps-gold flex-shrink-0">
        {icon}
      </div>
      <h2 className="text-xl font-extrabold text-slate-900">{label}</h2>
      <span className="ml-auto text-xs font-bold text-slate-400 bg-slate-200 px-2.5 py-1 rounded-full">
        {count} site{count > 1 ? "s" : ""}
      </span>
    </div>
  );
}

function PortCard({ site, typeLabel, featured = false }: { site: PortSiteListItem; typeLabel: string; featured?: boolean }) {
  return (
    <Link
      href={`/sites-portuaires/${site.slug}`}
      className="group relative flex flex-col overflow-hidden rounded-2xl bg-white border border-slate-200 hover:border-slate-300 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
    >
      {/* Image */}
      <div className={`relative ${featured ? "h-48" : "h-44"} overflow-hidden bg-pabps-navy`}>
        {site.cover_image?.url ? (
          <Image
            src={site.cover_image.url}
            alt={site.cover_image.alt ?? site.title}
            fill
            sizes="(max-width:640px) 100vw,(max-width:1024px) 50vw,25vw"
            className="object-cover group-hover:scale-105 transition-transform duration-700"
          />
        ) : (
          <div className="absolute inset-0" style={{ background: "linear-gradient(135deg,#0A2342 0%,#1565C0 100%)" }}>
            <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle at 70% 30%,rgba(184,134,11,0.5) 0%,transparent 50%)" }} />
            <Anchor className="absolute bottom-4 right-4 w-10 h-10 text-white/20" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/5 to-transparent" />
        <div className="absolute top-3 left-3">
          <span className="text-xs font-bold text-white bg-black/50 backdrop-blur-sm border border-white/15 px-2.5 py-1 rounded-full">
            {typeLabel}
          </span>
        </div>
      </div>

      {/* Contenu */}
      <div className="flex flex-col flex-1 p-4 gap-2">
        <h3 className="font-bold text-slate-900 group-hover:text-pabps-blue-700 transition-colors leading-snug text-[0.95rem]">
          {site.title}
        </h3>
        {site.location && (
          <p className="flex items-center gap-1.5 text-xs text-slate-500">
            <MapPin className="w-3.5 h-3.5 text-pabps-gold flex-shrink-0" />
            {site.location}
          </p>
        )}
        {site.intro_excerpt && (
          <p className="text-xs text-slate-400 leading-relaxed line-clamp-2 mt-0.5">{site.intro_excerpt}</p>
        )}
        <div className="mt-auto pt-3 flex items-center justify-between border-t border-slate-100">
          <span className="text-xs font-bold text-pabps-navy group-hover:text-pabps-blue-700 transition-colors">
            Fiche technique
          </span>
          <span className="w-6 h-6 rounded-full bg-slate-100 group-hover:bg-pabps-navy flex items-center justify-center transition-colors">
            <ArrowRight className="w-3 h-3 text-slate-500 group-hover:text-white transition-colors" />
          </span>
        </div>
      </div>
    </Link>
  );
}
