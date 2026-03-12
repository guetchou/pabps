// =============================================================================
// PABPS — Page Recherche
// =============================================================================

import { Metadata } from "next";
import Link from "next/link";
import { Search, FileText, Newspaper, Ship, ArrowRight } from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import { search } from "@/lib/api";
import type { SearchResult } from "@/types";

export const metadata: Metadata = {
  title: "Recherche — PABPS",
  description: "Recherchez dans le portail du Port Autonome de Brazzaville et Ports Secondaires.",
  robots: { index: false },
};

const TYPE_CONFIG: Record<string, { label: string; icon: React.ElementType; color: string } | undefined> = {
  news:      { label: "Actualité",    icon: Newspaper, color: "text-pabps-blue-600"  },
  document:  { label: "Document",     icon: FileText,  color: "text-pabps-gold"      },
  vessel:    { label: "Navire",       icon: Ship,      color: "text-teal-600"         },
  page:      { label: "Page",         icon: FileText,  color: "text-pabps-gray-500"  },
};

function ResultCard({ result }: { result: SearchResult }) {
  const cfg = TYPE_CONFIG[result.type] ?? TYPE_CONFIG["page"]!;
  const Icon = cfg.icon;

  return (
    <Link
      href={result.url}
      className="group flex gap-4 bg-white rounded-2xl border border-pabps-gray-100 p-5 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200"
    >
      <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-pabps-gray-50 border border-pabps-gray-100 flex items-center justify-center mt-0.5">
        <Icon className={`w-5 h-5 ${cfg.color}`} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-bold uppercase tracking-wide text-pabps-gray-400">
            {cfg.label}
          </span>
        </div>
        <h3 className="text-base font-bold text-pabps-navy-800 group-hover:text-pabps-blue-700 transition-colors leading-snug mb-1 line-clamp-2">
          {result.title}
        </h3>
        {result.excerpt && (
          <p className="text-sm text-pabps-gray-500 line-clamp-2 leading-relaxed">
            {result.excerpt}
          </p>
        )}
      </div>
      <ArrowRight className="w-4 h-4 text-pabps-gray-300 group-hover:text-pabps-blue-600 flex-shrink-0 mt-1 transition-colors" />
    </Link>
  );
}

interface SearchPageProps {
  searchParams: { q?: string };
}

export default async function RecherchePage({ searchParams }: SearchPageProps) {
  const query = searchParams.q?.trim() ?? "";
  let response = null;
  let error = false;

  if (query.length >= 2) {
    try {
      response = await search(query);
    } catch {
      error = true;
    }
  }

  return (
    <>
      <PageHeader
        title="Recherche"
        subtitle="Retrouvez rapidement navires, documents, actualités et pages du portail."
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          { label: "Recherche", href: "/recherche" },
        ]}
      />

      <section className="container-site section-py">

        {/* Barre de recherche */}
        <form action="/recherche" method="get" className="mb-10">
          <div className="flex gap-3 max-w-2xl">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-pabps-gray-400 pointer-events-none" />
              <input
                type="search"
                name="q"
                defaultValue={query}
                placeholder="Navire, document, actualité…"
                autoFocus={!query}
                className="w-full pl-11 pr-4 py-3.5 rounded-xl border border-pabps-gray-200 bg-white text-pabps-gray-900 placeholder:text-pabps-gray-400 focus:outline-none focus:ring-2 focus:ring-pabps-blue-600 focus:border-pabps-blue-600 transition-colors text-base"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-2 bg-pabps-navy hover:bg-pabps-blue-800 text-white font-bold px-6 py-3.5 rounded-xl transition-colors"
            >
              Rechercher
            </button>
          </div>
        </form>

        {/* Résultats */}
        {error && (
          <div className="text-center py-16 text-pabps-gray-500">
            <p className="text-lg font-medium">Une erreur est survenue lors de la recherche.</p>
            <p className="text-sm mt-1">Veuillez réessayer dans quelques instants.</p>
          </div>
        )}

        {!error && query.length < 2 && (
          <div className="text-center py-16 text-pabps-gray-400">
            <Search className="w-12 h-12 mx-auto mb-4 opacity-30" />
            <p className="text-lg font-medium">Saisissez au moins 2 caractères pour lancer la recherche.</p>
          </div>
        )}

        {!error && response && (
          <>
            <p className="text-sm text-pabps-gray-500 mb-6">
              {response.count === 0
                ? <>Aucun résultat pour <strong>&laquo;{query}&raquo;</strong>.</>
                : <>{response.count} résultat{response.count > 1 ? "s" : ""} pour <strong>&laquo;{query}&raquo;</strong>.</>
              }
            </p>

            {response.count === 0 ? (
              <div className="text-center py-12 text-pabps-gray-400">
                <p className="text-base">Essayez d&apos;autres termes ou consultez les sections du portail.</p>
                <div className="flex flex-wrap justify-center gap-3 mt-6">
                  {[
                    { label: "Actualités", href: "/actualites" },
                    { label: "Suivi des bateaux", href: "/suivi-bateaux" },
                    { label: "Documents", href: "/documents" },
                    { label: "Contact", href: "/contact" },
                  ].map((l) => (
                    <Link
                      key={l.href}
                      href={l.href}
                      className="text-sm font-semibold text-pabps-blue-700 border border-pabps-blue-200 bg-pabps-blue-50 hover:bg-pabps-blue-100 px-4 py-2 rounded-lg transition-colors"
                    >
                      {l.label}
                    </Link>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {response.results.map((r) => (
                  <ResultCard key={r.id} result={r} />
                ))}
              </div>
            )}
          </>
        )}
      </section>
    </>
  );
}
