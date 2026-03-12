import { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getIndexPage, getServices } from "@/lib/api";
import StreamFieldRenderer from "@/components/cms/StreamFieldRenderer";
import PageHeader from "@/components/layout/PageHeader";
import { stripHtml, truncate } from "@/lib/utils";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const page = await getIndexPage("prestations");
  if (!page) {
    return {
      title: "Prestations",
      description: "Découvrez l'ensemble des prestations et services proposés par le PABPS.",
    };
  }

  return {
    title: page.title,
    description: page.search_description || stripHtml(page.intro) || undefined,
  };
}

export default async function PrestationsPage() {
  const [page, services] = await Promise.all([
    getIndexPage("prestations"),
    getServices(),
  ]);
  if (!page) notFound();

  return (
    <>
      <PageHeader
        title={page.title}
        subtitle={stripHtml(page.intro) || undefined}
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          { label: page.title, href: "/prestations" },
        ]}
      />

      <section className="container-site py-12">
        {services.length === 0 ? (
          <p className="text-pabps-gray-500 text-center py-16">
            Aucune prestation disponible pour le moment.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((service) => (
              <Link
                key={service.slug}
                href={`/prestations/${service.slug}`}
                className="card-institutional group flex flex-col gap-4 p-6 hover:shadow-lg transition-shadow duration-300"
              >
                <h2 className="text-lg font-semibold text-pabps-navy-800 group-hover:text-pabps-blue-600 transition-colors">
                  {service.title}
                </h2>

                <p className="text-sm text-pabps-gray-600 leading-relaxed flex-1">
                  {truncate(
                    (service.search_description || service.intro || "").replace(/<[^>]*>/g, ""),
                    150
                  )}
                </p>

                <span className="text-sm font-medium text-pabps-blue-600 group-hover:underline">
                  En savoir plus →
                </span>
              </Link>
            ))}
          </div>
        )}

        {page.body && page.body.length > 0 && (
          <div className="mt-12">
            <StreamFieldRenderer blocks={page.body} />
          </div>
        )}
      </section>
    </>
  );
}
