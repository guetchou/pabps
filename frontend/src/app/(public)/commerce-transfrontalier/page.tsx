import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStandardPage } from "@/lib/api";
import PageHeader from "@/components/layout/PageHeader";
import StreamFieldRenderer from "@/components/cms/StreamFieldRenderer";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const page = await getStandardPage("commerce-transfrontalier");
  if (!page) return { title: "Commerce Transfrontalier" };
  return {
    title: page.title,
    description: page.search_description || page.intro ||
      "Commerce transfrontalier Congo — RDC : traversée Beach Brazzaville-Kinshasa, procédures douanières et tarifs.",
  };
}

export default async function CommerceTransfrontalierPage() {
  const page = await getStandardPage("commerce-transfrontalier");
  if (!page) notFound();

  return (
    <>
      <PageHeader
        title={page.title}
        subtitle={page.intro}
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          { label: "Commerce Transfrontalier", href: "/commerce-transfrontalier" },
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
