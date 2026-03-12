import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  LifeBuoy,
  Mail,
  MapPin,
  Phone,
  ShieldAlert,
  Ship,
} from "lucide-react";
import StreamFieldRenderer from "@/components/cms/StreamFieldRenderer";
import PageHeader from "@/components/layout/PageHeader";
import { getFluvialCarriers, getStandardPage } from "@/lib/api";
import { cn, stripHtml } from "@/lib/utils";
import type { PassengerCarrier, PassengerServiceType } from "@/types";

export const revalidate = 300;

const SERVICE_LABEL: Record<PassengerServiceType, { short: string; long: string; color: string }> = {
  traversee: {
    short: "Traversee internationale",
    long: "Liaison Brazzaville - Kinshasa et dessertes equivalentes",
    color: "bg-pabps-blue-50 text-pabps-blue border-pabps-blue/20",
  },
  interieur: {
    short: "Ligne interieure",
    long: "Dessertes des ports secondaires et liaisons interieures",
    color: "bg-pabps-teal-50 text-pabps-teal border-pabps-teal/30",
  },
  mixte: {
    short: "Service mixte",
    long: "Transport passagers et fret fluvial",
    color: "bg-amber-50 text-amber-700 border-amber-200",
  },
};

function getOperatingStatus(carrier: PassengerCarrier): {
  label: string;
  classes: string;
  dot: string;
} {
  switch (carrier.validity_status) {
    case "valide":
      return { label: "En service", classes: "bg-emerald-50 text-emerald-700 border-emerald-200", dot: "bg-emerald-500" };
    case "a_renouveler":
      return { label: "A verifier", classes: "bg-amber-50 text-amber-700 border-amber-200", dot: "bg-amber-400" };
    case "expire":
      return { label: "Suspendu", classes: "bg-red-50 text-red-700 border-red-200", dot: "bg-red-500" };
    case "a_venir":
      return { label: "Bientot operationnel", classes: "bg-sky-50 text-sky-700 border-sky-200", dot: "bg-sky-400" };
  }
}

function CarrierCard({ carrier }: { carrier: PassengerCarrier }) {
  const service = SERVICE_LABEL[carrier.service_type as PassengerServiceType] ?? SERVICE_LABEL.mixte;
  const status = getOperatingStatus(carrier);

  return (
    <article className="rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div className={cn("flex items-center gap-2 rounded-t-3xl border-b px-5 py-3 text-xs font-semibold", status.classes)}>
        <span className={cn("h-2 w-2 rounded-full", status.dot)} />
        {status.label}
      </div>
      <div className="p-5">
        <span className={cn("inline-flex rounded-full border px-3 py-1 text-[11px] font-semibold", service.color)}>
          {service.short}
        </span>
        <h2 className="mt-4 text-xl font-bold text-slate-900">{carrier.name}</h2>
        <p className="mt-1 text-sm text-slate-500">{carrier.route}</p>
        <p className="mt-3 text-sm leading-6 text-slate-600">{service.long}</p>

        <div className="mt-5 space-y-3 text-sm text-slate-600">
          {carrier.operating_days && (
            <div className="flex items-start gap-3">
              <Ship className="mt-0.5 h-4 w-4 flex-shrink-0 text-pabps-blue" />
              <div>
                <p className="font-semibold text-slate-800">Exploitation</p>
                <p>{carrier.operating_days}</p>
              </div>
            </div>
          )}
          {carrier.service_area && (
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-pabps-teal" />
              <div>
                <p className="font-semibold text-slate-800">Zone desservie</p>
                <p>{carrier.service_area}</p>
              </div>
            </div>
          )}
          {carrier.safety_note && (
            <div className="flex items-start gap-3 rounded-2xl border border-amber-100 bg-amber-50 p-3">
              <ShieldAlert className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-500" />
              <p className="text-amber-800">{carrier.safety_note}</p>
            </div>
          )}
        </div>

        <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-sm">
          {carrier.contact_phone && (
            <a href={`tel:${carrier.contact_phone.replace(/\s/g, "")}`} className="flex items-center gap-2 text-slate-700 transition hover:text-pabps-navy">
              <Phone className="h-4 w-4" />
              {carrier.contact_phone}
            </a>
          )}
          {carrier.emergency_phone && (
            <a href={`tel:${carrier.emergency_phone.replace(/\s/g, "")}`} className="flex items-center gap-2 text-red-700 transition hover:text-red-800">
              <LifeBuoy className="h-4 w-4" />
              Urgence: {carrier.emergency_phone}
            </a>
          )}
          {carrier.contact_email && (
            <a href={`mailto:${carrier.contact_email}`} className="flex items-center gap-2 text-slate-700 transition hover:text-pabps-navy">
              <Mail className="h-4 w-4" />
              {carrier.contact_email}
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export async function generateMetadata(): Promise<Metadata> {
  const page = await getStandardPage("repertoire-compagnies");
  return {
    title: page?.title ?? "Repertoire des compagnies",
    description:
      page?.search_description ||
      stripHtml(page?.intro ?? "") ||
      "Repertoire des operateurs voyageurs et mixtes publies dans la rubrique Trafic fluvial du PABPS.",
  };
}

export default async function RepertoireCompagniesPage() {
  const [page, carriers] = await Promise.all([
    getStandardPage("repertoire-compagnies"),
    getFluvialCarriers().catch(() => []),
  ]);

  if (!page) notFound();

  const listedCarriers = [...carriers].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <>
      <PageHeader
        title={page.title}
        subtitle={page.intro || undefined}
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          { label: "Trafic fluvial", href: "/suivi-bateaux" },
          { label: page.title, href: "/trafic-fluvial/repertoire-compagnies" },
        ]}
      />

      <section className="bg-white">
        <div className="container-site py-10">
          {page.body && page.body.length > 0 && (
            <div className="mb-10">
              <StreamFieldRenderer blocks={page.body} />
            </div>
          )}

          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="text-[0.68rem] font-bold uppercase tracking-[0.22em] text-pabps-teal">
                Operateurs publies
              </p>
              <h2 className="mt-1 text-2xl font-black text-slate-900">
                Repertoire des compagnies fluviales
              </h2>
            </div>
            <Link
              href="/suivi-bateaux"
              className="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-semibold transition hover:border-pabps-navy hover:text-pabps-navy"
            >
              Voir le trafic live
            </Link>
          </div>

          {listedCarriers.length > 0 ? (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {listedCarriers.map((carrier) => (
                <CarrierCard key={carrier.id} carrier={carrier} />
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">
              Aucun operateur n'est actuellement publie dans le repertoire.
            </div>
          )}
        </div>
      </section>
    </>
  );
}
