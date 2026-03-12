// =============================================================================
// PABPS — Page détail article d'actualité
// =============================================================================

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Calendar, User, Tag, ArrowLeft, Share2 } from "lucide-react";
import { getNewsArticle, getNews } from "@/lib/api";
import { formatDate, buildPageTitle } from "@/lib/utils";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import StreamFieldRenderer from "@/components/cms/StreamFieldRenderer";
import type { NewsDetail, NewsListItem } from "@/types";

interface PageProps {
  params: { slug: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  try {
    const article = await getNewsArticle(params.slug);
    if (!article) {
      return { title: "Actualité introuvable" };
    }
    return {
      title: buildPageTitle(article.seo_title || article.title),
      description: article.search_description || article.intro_excerpt,
      openGraph: {
        title: article.title,
        description: article.intro_excerpt,
        images: article.cover_image?.card ? [{ url: article.cover_image.card }] : [],
        type: "article",
        publishedTime: article.news_date,
      },
    };
  } catch {
    return { title: "Actualité introuvable" };
  }
}

export const revalidate = 120;

export default async function ActualiteDetailPage({ params }: PageProps) {
  let article: NewsDetail | null = null;
  try {
    article = await getNewsArticle(params.slug);
  } catch {
    notFound();
  }
  if (!article) {
    notFound();
  }

  // Articles récents pour la sidebar
  let relatedNews: NewsListItem[] = [];
  try {
    const res = await getNews({ limit: 4 });
    const all = Array.isArray(res) ? res : res.results;
    relatedNews = all.filter((n) => n.slug !== params.slug).slice(0, 3);
  } catch {}

  return (
    <article>
      {/* ── Breadcrumb ── */}
      <div className="bg-white border-b border-pabps-gray-200">
        <div className="container-site py-3">
          <Breadcrumbs items={[
            { label: "Actualités", href: "/actualites" },
            { label: article.title },
          ]} />
        </div>
      </div>

      <div className="section-py">
        <div className="container-site">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">

            {/* ── Contenu principal ── */}
            <div className="lg:col-span-2">
              {/* Image de couverture */}
              {article.cover_image?.card && (
                <div className="relative h-72 md:h-96 rounded-2xl overflow-hidden mb-8">
                  <Image
                    src={article.cover_image.card}
                    alt={article.cover_image.alt || article.title}
                    fill
                    priority
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 66vw"
                  />
                </div>
              )}

              {/* Meta */}
              <div className="flex flex-wrap items-center gap-3 text-sm text-pabps-gray-500 mb-4">
                {article.category && (
                  <Link
                    href={`/actualites?category=${article.category.slug}`}
                    className="category-badge border-pabps-blue-200 text-pabps-blue-800 bg-pabps-blue-50"
                  >
                    {article.category.name}
                  </Link>
                )}
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  <time dateTime={article.news_date}>{formatDate(article.news_date)}</time>
                </span>
                {article.author && (
                  <span className="flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5" />
                    {article.author}
                  </span>
                )}
              </div>

              {/* Titre */}
              <h1 className="text-3xl md:text-4xl font-bold text-pabps-navy-800 leading-tight mb-5">
                {article.title}
              </h1>

              {/* Chapeau */}
              <div
                className="text-lg text-pabps-gray-700 font-medium leading-relaxed mb-8 pb-8 border-b border-pabps-gray-200 border-l-gold pl-5"
                dangerouslySetInnerHTML={{ __html: article.intro }}
              />

              {/* Corps de l'article */}
              <StreamFieldRenderer blocks={article.body} />

              {/* Tags */}
              {article.tags && article.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-8 pt-8 border-t border-pabps-gray-200">
                  <span className="text-sm text-pabps-gray-500 flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5" /> Tags :
                  </span>
                  {article.tags.map((tag) => (
                    <span key={tag} className="px-3 py-1 bg-pabps-gray-100 text-pabps-gray-700 text-sm rounded-full">
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Navigation retour */}
              <div className="mt-10 pt-8 border-t border-pabps-gray-200">
                <Link href="/actualites" className="btn-secondary inline-flex">
                  <ArrowLeft className="w-4 h-4" />
                  Retour aux actualités
                </Link>
              </div>
            </div>

            {/* ── Sidebar ── */}
            <aside className="lg:col-span-1">
              <div className="sticky top-24 space-y-6">
                {/* Articles récents */}
                {relatedNews.length > 0 && (
                  <div className="card-institutional p-5">
                    <h2 className="font-semibold text-pabps-navy-800 mb-4 pb-3 border-b border-pabps-gray-200">
                      Autres actualités
                    </h2>
                    <div className="space-y-4">
                      {relatedNews.map((art) => (
                        <div key={art.id} className="flex gap-3">
                          {art.cover_image?.thumbnail && (
                            <div className="relative w-16 h-14 rounded-lg overflow-hidden flex-shrink-0">
                              <Image src={art.cover_image.thumbnail} alt="" fill className="object-cover" />
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <Link href={`/actualites/${art.slug}`} className="text-sm font-medium text-pabps-navy-800 hover:text-pabps-blue-800 transition-colors line-clamp-2">
                              {art.title}
                            </Link>
                            <p className="text-xs text-pabps-gray-500 mt-1">{formatDate(art.news_date)}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Partager */}
                <SocialShare
                  url={`${process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.pabps.cg"}/actualites/${article.slug}`}
                  title={article.title}
                />

                {/* Liens utiles */}
                <div className="card-institutional p-5">
                  <h2 className="font-semibold text-pabps-navy-800 mb-4">Liens utiles</h2>
                  <div className="space-y-2 text-sm">
                    {[
                      { label: "Publications officielles", href: "/publications" },
                      { label: "Appels d'offres", href: "/appels-offres" },
                      { label: "Centre documentaire", href: "/documents" },
                      { label: "Nous contacter", href: "/contact" },
                    ].map((link) => (
                      <Link key={link.href} href={link.href} className="block text-pabps-blue-800 hover:text-pabps-navy transition-colors py-1">
                        → {link.label}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </article>
  );
}

// ── Boutons de partage réseaux sociaux ───────────────────────────────────────

function SocialShare({ url, title }: { url: string; title: string }) {
  const encoded = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  const networks = [
    {
      label: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encoded}`,
      bg: "#1877F2",
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
        </svg>
      ),
    },
    {
      label: "LinkedIn",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encoded}`,
      bg: "#0A66C2",
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
        </svg>
      ),
    },
    {
      label: "X / Twitter",
      href: `https://twitter.com/intent/tweet?url=${encoded}&text=${encodedTitle}`,
      bg: "#000000",
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.747l7.73-8.835L1.254 2.25H8.08l4.253 5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      ),
    },
    {
      label: "WhatsApp",
      href: `https://wa.me/?text=${encodedTitle}%20${encoded}`,
      bg: "#25D366",
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="card-institutional p-5">
      <h2 className="font-semibold text-pabps-navy-800 mb-4 flex items-center gap-2">
        <Share2 className="w-4 h-4 text-pabps-gold" />
        Partager cet article
      </h2>
      <div className="grid grid-cols-2 gap-2">
        {networks.map((n) => (
          <a
            key={n.label}
            href={n.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Partager sur ${n.label}`}
            className="flex items-center gap-2 text-white text-xs font-semibold px-3 py-2.5 rounded-xl transition-opacity hover:opacity-90"
            style={{ backgroundColor: n.bg }}
          >
            {n.icon}
            {n.label}
          </a>
        ))}
      </div>
    </div>
  );
}
