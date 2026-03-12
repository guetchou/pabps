import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStandardPage } from "@/lib/api";
import PageHeader from "@/components/layout/PageHeader";
import StreamFieldRenderer from "@/components/cms/StreamFieldRenderer";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const page = await getStandardPage("le-pabps");
  if (!page) return { title: "Le PABPS" };
  return {
    title: page.title,
    description: page.search_description || page.intro || undefined,
  };
}

export default async function LePabpsPage() {
  const page = await getStandardPage("le-pabps");
  if (!page) notFound();

  return (
    <>
      <PageHeader
        title={page.title}
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          { label: page.title, href: "/le-pabps" },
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
