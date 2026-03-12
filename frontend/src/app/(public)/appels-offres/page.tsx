// =============================================================================
// PABPS — Page Appels d'offres
// =============================================================================

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getIndexPage, getTenders } from "@/lib/api";
import StreamFieldRenderer from "@/components/cms/StreamFieldRenderer";
import PageHeader from "@/components/layout/PageHeader";
import { formatDate, getTenderStatusLabel, getTenderStatusStyle, cn, stripHtml } from "@/lib/utils";
import { FileText, Calendar, Clock, Tag, ChevronRight } from "lucide-react";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getIndexPage("appels-offres");
  if (!page) {
    return {
      title: "Appels d'offres",
      description:
        "Consultez les appels d'offres et opportunités de marchés du Port Autonome de Brazzaville et Ports Secondaires.",
    };
  }

  return {
    title: page.title,
    description: page.search_description || stripHtml(page.intro) || undefined,
  };
}

export const revalidate = 60;

const STATUSES = [
  { value: "", label: "Tous" },
  { value: "ouvert", label: "Ouverts" },
  { value: "clos", label: "Clôturés" },
  { value: "attribue", label: "Attribués" },
];

interface PageProps {
  searchParams: { status?: string; page?: string };
}

export default async function AppelsOffresPage({ searchParams }: PageProps) {
  const { status, page = "1" } = searchParams;

  const [indexPage, data] = await Promise.all([
    getIndexPage("appels-offres"),
    getTenders({ status, page: Number(page) }).catch(() => ({
      results: [], count: 0, total_pages: 1, current_page: 1, next: null, previous: null,
    })),
  ]);
  if (!indexPage) notFound();

  return (
    <>
      <PageHeader
        title={indexPage.title}
        subtitle={stripHtml(indexPage.intro) || undefined}
        breadcrumbs={[{ label: "Accueil", href: "/" }, { label: indexPage.title, href: "/appels-offres" }]}
      />

      <div className="section-py">
        <div className="container-site">
          {/* Filtres statut */}
          <div className="flex flex-wrap gap-2 mb-8">
            {STATUSES.map((s) => (
              <a
                key={s.value}
                href={s.value ? `/appels-offres?status=${s.value}` : "/appels-offres"}
                className={cn(
                  "category-badge",
                  status === s.value || (!status && s.value === "")
                    ? "bg-pabps-navy text-white border-transparent"
                    : "border-pabps-gray-200 text-pabps-gray-700 bg-white hover:border-pabps-navy"
                )}
              >
                {s.label}
              </a>
            ))}
          </div>

          {/* Liste */}
          {data.results.length > 0 ? (
            <div className="space-y-4">
              {data.results.map((tender) => (
                <Link
                  key={tender.id}
                  href={`/appels-offres/${tender.slug}`}
                  className="card-institutional p-5 md:p-6 flex flex-col md:flex-row md:items-center gap-4 group hover:border-pabps-blue-200 block"
                >
                  {/* Icône */}
                  <div className="w-12 h-12 rounded-xl bg-pabps-navy/5 text-pabps-navy flex items-center justify-center flex-shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>

                  {/* Contenu */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span className="text-xs font-mono text-pabps-gray-500">{tender.reference}</span>
                      <span className={cn("text-xs font-semibold px-2 py-0.5 rounded-full border", getTenderStatusStyle(tender.status))}>
                        {getTenderStatusLabel(tender.status)}
                      </span>
                      {tender.category && (
                        <span className="flex items-center gap-1 text-xs text-pabps-gray-500">
                          <Tag className="w-3 h-3" />
                          {tender.category}
                        </span>
                      )}
                    </div>
                    <h3 className="font-semibold text-pabps-navy-800 group-hover:text-pabps-blue-800 transition-colors line-clamp-1 mb-1">
                      {tender.title}
                    </h3>
                    <p className="text-sm text-pabps-gray-600 line-clamp-1">{tender.intro_excerpt}</p>
                  </div>

                  {/* Dates */}
                  <div className="flex flex-col gap-1.5 text-sm flex-shrink-0 md:text-right">
                    <span className="flex items-center gap-1.5 text-pabps-gray-500 md:justify-end">
                      <Calendar className="w-3.5 h-3.5" />
                      Publié le {formatDate(tender.tender_date)}
                    </span>
                    <span className={cn(
                      "flex items-center gap-1.5 font-semibold md:justify-end",
                      tender.status === "ouvert" ? "text-red-600" : "text-pabps-gray-500"
                    )}>
                      <Clock className="w-3.5 h-3.5" />
                      Limite : {formatDate(tender.deadline)}
                    </span>
                  </div>

                  <ChevronRight className="w-5 h-5 text-pabps-gray-300 group-hover:text-pabps-navy flex-shrink-0 hidden md:block transition-colors" />
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 text-pabps-gray-500">
              <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>Aucun appel d'offres disponible pour le moment.</p>
            </div>
          )}

          {indexPage.body && indexPage.body.length > 0 && (
            <div className="mt-12">
              <StreamFieldRenderer blocks={indexPage.body} />
            </div>
          )}
        </div>
      </div>
    </>
  );
}
