// =============================================================================
// PABPS — Fiche Site Portuaire — Design immersif
// =============================================================================

import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPortSite, getPortSites } from "@/lib/api";
import StreamFieldRenderer from "@/components/cms/StreamFieldRenderer";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import {
  MapPin, Phone, Mail, Anchor, ArrowLeft, ArrowRight,
  Compass, CheckCircle2, User,
} from "lucide-react";

export const revalidate = 3600;

interface Props { params: { slug: string } }

export async function generateStaticParams() {
  const sites = await getPortSites();
  return (sites ?? []).map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const site = await getPortSite(params.slug);
  if (!site) return { title: "Site portuaire" };
  return {
    title: `${site.title} — Sites portuaires`,
    description: site.search_description || site.intro || undefined,
  };
}

const PORT_TYPE_LABEL: Record<string, string> = {
  fluvial:    "Port fluvial",
  secondaire: "Port secondaire",
  terminal:   "Terminal",
};

export default async function PortSiteDetailPage({ params }: Props) {
  const site = await getPortSite(params.slug);
  if (!site) notFound();

  const typeLabel = PORT_TYPE_LABEL[site.port_type] ?? "Port";

  return (
    <>
      {/* ── Hero image pleine largeur ── */}
      <div className="relative h-[380px] md:h-[480px] w-full overflow-hidden bg-pabps-navy">
        {site.cover_image ? (
          <Image
            src={site.cover_image.large || site.cover_image.desktop || site.cover_image.url || "/images/hero-banner.png"}
            alt={site.cover_image.alt ?? site.title}
            fill
            priority
            className="object-cover"
            sizes="100vw"
          />
        ) : (
          <div className="absolute inset-0" style={{ background: "linear-gradient(135deg,#0A2342 0%,#1565C0 100%)" }}>
            <div className="absolute inset-0 opacity-20"
              style={{ backgroundImage: "radial-gradient(circle at 30% 60%,rgba(184,134,11,0.5) 0%,transparent 50%)" }} />
            <Anchor className="absolute bottom-10 right-16 w-32 h-32 text-white/10" />
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-[#071830] via-black/20 to-transparent" />

        {/* Breadcrumb */}
        <div className="absolute top-6 left-0 right-0">
          <div className="container-site">
            <Breadcrumbs
              items={[
                { label: "Sites portuaires", href: "/sites-portuaires" },
                { label: site.title },
              ]}
              light
            />
          </div>
        </div>

        {/* Titre overlay bas */}
        <div className="absolute bottom-0 left-0 right-0 pb-8 pt-16">
          <div className="container-site">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-white/15 backdrop-blur-sm border border-white/20 px-3 py-1.5 rounded-full mb-3">
              <Anchor className="w-3.5 h-3.5 text-pabps-gold" />
              {typeLabel}
            </span>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-white leading-tight tracking-tight">
              {site.title}
            </h1>
            {site.location && (
              <p className="flex items-center gap-2 text-white/65 text-sm mt-2 font-medium">
                <MapPin className="w-4 h-4 text-pabps-gold" />
                {site.location}{site.region && ` — ${site.region}`}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* ── Contenu ── */}
      <div style={{ background: "#F8FAFC" }} className="min-h-screen">
        <div className="container-site py-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">

            {/* ── Colonne principale ── */}
            <div className="lg:col-span-2 space-y-6">

              {/* Intro */}
              {site.intro && (
                <div className="bg-white rounded-2xl p-6 md:p-8 border border-slate-200 border-l-4 border-l-pabps-gold">
                  <p className="text-base md:text-lg text-slate-700 leading-relaxed font-medium">
                    {site.intro}
                  </p>
                </div>
              )}

              {/* Services offerts */}
              {site.services_offered && site.services_offered.length > 0 && (
                <div className="bg-white rounded-2xl p-6 md:p-8 border border-slate-200">
                  <h2 className="text-lg font-bold text-slate-900 mb-5 flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-pabps-gold" />
                    Services disponibles
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {site.services_offered.map((s, i) => (
                      <div key={i} className="flex items-start gap-3 p-3.5 rounded-xl border border-slate-100 bg-slate-50">
                        <div className="w-1.5 h-1.5 rounded-full bg-pabps-gold mt-2 flex-shrink-0" />
                        <div>
                          {"title" in s && <p className="text-sm font-semibold text-slate-800">{String(s.title)}</p>}
                          {"description" in s && <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{String(s.description)}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Corps CMS */}
              {site.body && site.body.length > 0 && (
                <div className="bg-white rounded-2xl p-6 md:p-8 border border-slate-200">
                  <StreamFieldRenderer blocks={site.body} />
                </div>
              )}

              <Link
                href="/sites-portuaires"
                className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-pabps-navy transition-colors pt-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Retour aux sites portuaires
              </Link>
            </div>

            {/* ── Sidebar ── */}
            <aside className="space-y-5">

              {/* Informations clés */}
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden sticky top-24">
                <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
                  <div className="w-1 h-5 rounded-full bg-pabps-gold" />
                  <h2 className="font-bold text-slate-900 text-sm uppercase tracking-wide">Informations</h2>
                </div>
                <div className="p-5 space-y-4">
                  {site.location && (
                    <Row icon={<MapPin className="w-4 h-4 text-pabps-gold" />} label="Localisation" value={site.location} />
                  )}
                  {site.region && (
                    <Row icon={<Compass className="w-4 h-4 text-pabps-gold" />} label="Région" value={site.region} />
                  )}
                  {(site.coordinates_lat && site.coordinates_lng) && (
                    <Row
                      icon={<Anchor className="w-4 h-4 text-pabps-gold" />}
                      label="Coordonnées GPS"
                      value={`${site.coordinates_lat.toFixed(4)}, ${site.coordinates_lng.toFixed(4)}`}
                      mono
                    />
                  )}
                </div>

                {/* Contact local */}
                {(site.contact_name || site.contact_phone || site.contact_email) && (
                  <div className="border-t border-slate-100 px-5 py-4 space-y-3">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Contact local</p>
                    {site.contact_name && (
                      <div className="flex items-center gap-2.5">
                        <User className="w-4 h-4 text-slate-400" />
                        <span className="text-sm font-semibold text-slate-800">{site.contact_name}</span>
                      </div>
                    )}
                    {site.contact_phone && (
                      <a href={`tel:${site.contact_phone}`} className="flex items-center gap-2.5 group">
                        <Phone className="w-4 h-4 text-slate-400" />
                        <span className="text-sm text-pabps-navy group-hover:text-pabps-blue-700 font-medium transition-colors">
                          {site.contact_phone}
                        </span>
                      </a>
                    )}
                    {site.contact_email && (
                      <a href={`mailto:${site.contact_email}`} className="flex items-center gap-2.5 group">
                        <Mail className="w-4 h-4 text-slate-400" />
                        <span className="text-sm text-pabps-navy group-hover:text-pabps-blue-700 font-medium transition-colors break-all">
                          {site.contact_email}
                        </span>
                      </a>
                    )}
                  </div>
                )}

                {/* CTA accostage */}
                <div
                  className="m-4 rounded-xl p-4"
                  style={{ background: "linear-gradient(135deg,#0A2342 0%,#1565C0 100%)" }}
                >
                  <p className="text-white font-bold text-sm mb-0.5">Demande d&apos;accostage</p>
                  <p className="text-white/55 text-xs mb-3">Via le Portail Pro en ligne.</p>
                  <Link
                    href="/portail-pro"
                    className="flex items-center justify-between gap-2 bg-pabps-gold hover:bg-yellow-500 text-pabps-navy font-bold text-xs px-4 py-2.5 rounded-lg transition-colors"
                  >
                    Accéder au portail
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

            </aside>
          </div>
        </div>
      </div>
    </>
  );
}

function Row({ icon, label, value, mono = false }: { icon: React.ReactNode; label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex-shrink-0 mt-0.5">{icon}</div>
      <div>
        <p className="text-xs text-slate-400 uppercase tracking-wide font-semibold mb-0.5">{label}</p>
        <p className={`text-sm text-slate-800 font-medium ${mono ? "font-mono text-xs" : ""}`}>{value}</p>
      </div>
    </div>
  );
}
