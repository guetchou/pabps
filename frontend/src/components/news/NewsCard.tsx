// =============================================================================
// PABPS — Carte article d'actualité — Design éditorial moderne
// =============================================================================

import Image from "next/image";
import Link from "next/link";
import { Calendar, ChevronRight } from "lucide-react";
import { formatDate, cn } from "@/lib/utils";
import type { NewsListItem } from "@/types";

interface NewsCardProps {
  article: NewsListItem;
  featured?: boolean;
  className?: string;
}

export default function NewsCard({ article, featured = false, className }: NewsCardProps) {
  const href = `/actualites/${article.slug}`;

  return (
    <article
      className={cn(
        "group flex flex-col bg-white rounded-2xl overflow-hidden border border-slate-100 hover:border-slate-200 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300",
        className
      )}
    >
      {/* Image */}
      <Link href={href} tabIndex={-1} aria-hidden className="block overflow-hidden flex-shrink-0">
        <div className={cn("relative overflow-hidden", featured ? "h-56" : "h-48")}>
          {article.cover_image?.card ? (
            <Image
              src={article.cover_image.card}
              alt={article.cover_image.alt || article.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-700"
              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          ) : (
            <div className="absolute inset-0" style={{ background: "linear-gradient(135deg,#0A2342 0%,#1565C0 100%)" }}>
              <div className="absolute inset-0 opacity-20"
                style={{ backgroundImage: "radial-gradient(circle at 80% 20%,rgba(184,134,11,0.6) 0%,transparent 50%)" }} />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            {article.category && (
              <span className="text-xs font-bold text-white bg-pabps-navy/80 backdrop-blur-sm px-2.5 py-1 rounded-full">
                {article.category.name}
              </span>
            )}
            {article.is_featured && (
              <span className="text-xs font-bold text-pabps-navy bg-pabps-gold px-2.5 py-1 rounded-full">
                À la une
              </span>
            )}
          </div>
        </div>
      </Link>

      {/* Contenu */}
      <div className="flex flex-col flex-1 p-5">
        <time dateTime={article.news_date} className="flex items-center gap-1.5 text-xs font-medium text-slate-400 mb-3">
          <Calendar className="w-3.5 h-3.5 flex-shrink-0" />
          {formatDate(article.news_date)}
          {article.author && <><span className="text-slate-300 mx-1">·</span><span className="truncate">{article.author}</span></>}
        </time>

        <h3 className={cn("font-bold text-slate-900 leading-snug mb-2 flex-1", featured ? "text-lg" : "text-[0.95rem]")}>
          <Link href={href} className="hover:text-pabps-blue-700 transition-colors line-clamp-3">
            {article.title}
          </Link>
        </h3>

        {article.intro_excerpt && (
          <p className="text-xs text-slate-500 leading-relaxed line-clamp-2 mb-4">
            {article.intro_excerpt}
          </p>
        )}

        <Link href={href} className="inline-flex items-center gap-1 text-xs font-bold text-pabps-navy hover:text-pabps-blue-700 transition-colors mt-auto group/link">
          Lire l&apos;article
          <ChevronRight className="w-3.5 h-3.5 group-hover/link:translate-x-0.5 transition-transform" />
        </Link>
      </div>
    </article>
  );
}
