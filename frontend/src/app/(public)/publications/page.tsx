// =============================================================================
// PABPS — Page liste des publications
// =============================================================================

import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getIndexPage, getPublications } from "@/lib/api";
import StreamFieldRenderer from "@/components/cms/StreamFieldRenderer";
import PageHeader from "@/components/layout/PageHeader";
import { formatDate, getPubTypeLabel, cn, stripHtml } from "@/lib/utils";
import { FileText, Download, Calendar, Building2 } from "lucide-react";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getIndexPage("publications");
  if (!page) {
    return {
      title: "Publications et rapports",
      description:
        "Rapports annuels, études et publications officielles du Port Autonome de Brazzaville et Ports Secondaires.",
    };
  }

  return {
    title: page.title,
    description: page.search_description || stripHtml(page.intro) || undefined,
  };
}

export const revalidate = 300;

const PUB_TYPES = [
  { value: "", label: "Toutes" },
  { value: "rapport_annuel", label: "Rapports annuels" },
  { value: "rapport_activite", label: "Rapports d'activité" },
  { value: "etude", label: "Études" },
  { value: "statistiques", label: "Statistiques" },
  { value: "bulletin", label: "Bulletins" },
];

interface PageProps {
  searchParams: { type?: string; page?: string };
}

export default async function PublicationsPage({ searchParams }: PageProps) {
  const { type, page = "1" } = searchParams;

  const [indexPage, data] = await Promise.all([
    getIndexPage("publications"),
    getPublications({ type, page: Number(page) }).catch(() => ({
      results: [], count: 0, total_pages: 1, current_page: 1, next: null, previous: null,
    })),
  ]);
  if (!indexPage) notFound();

  return (
    <>
      <PageHeader
        title={indexPage.title}
        subtitle={stripHtml(indexPage.intro) || undefined}
        breadcrumbs={[{ label: "Accueil", href: "/" }, { label: indexPage.title, href: "/publications" }]}
      />

      <div className="section-py">
        <div className="container-site">
          {/* Filtres */}
          <div className="flex flex-wrap gap-2 mb-8">
            {PUB_TYPES.map((t) => (
              <a
                key={t.value}
                href={t.value ? `/publications?type=${t.value}` : "/publications"}
                className={cn(
                  "category-badge",
                  type === t.value || (!type && t.value === "")
                    ? "bg-pabps-navy text-white border-transparent"
                    : "border-pabps-gray-200 text-pabps-gray-700 bg-white hover:border-pabps-navy"
                )}
              >
                {t.label}
              </a>
            ))}
          </div>

          {/* Grille */}
          {data.results.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {data.results.map((pub) => (
                <article key={pub.id} className="card-institutional group flex flex-col overflow-hidden">
                  {/* Image de couverture */}
                  <Link href={`/publications/${pub.slug}`} className="block overflow-hidden" tabIndex={-1}>
                    <div className="relative h-44 bg-pabps-gray-100">
                      {pub.cover_image?.thumbnail ? (
                        <Image
                          src={pub.cover_image.thumbnail}
                          alt={pub.title}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                          sizes="(max-width: 768px) 100vw, 33vw"
                        />
                      ) : (
                        <div className="absolute inset-0 bg-gradient-to-br from-pabps-navy/10 to-pabps-blue/10 flex items-center justify-center">
                          <FileText className="w-12 h-12 text-pabps-navy/30" />
                        </div>
                      )}
                      <div className="absolute top-3 left-3">
                        <span className="category-badge bg-pabps-navy text-white border-transparent text-xs">
                          {getPubTypeLabel(pub.pub_type)}
                        </span>
                      </div>
                    </div>
                  </Link>

                  <div className="flex flex-col flex-1 p-5">
                    <div className="flex items-center gap-3 text-xs text-pabps-gray-500 mb-2">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {formatDate(pub.publication_date)}
                      </span>
                      {pub.issuing_direction && (
                        <span className="flex items-center gap-1 truncate">
                          <Building2 className="w-3 h-3 flex-shrink-0" />
                          <span className="truncate">{pub.issuing_direction}</span>
                        </span>
                      )}
                    </div>

                    <h3 className="font-semibold text-pabps-navy-800 mb-2 flex-1">
                      <Link href={`/publications/${pub.slug}`} className="hover:text-pabps-blue-800 transition-colors line-clamp-2">
                        {pub.title}
                      </Link>
                    </h3>

                    <p className="text-sm text-pabps-gray-600 line-clamp-2 mb-4">{pub.intro_excerpt}</p>

                    <div className="flex items-center gap-2 mt-auto pt-3 border-t border-pabps-gray-100">
                      <Link href={`/publications/${pub.slug}`} className="flex-1 text-center py-2 text-sm font-semibold text-pabps-blue-800 hover:text-pabps-navy transition-colors">
                        Consulter
                      </Link>
                      {pub.has_document && (
                        <Link href={`/publications/${pub.slug}`} className="flex items-center gap-1.5 px-3 py-2 bg-pabps-navy text-white text-sm font-semibold rounded-lg hover:bg-pabps-navy-700 transition-colors">
                          <Download className="w-3.5 h-3.5" />
                          PDF
                        </Link>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 text-pabps-gray-500">
              <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>Aucune publication disponible pour le moment.</p>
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
