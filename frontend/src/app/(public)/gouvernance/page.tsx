import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getGovernancePage } from "@/lib/api";
import PageHeader from "@/components/layout/PageHeader";
import StreamFieldRenderer from "@/components/cms/StreamFieldRenderer";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const page = await getGovernancePage();
  if (!page) return { title: "Gouvernance" };
  return {
    title: page.title,
    description: page.intro ?? undefined,
  };
}

export default async function GouvernancePage() {
  const page = await getGovernancePage();
  if (!page) notFound();

  return (
    <>
      <PageHeader
        title={page.title}
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          { label: page.title, href: "/gouvernance" },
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
