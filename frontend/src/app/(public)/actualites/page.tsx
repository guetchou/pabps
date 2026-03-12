// =============================================================================
// PABPS — Actualités — Design éditorial moderne
// =============================================================================

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getIndexPage, getNews, getNewsCategories } from "@/lib/api";
import StreamFieldRenderer from "@/components/cms/StreamFieldRenderer";
import NewsCard from "@/components/news/NewsCard";
import PageHeader from "@/components/layout/PageHeader";
import { Calendar, ChevronRight } from "lucide-react";
import { formatDate, stripHtml } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getIndexPage("actualites");
  if (!page) {
    return {
      title: "Actualités",
      description: "Suivez toutes les actualités du Port Autonome de Brazzaville et Ports Secondaires.",
    };
  }

  return {
    title: page.title,
    description: page.search_description || stripHtml(page.intro) || undefined,
  };
}

export const revalidate = 120;

interface PageProps {
  searchParams: { page?: string; category?: string };
}

export default async function ActualitesPage({ searchParams }: PageProps) {
  const page     = Number(searchParams.page ?? 1);
  const category = searchParams.category;
  const indexPage = await getIndexPage("actualites");
  if (!indexPage) notFound();

  const [newsRes, categoriesRes] = await Promise.allSettled([
    getNews({ page, category, page_size: 12 }),
    getNewsCategories(),
  ]);

  const newsData = newsRes.status === "fulfilled" && !Array.isArray(newsRes.value)
    ? newsRes.value
    : { results: [], count: 0, total_pages: 1, current_page: 1, next: null, previous: null };
  const categories = categoriesRes.status === "fulfilled" ? categoriesRes.value : [];

  const [featured, ...rest] = newsData.results;

  return (
    <>
      <PageHeader
        title={indexPage.title}
        subtitle={stripHtml(indexPage.intro) || undefined}
        breadcrumbs={[{ label: "Accueil", href: "/" }, { label: indexPage.title, href: "/actualites" }]}
      />

      <div style={{ background: "#F8FAFC" }} className="min-h-screen">
        <div className="container-site py-10">

          {/* ── Filtres catégories ── */}
          {categories.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 mb-10">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest mr-1">Filtrer :</span>
              <a
                href="/actualites"
                className={`text-xs font-bold px-4 py-2 rounded-full border transition-all ${
                  !category
                    ? "bg-pabps-navy text-white border-pabps-navy shadow-sm"
                    : "bg-white text-slate-600 border-slate-200 hover:border-pabps-navy hover:text-pabps-navy"
                }`}
              >
                Toutes
              </a>
              {categories.map((cat) => (
                <a
                  key={cat.id}
                  href={`/actualites?category=${cat.slug}`}
                  className={`text-xs font-bold px-4 py-2 rounded-full border transition-all ${
                    category === cat.slug
                      ? "bg-pabps-navy text-white border-pabps-navy shadow-sm"
                      : "bg-white text-slate-600 border-slate-200 hover:border-pabps-navy hover:text-pabps-navy"
                  }`}
                >
                  {cat.name}
                </a>
              ))}
            </div>
          )}

          {newsData.results.length === 0 ? (
            <div className="text-center py-24 text-slate-400">
              <p className="text-lg font-medium">Aucune actualité disponible pour le moment.</p>
            </div>
          ) : (
            <>
              {/* ── Article vedette ── */}
              {featured && page === 1 && (
                <Link
                  href={`/actualites/${featured.slug}`}
                  className="group block mb-10 rounded-2xl overflow-hidden bg-white border border-slate-100 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-5">
                    <div className="relative h-64 lg:h-auto lg:col-span-3 overflow-hidden">
                      {featured.cover_image?.url ? (
                        <Image
                          src={featured.cover_image.url}
                          alt={featured.cover_image.alt || featured.title}
                          fill
                          priority
                          className="object-cover group-hover:scale-105 transition-transform duration-700"
                          sizes="(max-width: 1024px) 100vw, 60vw"
                        />
                      ) : (
                        <div className="absolute inset-0" style={{ background: "linear-gradient(135deg,#0A2342 0%,#1565C0 100%)" }} />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent to-black/10" />
                      {featured.is_featured && (
                        <span className="absolute top-4 left-4 text-xs font-bold text-pabps-navy bg-pabps-gold px-3 py-1.5 rounded-full">
                          À la une
                        </span>
                      )}
                    </div>
                    <div className="lg:col-span-2 p-7 md:p-9 flex flex-col justify-center">
                      {featured.category && (
                        <span className="text-xs font-bold text-pabps-blue-600 uppercase tracking-widest mb-3">
                          {featured.category.name}
                        </span>
                      )}
                      <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 group-hover:text-pabps-blue-700 transition-colors leading-tight mb-3 line-clamp-3">
                        {featured.title}
                      </h2>
                      <p className="text-sm text-slate-500 leading-relaxed line-clamp-3 mb-5">
                        {featured.intro_excerpt}
                      </p>
                      <div className="flex items-center justify-between">
                        <time dateTime={featured.news_date} className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                          <Calendar className="w-3.5 h-3.5" />
                          {formatDate(featured.news_date)}
                        </time>
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-pabps-navy group-hover:gap-2 transition-all">
                          Lire <ChevronRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              )}

              {/* ── Grille ── */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {(page === 1 ? rest : newsData.results).map((article) => (
                  <NewsCard key={article.id} article={article} />
                ))}
              </div>

              {/* ── Pagination ── */}
              {newsData.total_pages > 1 && (
                <Pagination
                  currentPage={newsData.current_page}
                  totalPages={newsData.total_pages}
                  baseUrl="/actualites"
                  category={category}
                />
              )}

              {indexPage.body && indexPage.body.length > 0 && (
                <div className="mt-14">
                  <StreamFieldRenderer blocks={indexPage.body} />
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}

function Pagination({ currentPage, totalPages, baseUrl, category }: {
  currentPage: number; totalPages: number; baseUrl: string; category?: string;
}) {
  const url = (p: number) => `${baseUrl}?page=${p}${category ? `&category=${category}` : ""}`;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1)
    .filter((p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1);

  return (
    <nav className="flex justify-center items-center gap-1.5 mt-12" aria-label="Pagination">
      {currentPage > 1 && (
        <a href={url(currentPage - 1)} className="flex items-center gap-1 px-4 py-2 rounded-xl text-sm font-bold text-slate-600 bg-white border border-slate-200 hover:border-pabps-navy hover:text-pabps-navy transition-all">
          ← Préc.
        </a>
      )}
      {pages.map((p, i) => {
        const prev = pages[i - 1];
        return (
          <span key={p} className="contents">
            {prev && p - prev > 1 && (
              <span className="w-9 h-9 flex items-center justify-center text-slate-300 text-sm">…</span>
            )}
            <a
              href={url(p)}
              aria-current={p === currentPage ? "page" : undefined}
              className={`w-9 h-9 flex items-center justify-center rounded-xl text-sm font-bold transition-all ${
                p === currentPage
                  ? "bg-pabps-navy text-white shadow-sm"
                  : "bg-white text-slate-600 border border-slate-200 hover:border-pabps-navy hover:text-pabps-navy"
              }`}
            >
              {p}
            </a>
          </span>
        );
      })}
      {currentPage < totalPages && (
        <a href={url(currentPage + 1)} className="flex items-center gap-1 px-4 py-2 rounded-xl text-sm font-bold text-slate-600 bg-white border border-slate-200 hover:border-pabps-navy hover:text-pabps-navy transition-all">
          Suiv. →
        </a>
      )}
    </nav>
  );
}
