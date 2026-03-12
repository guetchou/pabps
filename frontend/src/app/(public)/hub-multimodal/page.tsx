import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStandardPage } from "@/lib/api";
import PageHeader from "@/components/layout/PageHeader";
import StreamFieldRenderer from "@/components/cms/StreamFieldRenderer";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const page = await getStandardPage("hub-multimodal");
  if (!page) return { title: "Hub Multimodal" };
  return {
    title: page.title,
    description: page.search_description || page.intro ||
      "Hub multimodal Fleuve-Rail-Route : le PABPS au cœur du corridor logistique Pointe-Noire — Brazzaville — Hinterland.",
  };
}

export default async function HubMultimodalPage() {
  const page = await getStandardPage("hub-multimodal");
  if (!page) notFound();

  return (
    <>
      <PageHeader
        title={page.title}
        subtitle={page.intro}
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          { label: "Hub Multimodal", href: "/hub-multimodal" },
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
