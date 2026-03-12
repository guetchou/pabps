import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStandardPage } from "@/lib/api";
import PageHeader from "@/components/layout/PageHeader";
import StreamFieldRenderer from "@/components/cms/StreamFieldRenderer";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const page = await getStandardPage("loisirs-tourisme-fluvial");
  if (!page) return { title: "Loisirs & Tourisme Fluvial" };
  return {
    title: page.title,
    description: page.search_description || page.intro ||
      "Découvrez le tourisme fluvial sur le fleuve Congo : croisières, marina, excursions et itinéraires depuis Brazzaville.",
  };
}

export default async function LoisirsTourismeFluvialPage() {
  const page = await getStandardPage("loisirs-tourisme-fluvial");
  if (!page) notFound();

  return (
    <>
      <PageHeader
        title={page.title}
        subtitle={page.intro}
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          { label: "Loisirs & Tourisme Fluvial", href: "/loisirs-tourisme-fluvial" },
        ]}
      />

      <section className="container-site py-12">
        {page.intro && (
          <p className="text-lg text-pabps-gray-700 leading-relaxed mb-10 max-w-3xl">
            {page.intro}
          </p>
        )}
        {page.body && page.body.length > 0 && (
          <StreamFieldRenderer blocks={page.body} />
        )}
      </section>
    </>
  );
}
