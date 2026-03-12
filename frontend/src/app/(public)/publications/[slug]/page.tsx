import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublication, getPublications } from "@/lib/api";
import PageHeader from "@/components/layout/PageHeader";
import StreamFieldRenderer from "@/components/cms/StreamFieldRenderer";
import { formatDate } from "@/lib/utils";
import { CalendarIcon, BookOpenIcon } from "lucide-react";

export const revalidate = 3600;

interface Props {
  params: { slug: string };
}

const PUB_TYPES: Record<string, string> = {
  rapport: "Rapport",
  etude: "Étude",
  bulletin: "Bulletin",
  communique: "Communiqué",
  revue: "Revue",
  autre: "Autre",
};

export async function generateStaticParams() {
  const data = await getPublications();
  return (data?.results ?? []).map((pub) => ({ slug: pub.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const pub = await getPublication(params.slug);
  if (!pub) return { title: "Publication" };
  const ogImage = pub.cover_image?.thumbnail || pub.cover_image?.card || pub.cover_image?.url;
  return {
    title: `${pub.title} — Publications`,
    description: pub.search_description || pub.intro_excerpt || undefined,
    openGraph: ogImage ? { images: [{ url: ogImage }] } : undefined,
  };
}

export default async function PublicationDetailPage({ params }: Props) {
  const pub = await getPublication(params.slug);
  if (!pub) notFound();

  const typeLabel = PUB_TYPES[pub.pub_type] ?? pub.pub_type;

  return (
    <>
      <PageHeader
        title={pub.title}
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          { label: "Publications", href: "/publications" },
          { label: pub.title, href: `/publications/${pub.slug}` },
        ]}
      />

      <section className="container-site py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-8">
            {pub.intro && (
              <div className="rounded-xl border-l-4 border-pabps-teal-400 bg-pabps-teal-50 px-6 py-4">
                <p className="text-pabps-gray-700 leading-relaxed italic">
                  {pub.intro}
                </p>
              </div>
            )}

            {pub.body && pub.body.length > 0 && (
              <StreamFieldRenderer blocks={pub.body} />
            )}
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">
            {/* Cover image */}
            {pub.cover_image && (
              <div className="relative w-full aspect-[3/4] rounded-xl overflow-hidden shadow-md">
                <Image
                  src={pub.cover_image.thumbnail || pub.cover_image.card || pub.cover_image.url || "/images/hero-banner.png"}
                  alt={pub.cover_image.alt ?? pub.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 33vw"
                  className="object-cover"
                  priority
                />
              </div>
            )}

            {/* Metadata card */}
            <div className="card-institutional p-6 space-y-4">
              <h2 className="text-base font-semibold text-pabps-navy-800 uppercase tracking-wide flex items-center gap-2">
                <BookOpenIcon className="h-4 w-4 text-pabps-teal-500" />
                Informations
              </h2>

              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="text-pabps-gray-500 mb-0.5">Type</dt>
                  <dd className="font-medium text-pabps-navy-800">{typeLabel}</dd>
                </div>

                {pub.publication_date && (
                  <div>
                    <dt className="text-pabps-gray-500 mb-0.5 flex items-center gap-1">
                      <CalendarIcon className="h-3.5 w-3.5" />
                      Date de publication
                    </dt>
                    <dd className="text-pabps-navy-800">
                      {formatDate(pub.publication_date)}
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            <Link
              href="/publications"
              className="btn-secondary flex items-center gap-2 justify-center w-full"
            >
              ← Retour aux publications
            </Link>
          </aside>
        </div>
      </section>
    </>
  );
}
