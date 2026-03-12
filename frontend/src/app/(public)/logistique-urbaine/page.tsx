import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStandardPage } from "@/lib/api";
import PageHeader from "@/components/layout/PageHeader";
import StreamFieldRenderer from "@/components/cms/StreamFieldRenderer";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const page = await getStandardPage("logistique-urbaine");
  if (!page) return { title: "Logistique Urbaine" };
  return {
    title: page.title,
    description: page.search_description || page.intro ||
      "Solutions de logistique urbaine et distribution dernier kilomètre depuis les ports PABPS vers Brazzaville.",
  };
}

export default async function LogistiqueUrbainePage() {
  const page = await getStandardPage("logistique-urbaine");
  if (!page) notFound();

  return (
    <>
      <PageHeader
        title={page.title}
        subtitle={page.intro}
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          { label: "Logistique Urbaine", href: "/logistique-urbaine" },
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
