// =============================================================================
// PABPS — Centre documentaire
// =============================================================================

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDocumentCategories, getDocuments, getIndexPage } from "@/lib/api";
import StreamFieldRenderer from "@/components/cms/StreamFieldRenderer";
import PageHeader from "@/components/layout/PageHeader";
import DocumentCard from "@/components/documents/DocumentCard";
import { stripHtml } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getIndexPage("documents");
  if (!page) {
    return {
      title: "Centre documentaire",
      description:
        "Téléchargez les documents officiels du Port Autonome de Brazzaville : rapports, textes officiels, formulaires et guides.",
    };
  }

  return {
    title: page.title,
    description: page.search_description || stripHtml(page.intro) || undefined,
  };
}

export const revalidate = 300;

interface PageProps {
  searchParams: {
    category?: string;
    type?: string;
    search?: string;
    page?: string;
    view?: "grid" | "list";
  };
}

export default async function DocumentsPage({ searchParams }: PageProps) {
  const { category, type, search, page = "1" } = searchParams;

  const indexPage = await getIndexPage("documents");
  if (!indexPage) notFound();

  const [docsRes, categoriesRes] = await Promise.allSettled([
    getDocuments({ category, type, search, page: Number(page) }),
    getDocumentCategories(),
  ]);

  const docsData = docsRes.status === "fulfilled"
    ? docsRes.value
    : { results: [], count: 0, total_pages: 1, current_page: 1, next: null, previous: null };
  const categories = categoriesRes.status === "fulfilled" ? categoriesRes.value : [];

  const DOC_TYPES = [
    { value: "pdf", label: "PDF" },
    { value: "doc", label: "Word" },
    { value: "xls", label: "Excel" },
    { value: "ppt", label: "PowerPoint" },
  ];

  return (
    <>
      <PageHeader
        title={indexPage.title}
        subtitle={stripHtml(indexPage.intro) || undefined}
        breadcrumbs={[{ label: "Accueil", href: "/" }, { label: indexPage.title, href: "/documents" }]}
      />

      <div className="section-py">
        <div className="container-site">
          {/* ── Filtres ── */}
          <div className="bg-white rounded-xl border border-pabps-gray-200 p-5 mb-8 shadow-card">
            <form method="get" action="/documents" className="flex flex-col sm:flex-row gap-4">
              {/* Recherche */}
              <div className="flex-1">
                <label htmlFor="search" className="form-label">Rechercher</label>
                <input
                  id="search"
                  name="search"
                  type="search"
                  defaultValue={search}
                  placeholder="Titre, mots-clés..."
                  className="form-input"
                />
              </div>

              {/* Catégorie */}
              <div className="sm:w-48">
                <label htmlFor="category" className="form-label">Catégorie</label>
                <select id="category" name="category" defaultValue={category ?? ""} className="form-input">
                  <option value="">Toutes</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.slug}>{c.name}</option>
                  ))}
                </select>
              </div>

              {/* Type */}
              <div className="sm:w-36">
                <label htmlFor="type" className="form-label">Format</label>
                <select id="type" name="type" defaultValue={type ?? ""} className="form-input">
                  <option value="">Tous</option>
                  {DOC_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-end">
                <button type="submit" className="btn-primary w-full sm:w-auto">
                  Filtrer
                </button>
              </div>
            </form>
          </div>

          {/* ── Résultats ── */}
          <div className="flex items-center justify-between mb-5">
            <p className="text-sm text-pabps-gray-600">
              <strong className="text-pabps-navy-800">{docsData.count}</strong> document{docsData.count > 1 ? "s" : ""} trouvé{docsData.count > 1 ? "s" : ""}
            </p>
          </div>

          {docsData.results.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {docsData.results.map((doc) => (
                <DocumentCard key={doc.id} document={doc} layout="grid" />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 text-pabps-gray-500">
              <p className="text-lg">Aucun document trouvé avec ces critères.</p>
              <a href="/documents" className="btn-secondary mt-4 inline-flex">Réinitialiser les filtres</a>
            </div>
          )}

          {/* Pagination */}
          {docsData.total_pages > 1 && (
            <nav className="flex justify-center gap-2 mt-10" aria-label="Pagination">
              {docsData.current_page > 1 && (
                <a href={`/documents?page=${docsData.current_page - 1}${category ? `&category=${category}` : ""}${type ? `&type=${type}` : ""}`} className="btn-secondary px-4 py-2 text-sm">
                  ← Précédent
                </a>
              )}
              <span className="flex items-center px-4 text-sm text-pabps-gray-600">
                Page {docsData.current_page} / {docsData.total_pages}
              </span>
              {docsData.current_page < docsData.total_pages && (
                <a href={`/documents?page=${docsData.current_page + 1}${category ? `&category=${category}` : ""}${type ? `&type=${type}` : ""}`} className="btn-secondary px-4 py-2 text-sm">
                  Suivant →
                </a>
              )}
            </nav>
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
