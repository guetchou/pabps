"use client";

// =============================================================================
// PABPS — Fil d'actualité — Design éditorial premium
// =============================================================================

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Calendar, ChevronRight, TrendingUp } from "lucide-react";
import type { NewsListItem } from "@/types";
import { formatDate } from "@/lib/utils";

interface NewsHighlightsProps {
  news: NewsListItem[];
}

export default function NewsHighlights({ news }: NewsHighlightsProps) {
  if (!news || news.length === 0) return null;

  const [featured, ...rest] = news.slice(0, 3);
  if (!featured) return null;

  return (
    <section
      className="section-py"
      aria-labelledby="news-section-title"
      style={{ background: "linear-gradient(180deg, #F8FAFC 0%, #F1F5F9 100%)" }}
    >
      <div className="container-site">

        {/* En-tête */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="w-4 h-4 text-pabps-blue-600" />
              <p className="text-xs uppercase tracking-[0.18em] font-bold text-pabps-blue-600">
                Fil d&apos;actualité
              </p>
            </div>
            <h2
              id="news-section-title"
              className="text-3xl sm:text-4xl font-extrabold leading-tight"
              style={{ color: "#0A2342" }}
            >
              Dernières informations
            </h2>
          </div>
          <Link
            href="/actualites"
            className="inline-flex items-center gap-2 font-bold text-sm px-5 py-2.5 rounded-xl transition-all flex-shrink-0 border-2"
            style={{ borderColor: "#0A2342", color: "#0A2342" }}
            onMouseOver={(e) => {
              (e.currentTarget as HTMLAnchorElement).style.background = "#0A2342";
              (e.currentTarget as HTMLAnchorElement).style.color = "white";
            }}
            onMouseOut={(e) => {
              (e.currentTarget as HTMLAnchorElement).style.background = "transparent";
              (e.currentTarget as HTMLAnchorElement).style.color = "#0A2342";
            }}
          >
            Toutes les actualités
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Layout : article vedette (gauche large) + 2 secondaires + CTA (droite) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">

          {/* ── Article vedette ── */}
          <Link
            href={`/actualites/${featured.slug}`}
            className="lg:col-span-7 group block bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 border border-slate-100"
          >
            {/* Image */}
            <div className="relative h-64 md:h-80 overflow-hidden bg-gradient-to-br from-blue-700 to-indigo-900">
              {featured.cover_image?.url ? (
                <Image
                  src={featured.cover_image.url}
                  alt={featured.cover_image.alt || featured.title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-700"
                  sizes="(max-width: 1024px) 100vw, 58vw"
                />
              ) : (
                <div className="absolute inset-0"
                  style={{ backgroundImage: "radial-gradient(circle at 30% 70%, rgba(99,102,241,0.4) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(14,165,233,0.3) 0%, transparent 50%)" }} />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

              {/* Catégorie + Date flottants */}
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
                {featured.category && (
                  <span className="bg-white text-blue-700 text-xs font-bold px-3 py-1.5 rounded-full shadow-sm">
                    {featured.category.name}
                  </span>
                )}
                <span className="flex items-center gap-1 text-white/75 text-xs font-medium bg-black/30 backdrop-blur-sm px-2.5 py-1.5 rounded-full">
                  <Calendar className="w-3 h-3" />
                  {featured.news_date ? formatDate(featured.news_date) : ""}
                </span>
              </div>
            </div>

            {/* Contenu */}
            <div className="p-6 md:p-8">
              <h3 className="text-xl md:text-2xl font-extrabold text-slate-900 group-hover:text-blue-700 transition-colors leading-tight mb-3 line-clamp-2">
                {featured.title}
              </h3>
              <p className="text-sm text-slate-500 leading-relaxed line-clamp-3 mb-5">
                {featured.intro_excerpt}
              </p>
              <div className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 group-hover:gap-2.5 transition-all">
                Lire la suite
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>
          </Link>

          {/* ── Colonne droite ── */}
          <div className="lg:col-span-5 flex flex-col gap-4">

            {/* Articles secondaires */}
            {rest.map((article, i) => (
              <Link
                key={article.id}
                href={`/actualites/${article.slug}`}
                className="group flex gap-0 bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 border border-slate-100 flex-1"
              >
                {/* Vignette avec accent coloré */}
                <div className="relative w-28 flex-shrink-0 overflow-hidden">
                  {article.cover_image?.url ? (
                    <Image
                      src={article.cover_image.url}
                      alt={article.cover_image.alt || article.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                      sizes="112px"
                    />
                  ) : (
                    <div className={`absolute inset-0 ${i === 0 ? "bg-gradient-to-br from-teal-500 to-cyan-700" : "bg-gradient-to-br from-blue-500 to-indigo-700"}`} />
                  )}
                  {/* Barre colorée gauche */}
                  <div className={`absolute left-0 top-0 bottom-0 w-1 ${i === 0 ? "bg-teal-400" : "bg-blue-400"}`} />
                </div>

                <div className="flex-1 min-w-0 p-4">
                  {article.category && (
                    <span className={`text-xs font-bold uppercase tracking-wide ${i === 0 ? "text-teal-600" : "text-blue-600"}`}>
                      {article.category.name}
                    </span>
                  )}
                  <h3 className="text-sm font-bold text-slate-800 group-hover:text-blue-700 transition-colors line-clamp-2 leading-snug mt-1 mb-2">
                    {article.title}
                  </h3>
                  <p className="text-xs text-slate-400 flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {article.news_date ? formatDate(article.news_date) : ""}
                  </p>
                </div>
              </Link>
            ))}

            {/* CTA */}
            <Link
              href="/actualites"
              className="group flex items-center justify-between gap-2 p-5 rounded-2xl text-white font-bold text-sm transition-all duration-200 mt-auto"
              style={{ background: "linear-gradient(135deg, #0A2342 0%, #1565C0 100%)" }}
            >
              <span>Voir toutes les actualités</span>
              <span className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center group-hover:bg-white/25 transition-colors">
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </Link>

          </div>
        </div>
      </div>
    </section>
  );
}
